const Discussion = require('../models/Discussion');
const { sanitizeDiscussionResponse } = require('./html');
const { addPublicForumAvatars } = require('./forumAvatars');

const childrenOf = (topicId, parentIds) => Discussion.find({
  topic: topicId, parentDiscussion: { $in: parentIds },
}).populate('user', 'username');

const readDiscussionThreads = async (topicId, skip, limit) => {
  const page = await Discussion.find({ topic: topicId, parentDiscussion: null })
    .sort({ createdAt: 1, _id: 1 }).skip(skip).limit(limit).populate('user', 'username');
  const roots = page.map((row) => ({ ...sanitizeDiscussionResponse(row), replies: [] }));
  const parents = new Map(roots.map((row) => [String(row._id), {
    root: row, user: row.isDeleted ? null : row.user,
  }]));
  let frontier = roots.map((row) => row._id);

  // Load one level at a time for the whole page, keeping the real parent and one display list per root.
  while (frontier.length) {
    const next = [];
    for (let offset = 0; offset < frontier.length; offset += 200) {
      const rows = await childrenOf(topicId, frontier.slice(offset, offset + 200));
      for (const row of rows) {
        const parent = parents.get(String(row.parentDiscussion));
        if (!parent || parents.has(String(row._id))) continue;
        const reply = sanitizeDiscussionResponse(row);
        reply.replyToUser = parent.user;
        parent.root.replies.push(reply);
        parents.set(String(row._id), { root: parent.root, user: row.isDeleted ? null : reply.user });
        next.push(row._id);
      }
    }
    frontier = next;
  }
  for (const root of roots) {
    root.replies.sort((a, b) => a.createdAt - b.createdAt || String(a._id).localeCompare(String(b._id)));
  }
  return addPublicForumAvatars(roots);
};

module.exports = { readDiscussionThreads };
