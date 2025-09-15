import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Crypto API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/get-encrypt-data (POST)', () => {
    it('should encrypt valid payload successfully', () => {
      const testPayload = 'Hello, this is a test message for encryption!';

      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: testPayload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBeNull();
          expect(res.body.data).toHaveProperty('data1');
          expect(res.body.data).toHaveProperty('data2');
          expect(typeof res.body.data.data1).toBe('string');
          expect(typeof res.body.data.data2).toBe('string');
        });
    });

    it('should reject empty payload', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: '' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBe('INVALID_PAYLOAD_LENGTH');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject payload exceeding 2000 characters', () => {
      const longPayload = 'A'.repeat(2001);

      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: longPayload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBe('INVALID_PAYLOAD_LENGTH');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject request without payload field', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({})
        .expect(400);
    });

    it('should reject request with invalid payload type', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 123 })
        .expect(400);
    });
  });

  describe('/get-decrypt-data (POST)', () => {
    it('should complete encrypt-decrypt flow successfully', async () => {
      const originalPayload = 'Test message for complete flow validation';

      const encryptResponse = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      expect(encryptResponse.body.successful).toBe(true);
      const { data1, data2 } = encryptResponse.body.data;

      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBeNull();
          expect(res.body.data).toHaveProperty('payload');
          expect(res.body.data.payload).toBe(originalPayload);
        });
    });

    it('should reject request with missing data1', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data2: 'some-encrypted-data' })
        .expect(400);
    });

    it('should reject request with missing data2', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1: 'some-encrypted-key' })
        .expect(400);
    });

    it('should reject request with empty data1', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1: '', data2: 'some-encrypted-data' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBe('MISSING_REQUIRED_FIELDS');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject request with empty data2', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1: 'some-encrypted-key', data2: '' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBe('MISSING_REQUIRED_FIELDS');
          expect(res.body.data).toBeNull();
        });
    });
  });

  describe('/admin/test (POST)', () => {
    it('should return healthy status', () => {
      return request(app.getHttpServer())
        .post('/admin/test')
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBeNull();
          expect(res.body.data).toHaveProperty('message', 'Crypto service is healthy');
          expect(res.body.data).toHaveProperty('timestamp');
        });
    });
  });
});
