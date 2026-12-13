const { respondWithDatabaseFallback, DATABASE_UNAVAILABLE_MESSAGE } = require('../utils/database');
const Topic = require('../models/Topic');
const Discussion = require('../models/Discussion');
const { uploadToCloudinary } = require('../utils/cloudinary');
const { sanitizeDiscussionResponse } = require('../utils/html');
const { addPublicForumAvatars } = require('../utils/forumAvatars');
const { prepareForumTopics, rememberOpening, findTopicsByVisibleActivity } = require('../utils/forumTopicSummary');
const { readDiscussionThreads } = require('../utils/forumThreads');
const { isAdminRole } = require('../utils/roles');
const catalog = require('../learning/catalog.json');

const isLesson = (id) => typeof id === 'string' && Object.hasOwn(catalog, 'course:' + id);
const isCategory = (key) => Topic.schema.path('category').enumValues.includes(key);

const parseTags = (tags) => {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  return String(tags)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
};

// @desc    Creer un nouveau sujet
// @route   POST /api/forum/topics
// @access  Private
const createTopic = async (req, res) => {
  try {
    const { title, content, category, tags, lesson } = req.body;

    if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ message: 'Le titre et le contenu sont requis' });
    }
    if ((lesson && !isLesson(lesson)) || (category && !isCategory(category))) {
      return res.status(400).json({ message: 'Vérifie le chapitre et la rubrique du forum.' });
    }
    if (title.trim().length > 100 || content.trim().length > 5000) {
      return res.status(400).json({ message: 'Le titre est limité à 100 caractères et le message à 5 000.' });
    }

    const topic = new Topic({
      title: title.trim(),
      content: content.trim(),
      user: req.user._id,
      category: category || 'general',
      lesson: lesson || undefined,
      tags: parseTags(tags),
    });

    const discussion = new Discussion({
      topic: topic._id,
      user: req.user._id,
      content: content.trim(),
      parentDiscussion: null,
    });

    topic.openingDiscussionId = discussion._id;
    await topic.save();
    await discussion.save();

    const [result] = await prepareForumTopics([topic]);
    return res.status(201).json(result);
  } catch (error) {
    console.error('Error in createTopic:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la creation du sujet' });
  }
};

// @desc    Recuperer tous les sujets
// @route   GET /api/forum/topics
// @access  Public
const getTopics = async (req, res) => {
  try {
    const page = Math.min(100000, Math.max(1, parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    if (req.user) res.set('Cache-Control', 'private, no-store');
    if (respondWithDatabaseFallback(res, { topics: [], pagination: { page, limit, total: 0, pages: 0 }, unavailable: true, message: DATABASE_UNAVAILABLE_MESSAGE })) return;
    const skip = (page - 1) * limit;
    const category = req.query.category;
    const search = req.query.search;

    const query = {};

    if (req.user) query.user = req.user._id;
    if (req.query.lesson) {
      if (!isLesson(req.query.lesson)) return res.status(400).json({ message: 'Chapitre introuvable.' });
      query.lesson = req.query.lesson;
    }
    if (category && category !== 'all') {
      if (!isCategory(category)) return res.status(400).json({ message: 'Rubrique introuvable.' });
      query.category = category;
    }

    if (search) {
      query.title = { $regex: String(search).slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }

    const { topics, total } = await findTopicsByVisibleActivity(query, skip, limit, req.query.unanswered === '1');

    return res.status(200).json({
      topics: await prepareForumTopics(topics),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error in getTopics:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la recuperation des sujets' });
  }
};

// @desc    Recuperer un sujet par son ID
// @route   GET /api/forum/topics/:id
// @access  Public
const getTopicById = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    await Topic.updateOne({ _id: topic._id }, { $inc: { views: 1 } });
    topic.views += 1;
    const [result] = await prepareForumTopics([topic]);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in getTopicById:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la recuperation du sujet' });
  }
};

// @desc    Mettre a jour un sujet
// @route   PUT /api/forum/topics/:id
// @access  Private
const updateTopic = async (req, res) => {
  try {
    const { title, content, category, tags, isSticky, isClosed } = req.body;

    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    if (topic.user.toString() !== req.user._id.toString() && !isAdminRole(req.user.role)) {
      return res.status(403).json({ message: 'Non autorise a modifier ce sujet' });
    }

    let openingId;
    if (content && content.trim()) {
      openingId = await rememberOpening(topic);
      topic.openingDiscussionId = openingId;
    }
    if (title && title.trim()) topic.title = title.trim();
    if (content && content.trim()) topic.content = content.trim();
    if (category) topic.category = category;
    if (tags) topic.tags = parseTags(tags);

    if (isAdminRole(req.user.role)) {
      if (isSticky !== undefined) topic.isSticky = isSticky;
      if (isClosed !== undefined) topic.isClosed = isClosed;
    }

    await topic.save();
    if (openingId) {
      await Discussion.updateOne({ _id: openingId, topic: topic._id, isDeleted: { $ne: true } }, {
        $set: { content: topic.content, isEdited: true, editedAt: new Date() },
      });
    }
    const [result] = await prepareForumTopics([topic]);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in updateTopic:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la mise a jour du sujet' });
  }
};

// @desc    Supprimer un sujet
// @route   DELETE /api/forum/topics/:id
// @access  Private
const deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    if (topic.user.toString() !== req.user._id.toString() && !isAdminRole(req.user.role)) {
      return res.status(403).json({ message: 'Non autorise a supprimer ce sujet' });
    }

    await Discussion.deleteMany({ topic: topic._id });
    await Topic.deleteOne({ _id: topic._id });

    return res.status(200).json({ message: 'Sujet supprime avec succes' });
  } catch (error) {
    console.error('Error in deleteTopic:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la suppression du sujet' });
  }
};

