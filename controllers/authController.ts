import { Response } from 'express';
import { supabase } from '..';
import { userExists, userNameExists } from '../functions/getUserInfo';
import { box_keyPair, encodeBase64 } from 'tweetnacl-ts';
import { randomBytes } from 'crypto';
import { argon2id, hash } from 'argon2';
import { AESGCMEncrypt } from '../functions/cryptoFunctions';
import {
  ApiErrorCode,
  ApiErrorField,
  sendApiError,
} from '../functions/apiErrors';
import { registerUser } from '../services/authService';

export const emailOtpController = async (req: any, res: Response) => {
  const frontendOrigin = (
    process.env.FRONTEND_URL || 'https://melisa-phi.vercel.app'
  ).replace(/\/+$/, '');

  const emailRedirectTo = `${frontendOrigin}/`;
  const { email } = req.body;

  try {
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo,
      },
    });
    if (authError) {
      throw authError;
    }
    res.send(`Link was sent to ${email}. Please authenticate.`);
  } catch (error) {
    console.error('Error in OTP:', error);
    res.status(400).send({
      message: 'Error sending OTP. Please try again.',
    });
  }
};

export const registerController = async (req: any, res: Response) => {
  try {
    const result = await registerUser(req.body);

    if (!result.success) {
      return sendApiError(
        res,
        result.status,
        result.code,
        result.error && result.error,
        {
          field: result.field as any,
        },
      );
    }

    res.status(200).send({ message: 'Please confirm your email' });
  } catch (err: any) {
    console.error('Registration error:', err);
    sendApiError(
      res,
      400,
      'REGISTRATION_FAILED',
      err.message || 'Registration failed',
    );
  }
};
export const checkUsernameController = async (req: any, res: Response) => {
  const username =
    typeof req.query.username === 'string' ? req.query.username.trim() : '';

  if (!username) {
    return sendApiError(res, 400, 'VALIDATION_ERROR', 'Username is required', {
      field: 'username',
    });
  }

  try {
    const userNameExistsBool = await userNameExists(supabase, username);

    res.status(200).send({ exists: userNameExistsBool });
  } catch (err: any) {
    console.error('Check username error:', err);
    sendApiError(res, 500, 'INTERNAL_ERROR', 'Failed to check username');
  }
};

export const loginController = async (req: any, res: Response) => {
  const { email, password } = req.body;
  try {
    const { data: userData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });
    if (authError) {
      console.error('Login error:', authError);
      return res.status(400).send({ error: authError.message });
    }

    if (!userData.session) {
      return res.status(400).send({ error: 'Failed to create session' });
    }

    res.status(200).send({
      access_token: userData.session.access_token,
      refresh_token: userData.session.refresh_token,
      user: userData.user,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(400).send({ error: err.message || 'Login failed' });
  }
};
