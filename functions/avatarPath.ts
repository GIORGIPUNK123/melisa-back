const AVATAR_PATH_PREFIX = 'avatars/';
const AVATAR_FILE_NAME = 'avatar';

// Profile photos live at avatars/<userId>/avatar. The users table no longer
// stores the path, so derive it from the id instead.
export const avatarPathForUser = (
  userId?: string | null,
): string | undefined => {
  const id = userId?.trim();
  return id ? `${AVATAR_PATH_PREFIX}${id}/${AVATAR_FILE_NAME}` : undefined;
};
