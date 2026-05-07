import * as crypto from 'crypto';

const ALGO = 'aes-256-gcm';

function getKey() {
  const k = process.env.ENCRYPTION_KEY || '';
  if (!k) throw new Error('ENCRYPTION_KEY not set');
  return Buffer.from(k, 'base64');
}

export function encryptString(plain: string) {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const buf = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: buf.toString('base64'),
  };
}

export function decryptString(obj: { iv: string; tag: string; data: string }) {
  const key = getKey();
  const iv = Buffer.from(obj.iv, 'base64');
  const tag = Buffer.from(obj.tag, 'base64');
  const data = Buffer.from(obj.data, 'base64');
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(data), decipher.final()]);
  return plain.toString('utf8');
}

export function packEncrypted(obj: { iv: string; tag: string; data: string }) {
  return Buffer.from(JSON.stringify(obj)).toString('base64');
}

export function unpackEncrypted(b64: string) {
  return JSON.parse(Buffer.from(b64, 'base64').toString('utf8')) as { iv: string; tag: string; data: string };
}
