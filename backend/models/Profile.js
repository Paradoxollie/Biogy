const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  displayName: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [500, 'La bio ne peut pas dépasser 500 caractères']
  },
  avatar: {
    url: String,
    cloudinaryPublicId: String
  },
  specialization: {
    type: String,
    trim: true
  },
  institution: {
    type: String,
    trim: true
  },
  level: {
    type: String,
    enum: ['lycee', 'bts', 'dut', 'licence', 'master', 'doctorat', 'professionnel', 'autre'],
    default: 'autre'
  },
  interests: [{
    type: String,
    trim: true
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  badges: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    icon: String,
    awardedAt: {
      type: Date,
      default: Date.now
    }
  }],
  socialLinks: {
    website: String,
    linkedin: String,
    twitter: String,
    github: String,
    researchGate: String
  },
  settings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    privateProfile: {
      type: Boolean,
      default: false
    },
    showEmail: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Deux onglets peuvent demander simultanément le tout premier profil.
// L’initialisation ne doit jamais écraser une personnalisation existante.
profileSchema.statics.createDefaultProfile = async function(userId) {
  const now = new Date();
  const defaults = {
    displayName: '', bio: '', specialization: '', institution: '', level: 'autre',
    avatar: { url: '', cloudinaryPublicId: '' },
    interests: [], following: [], followers: [], badges: [],
    socialLinks: { website: '', linkedin: '', twitter: '', github: '', researchGate: '' },
    settings: { emailNotifications: true, privateProfile: true, showEmail: false },
    createdAt: now, updatedAt: now,
  };
  return this.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: defaults },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: false, timestamps: false },
  );
};

const Profile = mongoose.model('Profile', profileSchema);

module.exports = Profile;
