const { makeAccessCode } = require('../utils/accessCode');
const Post = require('../models/Post');
const Profile = require('../models/Profile');
const LabSubmission = require('../models/LabSubmission');
const { deleteFromCloudinary } = require('../config/cloudinary');
const User = require('../models/User');

/**
 * @desc    Get all pending posts awaiting moderation
 * @route   GET /api/admin/posts/pending
 * @access  Private/Admin
 */
const getPendingPosts = async (req, res) => {
  try {
    const pendingPosts = await Post.find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .populate('user', 'username');
    
    res.json(pendingPosts);
  } catch (error) {
    console.error('Error in getPendingPosts:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des posts en attente' });
  }
};

/**
 * @desc    Get all posts (for admin dashboard)
 * @route   GET /api/admin/posts
 * @access  Private/Admin
 */
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .populate('user', 'username');
    
    res.json(posts);
  } catch (error) {
    console.error('Error in getAllPosts:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des posts' });
  }
};

// Une seule décision par envoi, y compris si deux onglets affichent la file.
function reviewProject(status) {
  return async (req, res, next) => {
    try {
      if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Identifiant de projet invalide.' });
      const feedback = req.body?.feedback ?? '';
      if (typeof feedback !== 'string' || feedback.trim().length > 500) {
        return res.status(400).json({ message: 'Limite le retour à 500 caractères.' });
      }
      const post = await Post.findOneAndUpdate(
        { _id: req.params.id, status: 'pending' },
        { $set: { status, feedback: feedback.trim(), moderatedAt: new Date(), moderatedBy: req.user._id } },
        { returnDocument: 'after' },
      );
      if (!post) return res.status(409).json({ message: 'Ce projet a déjà été traité. Actualise la liste.' });
      res.json({ message: status === 'approved' ? 'Projet publié.' : 'Projet refusé.', post });
    } catch (error) { next(error); }
  };
}
const approvePost = reviewProject('approved');
const rejectPost = reviewProject('rejected');

const deletePostAdmin = async (req, res, next) => {
  try {
    if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Identifiant de projet invalide.' });
    const filter = { _id: req.params.id };
    if (req.query.pending === '1') filter.status = 'pending';
    const post = await Post.findOneAndDelete(filter);
    if (!post) return res.status(409).json({ message: 'Le projet a déjà été traité ou supprimé. Actualise la liste.' });
    if (post.cloudinaryPublicId) {
      try {
        await deleteFromCloudinary(post.cloudinaryPublicId, post.fileType);
      } catch {
        console.error('Nettoyage du média à reprendre pour le projet', post.id, post.cloudinaryPublicId);
        return res.json({ message: 'Projet retiré de Biogy. La suppression du fichier hébergé reste à vérifier.', cleanupPending: true });
      }
    }
    res.json({ message: 'Projet supprimé.' });
  } catch (error) { next(error); }
};

