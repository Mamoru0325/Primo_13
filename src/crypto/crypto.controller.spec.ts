import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { CryptoController } from './crypto.controller';
import { CryptoService } from '../shared/services/crypto.service';
import { EncryptRequestDto } from './models/encrypt-request.dto';
import { DecryptRequestDto } from './models/decrypt-request.dto';

describe('CryptoController', () => {
  let controller: CryptoController;
  let cryptoService: CryptoService;

  const mockCryptoService = {
    performEncryption: jest.fn(),
    performDecryption: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CryptoController],
      providers: [
        {
          provide: CryptoService,
          useValue: mockCryptoService,
        },
      ],
    }).compile();

    controller = module.get<CryptoController>(CryptoController);
    cryptoService = module.get<CryptoService>(CryptoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('encryptData', () => {
    it('should encrypt data successfully', () => {
      const inputRequest: EncryptRequestDto = {
        payload: 'Test message',
      };
      const mockEncryptedData = {
        data1: 'encrypted-aes-key',
        data2: 'encrypted-payload',
      };
      mockCryptoService.performEncryption.mockReturnValue(mockEncryptedData);

      const actualResult = controller.encryptData(inputRequest);

      expect(mockCryptoService.performEncryption).toHaveBeenCalledWith(inputRequest.payload);
      expect(actualResult.successful).toBe(true);
      expect(actualResult.error_code).toBeNull();
      expect(actualResult.data).toEqual(mockEncryptedData);
    });

    it('should return error for empty payload', () => {
      const inputRequest: EncryptRequestDto = {
        payload: '',
      };

      const actualResult = controller.encryptData(inputRequest);

      expect(mockCryptoService.performEncryption).not.toHaveBeenCalled();
      expect(actualResult.successful).toBe(false);
      expect(actualResult.error_code).toBe('INVALID_PAYLOAD_LENGTH');
      expect(actualResult.data).toBeNull();
    });

    it('should return error for payload exceeding 2000 characters', () => {
      const inputRequest: EncryptRequestDto = {
        payload: 'A'.repeat(2001),
      };

      const actualResult = controller.encryptData(inputRequest);

      expect(mockCryptoService.performEncryption).not.toHaveBeenCalled();
      expect(actualResult.successful).toBe(false);
      expect(actualResult.error_code).toBe('INVALID_PAYLOAD_LENGTH');
      expect(actualResult.data).toBeNull();
    });

    it('should throw HttpException when service throws error', () => {
      const inputRequest: EncryptRequestDto = {
        payload: 'Test message',
      };
      mockCryptoService.performEncryption.mockImplementation(() => {
        throw new Error('Encryption failed');
      });

      expect(() => controller.encryptData(inputRequest)).toThrow(HttpException);
      expect(() => controller.encryptData(inputRequest)).toThrow(
        new HttpException(
          {
            successful: false,
            error_code: 'ENCRYPTION_ERROR',
            data: null,
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('decryptData', () => {
    it('should decrypt data successfully', () => {
      const inputRequest: DecryptRequestDto = {
        data1: 'encrypted-aes-key',
        data2: 'encrypted-payload',
      };
      const mockDecryptedPayload = 'Decrypted message';
      mockCryptoService.performDecryption.mockReturnValue(mockDecryptedPayload);

      const actualResult = controller.decryptData(inputRequest);

      expect(mockCryptoService.performDecryption).toHaveBeenCalledWith(
        inputRequest.data1,
        inputRequest.data2,
      );
      expect(actualResult.successful).toBe(true);
      expect(actualResult.error_code).toBeNull();
      expect(actualResult.data).toEqual({ payload: mockDecryptedPayload });
    });

    it('should return error for missing data1', () => {
      const inputRequest: DecryptRequestDto = {
        data1: '',
        data2: 'encrypted-payload',
      };

      const actualResult = controller.decryptData(inputRequest);

      expect(mockCryptoService.performDecryption).not.toHaveBeenCalled();
      expect(actualResult.successful).toBe(false);
      expect(actualResult.error_code).toBe('MISSING_REQUIRED_FIELDS');
      expect(actualResult.data).toBeNull();
    });

    it('should return error for missing data2', () => {
      const inputRequest: DecryptRequestDto = {
        data1: 'encrypted-aes-key',
        data2: '',
      };

      const actualResult = controller.decryptData(inputRequest);

      expect(mockCryptoService.performDecryption).not.toHaveBeenCalled();
      expect(actualResult.successful).toBe(false);
      expect(actualResult.error_code).toBe('MISSING_REQUIRED_FIELDS');
      expect(actualResult.data).toBeNull();
    });

    it('should throw HttpException when service throws error', () => {
      const inputRequest: DecryptRequestDto = {
        data1: 'encrypted-aes-key',
        data2: 'encrypted-payload',
      };
      mockCryptoService.performDecryption.mockImplementation(() => {
        throw new Error('Decryption failed');
      });

      expect(() => controller.decryptData(inputRequest)).toThrow(HttpException);
      expect(() => controller.decryptData(inputRequest)).toThrow(
        new HttpException(
          {
            successful: false,
            error_code: 'DECRYPTION_ERROR',
            data: null,
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('adminTest', () => {
    it('should return healthy status', () => {
      const actualResult = controller.adminTest();

      expect(actualResult.successful).toBe(true);
      expect(actualResult.error_code).toBeNull();
      expect(actualResult.data).toHaveProperty('message', 'Crypto service is healthy');
      expect(actualResult.data).toHaveProperty('timestamp');
      expect(new Date(actualResult.data.timestamp)).toBeInstanceOf(Date);
    });
  });
});
