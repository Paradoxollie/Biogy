const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre du sujet est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  content: {
    type: String,
    required: [true, 'Le contenu du sujet est requis'],
    trim: true,
    maxlength: [5000, 'Le contenu ne peut pas dépasser 5000 caractères']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  openingDiscussionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Discussion'
  },
  lesson: { type: String, maxlength: 140 },
  category: {
    type: String,
    enum: ['general', 'question', 'projet', 'methode', 'actualite', 'autre'],
    default: 'general'
  },
  tags: [{
    type: String,
    trim: true
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isSticky: {
    type: Boolean,
    default: false
  },
  isClosed: {
    type: Boolean,
    default: false
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Méthode pour incrémenter les vues
topicSchema.methods.incrementViews = async function() {
  this.views += 1;
  return this.save();
};

topicSchema.index({ isSticky: -1, lastActivity: -1 });
topicSchema.index({ category: 1, lastActivity: -1 });
topicSchema.index({ lesson: 1 }, { sparse: true });
topicSchema.index({ user: 1, createdAt: -1 });

const Topic = mongoose.model('Topic', topicSchema);

module.exports = Topic;
