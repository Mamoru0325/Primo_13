import { Test, TestingModule } from '@nestjs/testing';
import { CryptoService } from './crypto.service';

describe('CryptoService', () => {
  let service: CryptoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CryptoService],
    }).compile();

    service = module.get<CryptoService>(CryptoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateAesKey', () => {
    it('should generate a valid AES key', () => {
      const aesKey = service.generateAesKey();
      
      expect(aesKey).toBeDefined();
      expect(typeof aesKey).toBe('string');
      expect(aesKey.length).toBe(64);
    });

    it('should generate different keys on each call', () => {
      const key1 = service.generateAesKey();
      const key2 = service.generateAesKey();
      
      expect(key1).not.toBe(key2);
    });
  });

  describe('encryptWithAes and decryptWithAes', () => {
    it('should encrypt and decrypt data correctly', () => {
      const inputPayload = 'Hello, this is a test message!';
      const aesKey = service.generateAesKey();
      
      const encryptedData = service.encryptWithAes(inputPayload, aesKey);
      const decryptedPayload = service.decryptWithAes(encryptedData, aesKey);
      
      expect(encryptedData).toBeDefined();
      expect(encryptedData).not.toBe(inputPayload);
      expect(decryptedPayload).toBe(inputPayload);
    });

    it('should handle empty payload', () => {
      const inputPayload = '';
      const aesKey = service.generateAesKey();
      
      const encryptedData = service.encryptWithAes(inputPayload, aesKey);
      const decryptedPayload = service.decryptWithAes(encryptedData, aesKey);
      
      expect(decryptedPayload).toBe(inputPayload);
    });
  });

  describe('encryptAesKeyWithPrivateKey and decryptAesKeyWithPublicKey', () => {
    it('should encrypt and decrypt AES key correctly', () => {
      const aesKey = service.generateAesKey();
      
      const encryptedAesKey = service.encryptAesKeyWithPrivateKey(aesKey);
      const decryptedAesKey = service.decryptAesKeyWithPublicKey(encryptedAesKey);
      
      expect(encryptedAesKey).toBeDefined();
      expect(encryptedAesKey).not.toBe(aesKey);
      expect(decryptedAesKey).toBe(aesKey);
    });
  });

  describe('performEncryption and performDecryption', () => {
    it('should perform complete encryption and decryption flow', () => {
      const inputPayload = 'This is a secret message for testing the complete flow!';

      const encryptionResult = service.performEncryption(inputPayload);

      const decryptedPayload = service.performDecryption(
        encryptionResult.data1,
        encryptionResult.data2,
      );

      expect(encryptionResult.data1).toBeDefined();
      expect(encryptionResult.data2).toBeDefined();
      expect(decryptedPayload).toBe(inputPayload);
    });

    it('should handle long payload within limits', () => {
      const inputPayload = 'A'.repeat(2000);
      
      const encryptionResult = service.performEncryption(inputPayload);
      const decryptedPayload = service.performDecryption(
        encryptionResult.data1,
        encryptionResult.data2,
      );
      
      expect(decryptedPayload).toBe(inputPayload);
    });

    it('should handle special characters', () => {
      const inputPayload = 'Special chars: àáâãäåæçèéêëìíîïñòóôõöøùúûüý 🚀 ñ € ¿ ¡';
      
      const encryptionResult = service.performEncryption(inputPayload);
      const decryptedPayload = service.performDecryption(
        encryptionResult.data1,
        encryptionResult.data2,
      );
      
      expect(decryptedPayload).toBe(inputPayload);
    });
  });
});