// @desc    Liker/Unliker un sujet
// @route   POST /api/forum/topics/:id/like
// @access  Private
const likeTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    const alreadyLiked = topic.likes.some(
      (userId) => userId.toString() === req.user._id.toString(),
    );

    if (alreadyLiked) {
      topic.likes = topic.likes.filter(
        (userId) => userId.toString() !== req.user._id.toString(),
      );
    } else {
      topic.likes.push(req.user._id);
    }

    await topic.save();

    return res.status(200).json({
      likes: topic.likes,
      likesCount: topic.likes.length,
    });
  } catch (error) {
    console.error('Error in likeTopic:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors du like/unlike du sujet' });
  }
};

// @desc    Creer une nouvelle discussion
// @route   POST /api/forum/topics/:id/discussions
// @access  Private
const createDiscussion = async (req, res) => {
  try {
    const { content, parentDiscussionId } = req.body;
    const topicId = req.params.id;
    const files = req.files || [];

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Le contenu est requis' });
    }

    const topic = await Topic.findById(topicId);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    if (topic.isClosed) {
      return res.status(403).json({ message: 'Ce sujet est ferme, vous ne pouvez plus y repondre' });
    }

    if (parentDiscussionId) {
      if (!Discussion.base.isObjectIdOrHexString(parentDiscussionId)) {
        return res.status(400).json({ message: 'Identifiant du message parent invalide' });
      }
      const parent = await Discussion.findOne({ _id: parentDiscussionId, topic: topicId }).select('isDeleted');
      if (!parent) return res.status(404).json({ message: 'Message parent introuvable dans ce sujet' });
      if (parent.isDeleted) return res.status(410).json({ message: 'Le message parent a été supprimé' });
    }
    await rememberOpening(topic);

    const attachments = [];

    for (const file of files.slice(0, 5)) {
      try {
        const uploadResult = await uploadToCloudinary(file.buffer, {
          folder: 'forum_attachments',
        });

        if (uploadResult && uploadResult.secure_url) {
          attachments.push({
            type: file.mimetype.startsWith('image/') ? 'image' : 'document',
            url: uploadResult.secure_url,
            name: file.originalname,
            cloudinaryPublicId: uploadResult.public_id,
          });
        }
      } catch (uploadError) {
        console.error('Error uploading file to Cloudinary:', uploadError);
      }
    }

    const discussion = new Discussion({
      topic: topicId,
      user: req.user._id,
      content: content.trim(),
      parentDiscussion: parentDiscussionId || null,
      attachments,
    });

    const createdDiscussion = await discussion.save();

    await Topic.findByIdAndUpdate(topicId, {
      lastActivity: Date.now(),
    });

    const populatedDiscussion = await Discussion.findById(createdDiscussion._id)
      .populate('user', 'username')
      .populate({
        path: 'parentDiscussion',
        populate: {
          path: 'user',
          select: 'username',
        },
      });

    const plain = sanitizeDiscussionResponse(populatedDiscussion);
    plain.replyToUser = plain.parentDiscussion && !plain.parentDiscussion.isDeleted ? plain.parentDiscussion.user : null;
    const [result] = await addPublicForumAvatars([plain]);
    return res.status(201).json(result);
  } catch (error) {
    console.error('Error in createDiscussion:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la creation de la discussion' });
  }
};

