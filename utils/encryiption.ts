import { randomBytes } from 'crypto';
import { hash, argon2id } from 'argon2';

// Use your existing package imports
import { box_keyPair, encodeBase64 } from 'tweetnacl-ts';

import { AESGCMEncrypt } from '../functions/cryptoFunctions';

export const generateUserEncryption = async (password: string) => {
  const keyPair = box_keyPair();

  const publicKey = encodeBase64(keyPair.publicKey);
  const privateKey = encodeBase64(keyPair.secretKey);

  const salt = randomBytes(16);
  const iv = randomBytes(12);

  const passwordKey = await hash(password, {
    type: argon2id,
    salt,
    hashLength: 32,
    raw: true,
  });

  const encryptedPrivateKey = await AESGCMEncrypt(
    privateKey,
    new Uint8Array(passwordKey),
    new Uint8Array(iv),
  );

  return {
    publicKey,
    encryptedPrivateKey,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
  };
};
