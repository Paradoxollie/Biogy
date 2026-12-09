const Profile = require('../models/Profile');

const BATCH_SIZE = 200;

const publicAvatarUrl = (value) => {
  if (typeof value !== 'string' || value.length > 2048) return undefined;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
};

// Work on the sanitized response, never on a stored User or Profile document.
const addPublicForumAvatars = async (rows) => {
  const users = new Map();
  const collect = (row) => {
    if (!row || typeof row !== 'object') return;
    if (!row.isDeleted && row.user && row.user.username && row.user._id) {
      const id = String(row.user._id);
      if (!users.has(id)) users.set(id, []);
      users.get(id).push(row.user);
    }
    if (row.replyToUser) collect({ user: row.replyToUser });
    if (row.lastDiscussion) collect(row.lastDiscussion);
    if (row.parentDiscussion && row.parentDiscussion.user) collect(row.parentDiscussion);
    if (Array.isArray(row.replies)) row.replies.forEach(collect);
  };

  rows.forEach(collect);
  const ids = [...users.keys()];
  for (let offset = 0; offset < ids.length; offset += BATCH_SIZE) {
    const profiles = await Profile.find({
      user: { $in: ids.slice(offset, offset + BATCH_SIZE) },
      'settings.privateProfile': { $ne: true },
      'avatar.url': { $type: 'string', $ne: '' },
    }).select('user avatar.url -_id').lean();

    for (const profile of profiles) {
      const avatarUrl = publicAvatarUrl(profile.avatar?.url);
      if (avatarUrl) {
        for (const user of users.get(String(profile.user))) user.avatarUrl = avatarUrl;
      }
    }
  }
  return rows;
};

module.exports = { addPublicForumAvatars };
