import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import * as SecureStore from 'expo-secure-store';

export { encodeBase64, decodeBase64 };

export async function generateKeyPair() {
  const keyPair = nacl.box.keyPair();
  await SecureStore.setItemAsync('privateKey', encodeBase64(keyPair.secretKey));
  return encodeBase64(keyPair.publicKey);
}

export async function getPublicKey(): Promise<string | null> {
  const privB64 = await SecureStore.getItemAsync('privateKey');
  if (!privB64) return null;
  const privKey = decodeBase64(privB64);
  const keyPair = nacl.box.keyPair.fromSecretKey(privKey);
  return encodeBase64(keyPair.publicKey);
}

export async function encryptMessage(
  plaintext: string,
  recipientPublicKey: Uint8Array
) {
  const senderPrivateKeyB64 = await SecureStore.getItemAsync('privateKey');
  if (!senderPrivateKeyB64) throw new Error('No private key found');
  const senderPrivateKey = decodeBase64(senderPrivateKeyB64);

  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const messageBytes = new TextEncoder().encode(plaintext);

  const encrypted = nacl.box(
    messageBytes,
    nonce,
    recipientPublicKey,
    senderPrivateKey
  );

  if (!encrypted) throw new Error('Encryption failed');

  return {
    ciphertext: encodeBase64(encrypted),
    nonce: encodeBase64(nonce),
  };
}

export async function decryptMessage(
  ciphertext: string,
  nonce: string,
  senderPublicKey: Uint8Array
): Promise<string> {
  const recipientPrivateKeyB64 = await SecureStore.getItemAsync('privateKey');
  if (!recipientPrivateKeyB64) return '[no key]';
  const recipientPrivateKey = decodeBase64(recipientPrivateKeyB64);

  const decrypted = nacl.box.open(
    decodeBase64(ciphertext),
    decodeBase64(nonce),
    senderPublicKey,
    recipientPrivateKey
  );

  if (!decrypted) return '[decryption failed]';
  return new TextDecoder().decode(decrypted);
}