// @desc    Recuperer toutes les discussions d'un sujet
// @route   GET /api/forum/topics/:id/discussions
// @access  Public
const getDiscussions = async (req, res) => {
  try {
    const topicId = req.params.id;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const topic = await Topic.findById(topicId);

    if (!topic) {
      return res.status(404).json({ message: 'Sujet non trouve' });
    }

    const discussions = await readDiscussionThreads(topicId, skip, limit);

    const total = await Discussion.countDocuments({
      topic: topicId,
      parentDiscussion: null,
    });

    return res.status(200).json({
      discussions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error in getDiscussions:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la recuperation des discussions' });
  }
};

// @desc    Mettre a jour une discussion
// @route   PUT /api/forum/discussions/:id
// @access  Private
const updateDiscussion = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Le contenu est requis' });
    }

    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion non trouvee' });
    }

    if (discussion.user.toString() !== req.user._id.toString() && !isAdminRole(req.user.role)) {
      return res.status(403).json({ message: 'Non autorise a modifier cette discussion' });
    }

    if (discussion.isDeleted) {
      return res.status(410).json({ message: 'Ce message a été supprimé' });
    }
    const topic = await Topic.findById(discussion.topic);
    if (topic) await rememberOpening(topic);

    discussion.content = content.trim();
    discussion.isEdited = true;
    discussion.editedAt = Date.now();

    const updatedDiscussion = await discussion.save();

    await updatedDiscussion.populate('user', 'username');
    const [result] = await addPublicForumAvatars([sanitizeDiscussionResponse(updatedDiscussion)]);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in updateDiscussion:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la mise a jour de la discussion' });
  }
};

// @desc    Supprimer une discussion
// @route   DELETE /api/forum/discussions/:id
// @access  Private
const deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion non trouvee' });
    }

    if (discussion.user.toString() !== req.user._id.toString() && !isAdminRole(req.user.role)) {
      return res.status(403).json({ message: 'Non autorise a supprimer cette discussion' });
    }

    const topic = await Topic.findById(discussion.topic);
    if (topic) await rememberOpening(topic);

    const isMainDiscussion = discussion.parentDiscussion === null;
    const hasReplies = await Discussion.exists({ parentDiscussion: discussion._id });

    if (isMainDiscussion || hasReplies) {
      discussion.content = '[Ce message a ete supprime]';
      discussion.attachments = [];
      discussion.isDeleted = true;
      await discussion.save();
    } else {
      await Discussion.deleteOne({ _id: discussion._id });
    }

    return res.status(200).json({ message: 'Discussion supprimee avec succes' });
  } catch (error) {
    console.error('Error in deleteDiscussion:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors de la suppression de la discussion' });
  }
};

// @desc    Liker/Unliker une discussion
// @route   POST /api/forum/discussions/:id/like
// @access  Private
const likeDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion non trouvee' });
    }

    const alreadyLiked = discussion.likes.some(
      (userId) => userId.toString() === req.user._id.toString(),
    );

    if (alreadyLiked) {
      discussion.likes = discussion.likes.filter(
        (userId) => userId.toString() !== req.user._id.toString(),
      );
    } else {
      discussion.likes.push(req.user._id);
    }

    await discussion.save();

    return res.status(200).json({
      likes: discussion.likes,
      likesCount: discussion.likes.length,
    });
  } catch (error) {
    console.error('Error in likeDiscussion:', error);
    return res.status(500).json({ message: error.message || 'Erreur lors du like/unlike de la discussion' });
  }
};

module.exports = {
  createTopic,
  getTopics,
  getTopicById,
  updateTopic,
  deleteTopic,
  likeTopic,
  createDiscussion,
  getDiscussions,
  updateDiscussion,
  deleteDiscussion,
  likeDiscussion,
};