/**
 * @desc    Mettre à jour le rôle d'un utilisateur
 * @route   PUT /api/admin/users/:id/role
 * @access  Private (admin uniquement)
 */
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;
    
    if (!role || !['admin', 'student'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide. Les valeurs acceptées sont: admin, student' });
    }
    
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    if (user.id === req.user.id && role !== user.role) {
      return res.status(400).json({ message: 'Tu ne peux pas retirer ton propre accès enseignant.' });
    }
    if (user.role !== role) {
      user.role = role;
      user.$inc('tokenVersion', 1);
      await user.save();
    }
    
    res.status(200).json({
      success: true,
      message: `Les droits de ${user.username} ont été mis à jour.`,
      user: {
        _id: user._id,
        username: user.username,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Error in updateUserRole:', error);
    res.status(500).json({
      message: 'Erreur lors de la mise à jour du rôle utilisateur',
      error: process.env.NODE_ENV === 'production' ? undefined : error.message
    });
  }
};

/**
 * @desc    Trouver un utilisateur par nom d'utilisateur
 * @route   GET /api/admin/users/find/:username
 * @access  Private (admin uniquement)
 */
const findUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;
    
    if (!username) {
      return res.status(400).json({ message: 'Nom d\'utilisateur requis' });
    }
    
    const user = await User.findOne({ username }).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    res.status(200).json({
      success: true,
      user
    });
    
  } catch (error) {
    console.error('Error in findUserByUsername:', error);
    res.status(500).json({
      message: 'Erreur lors de la recherche de l\'utilisateur',
      error: process.env.NODE_ENV === 'production' ? undefined : error.message
    });
  }
};

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('username role createdAt mustChangePassword studyGroup')
      .sort({ username: 1 }).lean();
    
    res.json(users);
  } catch (error) {
    console.error('Error in getAllUsers:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des utilisateurs' });
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Validate user ID format
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Don't allow admin to delete themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }
    
    // Supprimer les données personnelles avec le compte. Les fils du forum et
    // les projets collectifs restent lisibles indépendamment de leur auteur.
    await LabSubmission.deleteMany({ user: userId });
    await Profile.deleteOne({ user: userId });
    await Profile.updateMany({ $or: [{ following: userId }, { followers: userId }] },
      { $pull: { following: userId, followers: userId } });
    await User.deleteOne({ _id: userId });
    
    res.json({ 
      message: `L'utilisateur ${user.username} a été supprimé avec succès`,
      deletedUser: {
        _id: user._id,
        username: user.username
      }
    });
    
  } catch (error) {
    console.error('Error in deleteUser:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression de l\'utilisateur' });
  }
};

/**
 * @desc    Update a user's username
 * @route   PUT /api/admin/users/:id/username
 * @access  Private/Admin
 */
const updateUsername = async (req, res) => {
  try {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim().normalize('NFC') : '';
    const userId = req.params.id;
    
    if (!username || username.trim() === '') {
      return res.status(400).json({ message: 'Nom d\'utilisateur requis' });
    }
    
    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' });
    }
    const existingUser = await User.exists({ username, _id: { $ne: userId } }).collation(User.pseudoCollation);
    if (existingUser) {
      return res.status(400).json({ message: 'Ce nom d\'utilisateur est déjà pris' });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    const oldUsername = user.username;
    user.username = username;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: `Le nom d'utilisateur a été modifié de "${oldUsername}" à "${username}"`,
      user: {
        _id: user._id,
        username: user.username,
        role: user.role
      }
    });
    
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Ce pseudo existe déjà.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: 'Choisis un pseudo valide de 3 à 60 caractères.' });
    console.error('Error in updateUsername:', error);
    res.status(500).json({
      message: 'Erreur lors de la mise à jour du nom d\'utilisateur',
      error: process.env.NODE_ENV === 'production' ? undefined : error.message
    });
  }
};

const resetUserPassword = async (req, res) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) return res.status(400).json({ message: 'Identifiant invalide.' });
  try {
    const user = await User.findById(req.params.id).select('+password +tokenVersion');
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    if (user.id === req.user.id) return res.status(400).json({ message: 'Modifie ton mot de passe depuis ton profil.' });
    const temporaryPassword = makeAccessCode();
    user.$where = { password: user.password };
    user.password = temporaryPassword;
    user.mustChangePassword = true;
    user.usesAccessCode = true;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    res.set('Cache-Control', 'no-store');
    return res.json({ temporaryPassword, user: { _id: user._id, username: user.username, role: user.role, mustChangePassword: true } });
  } catch (error) {
    if (error.name === 'DocumentNotFoundError') return res.status(409).json({ message: 'Cet accès vient d’être modifié. Actualise la liste.' });
    return res.status(500).json({ message: 'Impossible de réinitialiser cet accès.' });
  }
};

module.exports = {
  resetUserPassword,
  getPendingPosts,
  getAllPosts,
  approvePost,
  rejectPost,
  deletePostAdmin,
  updateUserRole,
  findUserByUsername,
  getAllUsers,
  deleteUser,
  updateUsername
};
