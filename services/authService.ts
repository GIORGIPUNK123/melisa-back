import { supabase } from '..';
import type { ApiErrorCode, ApiErrorField } from '../functions/apiErrors';
import { userExists } from '../functions/getUserInfo';
import { generateUserEncryption } from '../utils/encryiption';
const frontendOrigin = (
  process.env.FRONTEND_URL || 'https://melisa-phi.vercel.app'
).replace(/\/+$/, '');

const emailRedirectTo = `${frontendOrigin}/`;
type RegisterResult =
  | {
      success: true;
    }
  | {
      success: false;
      status: number;
      code: ApiErrorCode;
      error: string;
      field?: ApiErrorField;
    };

export const registerUser = async (user: {
  email: string;
  password: string;
  username: string;
  nickname: string;
}): Promise<RegisterResult> => {
  const existingUser = await userExists(supabase, user.email);

  if (existingUser) {
    return {
      success: false,
      status: 409,
      code: 'EMAIL_TAKEN',
      error: 'User already exists',
      field: 'email',
    };
  }

  // Create auth user
  const { data: userData, error: authError } = await supabase.auth.signUp({
    email: user.email,
    password: user.password,
    options: {
      emailRedirectTo,
    },
  });
  if (authError || !userData.user) {
    console.error('authError.message: ', authError?.message);
    return {
      success: false,
      status: 400,
      code: 'REGISTRATION_FAILED',
      error: 'Registration failed. Please try again.',
    };
  }
  const userEncryption = await generateUserEncryption(user.password);

  // // Insert into users table (service_role key bypasses RLS)
  const { error: insertError } = await supabase.from('users').insert({
    id: userData.user.id,
    email: user.email,
    username: user.username,
    nickname: user.nickname,
    public_key: userEncryption.publicKey,
    encrypted_private_key: userEncryption.encryptedPrivateKey,
    iv: userEncryption.iv,
    salt: userEncryption.salt,
  });
  if (insertError) {
    console.error('User table error:', insertError);
    return {
      success: false,
      status: 400,
      code: 'REGISTRATION_FAILED',
      error: 'Registration failed. Please try again.',
    };
  }

  return {
    success: true,
  };
};
