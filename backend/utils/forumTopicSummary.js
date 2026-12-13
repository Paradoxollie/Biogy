const Topic = require('../models/Topic');
const Discussion = require('../models/Discussion');
const { sanitizeTopicResponse, sanitizeDiscussionResponse, formatUserContent } = require('./html');
const { addPublicForumAvatars } = require('./forumAvatars');

const sameId = (a, b) => a != null && b != null && String(a) === String(b);

const openingIdFor = (topic, first) => {
  if (topic.openingDiscussionId !== undefined) return topic.openingDiscussionId;
  // Old topics sometimes store their opening only in Topic.content.
  if (first && sameId(first.user, topic.user) && (first.content === topic.content || first.isDeleted)) {
    return first._id;
  }
  return null;
};

const firstInTopic = (topicId) => Discussion.findOne({ topic: topicId, parentDiscussion: null })
  .sort({ createdAt: 1, _id: 1 }).select('user content isDeleted').lean();

// For an old topic, capture its opening while the first post still has its original text.
const rememberOpening = async (topic) => {
  if (topic.openingDiscussionId !== undefined) return topic.openingDiscussionId;
  const openingId = openingIdFor(topic, await firstInTopic(topic._id));
  await Topic.updateOne({ _id: topic._id, openingDiscussionId: { $exists: false } }, {
    $set: { openingDiscussionId: openingId },
  });
  return openingId;
};

const prepareForumTopics = async (topics) => {
  if (!topics.length) return [];

  const ids = topics.map((topic) => topic._id);
  const firstRows = await Discussion.aggregate([
    { $match: { topic: { $in: ids }, parentDiscussion: null } },
    { $sort: { topic: 1, createdAt: 1, _id: 1 } },
    { $group: { _id: '$topic', first: { $first: {
      _id: '$_id', user: '$user', content: '$content', isDeleted: '$isDeleted',
    } } } },
  ]);
  const firstByTopic = new Map(firstRows.map((row) => [String(row._id), row.first]));
  const openings = topics.map((topic) => openingIdFor(topic, firstByTopic.get(String(topic._id))));
  const counts = await Discussion.aggregate([
    { $match: { topic: { $in: ids }, _id: { $nin: openings.filter(Boolean) }, isDeleted: { $ne: true } } },
    { $sort: { topic: 1, createdAt: -1, _id: -1 } },
    { $group: { _id: '$topic', replyCount: { $sum: 1 }, lastId: { $first: '$_id' } } },
  ]);
  const byTopic = new Map(counts.map((row) => [String(row._id), row]));
  const [lastDiscussions] = await Promise.all([
    counts.length ? Discussion.find({ _id: { $in: counts.map((row) => row.lastId) }, isDeleted: { $ne: true } })
      .populate('user', 'username') : [],
    Topic.populate(topics, { path: 'user', select: 'username' }),
  ]);
  const lastById = new Map(lastDiscussions.map((row) => [String(row._id), row]));
  const result = topics.map((topic, index) => {
    const row = byTopic.get(String(topic._id));
    const first = firstByTopic.get(String(topic._id));
    const opening = openings[index];
    const visibleOpening = opening && sameId(opening, first?._id) && !first.isDeleted;
    const value = sanitizeTopicResponse(topic);
    const replyCount = row?.replyCount || 0;
    if (opening) value.content = visibleOpening ? formatUserContent(first.content) : '';
    return {
      ...value,
      openingDiscussionId: opening ? String(opening) : null,
      showOpeningContent: !opening,
      replyCount,
      lastActivity: row ? lastById.get(String(row.lastId))?.createdAt || topic.createdAt : topic.createdAt,
      discussionCount: replyCount + (visibleOpening ? 1 : 0),
      lastDiscussion: row ? sanitizeDiscussionResponse(lastById.get(String(row.lastId)) || null) : null,
    };
  });
  return addPublicForumAvatars(result);
};

// A soft-deleted reply must not keep an old topic at the top of a public page.
// Une ouverture, même publiée sous forme de message, ne compte pas comme
// réponse. Pour les anciens sujets, reproduire la règle de openingIdFor.
// Le filtre porte sur tout le forum avant de prendre une page de résultats.
const unansweredTopics = () => [
  { $match: { 'visibleActivity.1': { $exists: false } } },
  { $lookup: {
    from: Discussion.collection.name,
    localField: '_id',
    foreignField: 'topic',
    let: { author: '$user', body: '$content' },
    pipeline: [
      { $match: { parentDiscussion: null } },
      { $sort: { createdAt: 1, _id: 1 } },
      { $limit: 1 },
      { $match: { $expr: { $and: [
        { $eq: ['$user', '$$author'] },
        { $or: [{ $eq: ['$content', '$$body'] }, { $eq: ['$isDeleted', true] }] },
      ] } } },
      { $project: { _id: 1 } },
    ],
    as: 'legacyOpening',
  } },
  { $match: { $or: [
    { 'visibleActivity.0': { $exists: false } },
    { $expr: { $eq: [
      { $first: '$visibleActivity._id' },
      { $cond: [
        { $eq: [{ $type: '$openingDiscussionId' }, 'missing'] },
        { $first: '$legacyOpening._id' },
        '$openingDiscussionId',
      ] },
    ] } },
  ] } },
  { $unset: 'legacyOpening' },
];

const findTopicsByVisibleActivity = async (query, skip, limit, unanswered = false) => {
  const [page] = await Topic.aggregate([
    { $match: unanswered ? { ...query, isClosed: { $ne: true } } : query },
    { $lookup: {
      from: Discussion.collection.name,
      localField: '_id',
      foreignField: 'topic',
      pipeline: [
        { $match: { isDeleted: { $ne: true } } },
        { $sort: { createdAt: -1, _id: -1 } },
        { $limit: unanswered ? 2 : 1 },
        { $project: { createdAt: 1 } },
      ],
      as: 'visibleActivity',
    } },
    ...(unanswered ? unansweredTopics() : []),
    { $facet: {
      count: [{ $count: 'total' }],
      rows: [
        { $set: { visibleActivity: { $ifNull: [{ $first: '$visibleActivity.createdAt' }, '$createdAt'] } } },
        { $sort: { isSticky: -1, visibleActivity: -1, _id: -1 } },
        { $skip: skip },
        { $limit: limit },
        { $unset: 'visibleActivity' },
      ],
    } },
  ]);
  return { topics: page.rows.map((row) => Topic.hydrate(row)), total: page.count[0]?.total || 0 };
};

module.exports = { prepareForumTopics, rememberOpening, findTopicsByVisibleActivity };
