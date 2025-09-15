# Crypto API - NestJS

A NestJS-based REST API service for encryption and decryption operations using RSA and AES cryptography.

## Features

- **RSA + AES Hybrid Encryption**: Combines the security of RSA with the performance of AES
- **RESTful API**: Clean and well-documented REST endpoints
- **Swagger Documentation**: Interactive API documentation at `/api-docs`
- **Input Validation**: Comprehensive request validation using class-validator
- **Unit Tests**: Full test coverage for services and controllers
- **E2E Tests**: End-to-end testing for complete API workflows
- **TypeScript**: Full TypeScript support with strict typing

## API Endpoints

### POST `/get-encrypt-data`
Encrypts a payload using RSA + AES hybrid encryption.

**Request Body:**
```json
{
  "payload": "string (0-2000 characters, required)"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "data1": "base64-encoded-encrypted-aes-key",
    "data2": "hex-encoded-encrypted-payload"
  }
}
```

### POST `/get-decrypt-data`
Decrypts previously encrypted data.

**Request Body:**
```json
{
  "data1": "string (encrypted AES key, required)",
  "data2": "string (encrypted payload, required)"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "payload": "original-decrypted-string"
  }
}
```

### POST `/admin/test`
Health check endpoint for smoke testing.

**Response:**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "message": "Crypto service is healthy",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Encryption Process

1. **Validate** request payload (0-2000 characters)
2. **Generate** random AES key
3. **Encrypt** payload with AES key → `data2`
4. **Encrypt** AES key with RSA private key → `data1`
5. **Return** `data1` and `data2`

## Decryption Process

1. **Validate** request payload (data1 and data2 required)
2. **Decrypt** AES key using RSA public key (from data1)
3. **Decrypt** payload using AES key (from data2)
4. **Return** original payload

## Prerequisites

- **Node.js** (version 18 or higher)
- **npm** (version 9 or higher)

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Primo_13
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## How to Start the Service

### Development Mode (with auto-reload)
```bash
npm run start:dev
```

### Production Mode
```bash
# Build the application
npm run build

# Start the production server
npm run start:prod
```

### Standard Mode
```bash
npm start
```

The service will start on `http://localhost:3000` by default.

## API Documentation

Once the service is running, you can access the interactive Swagger documentation at:

**http://localhost:3000/api-docs**

## Testing

### Run Unit Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm run test:cov
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

## Environment Configuration

You can configure the service using environment variables:

- `PORT`: Server port (default: 3000)

Example:
```bash
PORT=8080 npm run start:dev
```

## Project Structure

```
src/
├── crypto/                     # Crypto module
│   ├── models/                 # DTOs and response models
│   │   ├── encrypt-request.dto.ts
│   │   ├── decrypt-request.dto.ts
│   │   └── api-response.dto.ts
│   ├── crypto.controller.ts    # REST endpoints
│   ├── crypto.controller.spec.ts
│   └── crypto.module.ts
├── shared/                     # Shared services
│   ├── services/
│   │   ├── crypto.service.ts   # Encryption/decryption logic
│   │   └── crypto.service.spec.ts
│   └── shared.module.ts
├── app.module.ts              # Main application module
└── main.ts                    # Application bootstrap
```

## Security Notes

- The RSA key pair is currently embedded in the code for demonstration purposes
- In production, RSA keys should be:
  - Generated externally and stored securely
  - Loaded from environment variables or secure key management systems
  - Rotated regularly
- AES keys are generated randomly for each encryption operation
- The service uses PKCS1 padding for RSA operations

## Error Codes

| Error Code | Description |
|------------|-------------|
| `INVALID_PAYLOAD_LENGTH` | Payload is empty or exceeds 2000 characters |
| `MISSING_REQUIRED_FIELDS` | Required fields (data1/data2) are missing |
| `ENCRYPTION_ERROR` | Internal error during encryption process |
| `DECRYPTION_ERROR` | Internal error during decryption process |

## Development Commands

- `npm run build` - Build the application
- `npm run format` - Format code with Prettier
- `npm run lint` - Lint code with ESLint
- `npm run lint -- --fix` - Fix linting issues automatically

## License

This project is licensed under the UNLICENSED license.
