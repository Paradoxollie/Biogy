const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { DEFAULT_USER_ROLE } = require('../utils/roles');
const pseudoCollation = { locale: 'fr', strength: 2 };

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 60,
    match: /^[\p{L}\p{N}][\p{L}\p{N} ._’'-]*$/u,
  },
  // Seuls les comptes créés ou renommés reçoivent cette clé. Les anciens
  // homonymes qui diffèrent par la casse peuvent conserver leur accès exact.
  usernameKey: { type: String, select: false },
  password: {
    type: String,
    required: true,
    select: false,
    minlength: 8,
  },
  mustChangePassword: { type: Boolean, default: false },
  usesAccessCode: { type: Boolean, select: false, default: false },
  tokenVersion: { type: Number, default: 0, select: false },
  // Ces champs ne font jamais partie des profils, des échanges ou de l’annuaire.
  studyRecords: { type: mongoose.Schema.Types.Mixed, select: false },
  studyRevision: { type: Number, select: false },
  studyGroup: { type: String, select: false, maxlength: 40 },
  formulaBook: { type: mongoose.Schema.Types.Mixed, select: false },
  formulaRevision: { type: Number, select: false },
  role: {
    type: String,
    default: DEFAULT_USER_ROLE,
  },
  avatar: {
    url: {
      type: String,
      default: '',
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
  },
}, {
  timestamps: true,
});

userSchema.statics.pseudoCollation = pseudoCollation;
userSchema.index({ usernameKey: 1 }, { unique: true, sparse: true, collation: pseudoCollation });

userSchema.pre('save', async function saveCredentials() {
  if (this.isModified('username')) this.usernameKey = this.username;
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
