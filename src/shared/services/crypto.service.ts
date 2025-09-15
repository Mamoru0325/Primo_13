import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class CryptoService {
  private readonly publicKey: string;
  private readonly privateKey: string;

  constructor() {
    this.publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA7wtoSt1dtddy3YgYfHTR
3oDf2gJCVSmPITCHJJChxHJtqKD0KdhdOZgTfXn0MkMlJKBevgx8sCbWBDbGlpx4
ul/0R7FEn5CWhh3v3K+r/B7OpiGvZVJaZl86HbIeFKD+E28A2hlzvSDcOAuPaI79
nmHhdBiAq67aFdFZn9Tif/3BnUdv4UMhxe1TdV8EkZzKrs8cZWTt4oMUEByv82xo
X6Bs77XUj8Hs7N3KFX42mkKfKTjDu8PAkByQPuElbdEtZBIjYTVvJ7/K6dzWkmr1
naSQKDUtL/25Dqf8NjjrFCCTKcuJvztRdMMU8NM3AJFil9KDqQ8ZANh81kU5scYa
EwIDAQAB
-----END PUBLIC KEY-----`;

    // Generate new keys on each startup for demo - in production use fixed keys from env vars
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });
    this.publicKey = publicKey;
    this.privateKey = privateKey;
  }

  generateAesKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  encryptWithAes(payload: string, aesKey: string): string {
    const iv = crypto.randomBytes(16);
    const key = Buffer.from(aesKey, 'hex');
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(payload, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  }

  decryptWithAes(encryptedData: string, aesKey: string): string {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = parts[1];
    const key = Buffer.from(aesKey, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  encryptAesKeyWithPrivateKey(aesKey: string): string {
    const encrypted = crypto.privateEncrypt(
      {
        key: this.privateKey,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      Buffer.from(aesKey)
    );
    return encrypted.toString('base64');
  }

  decryptAesKeyWithPublicKey(encryptedAesKey: string): string {
    const decrypted = crypto.publicDecrypt(
      {
        key: this.publicKey,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      Buffer.from(encryptedAesKey, 'base64')
    );
    return decrypted.toString();
  }

  performEncryption(payload: string): { data1: string; data2: string } {
    const aesKey = this.generateAesKey();

    const data2 = this.encryptWithAes(payload, aesKey);

    const data1 = this.encryptAesKeyWithPrivateKey(aesKey);

    return { data1, data2 };
  }

  performDecryption(data1: string, data2: string): string {
    const aesKey = this.decryptAesKeyWithPublicKey(data1);

    const payload = this.decryptWithAes(data2, aesKey);

    return payload;
  }
}
