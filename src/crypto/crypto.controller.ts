import {
  Body,
  Controller,
  Post,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CryptoService } from '../shared/services/crypto.service';
import { EncryptRequestDto } from './models/encrypt-request.dto';
import { DecryptRequestDto } from './models/decrypt-request.dto';
import { ApiResponseDto, EncryptedDataDto, DecryptedDataDto } from './models/api-response.dto';

@ApiTags('Crypto')
@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('/get-encrypt-data')
  @ApiOperation({ summary: 'Encrypt payload data' })
  @ApiResponse({
    status: 200,
    description: 'Successfully encrypted data',
    type: ApiResponseDto<EncryptedDataDto>,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request payload',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: ApiResponseDto,
  })
  encryptData(@Body() encryptRequest: EncryptRequestDto): ApiResponseDto<EncryptedDataDto> {
    try {
      if (!encryptRequest.payload || encryptRequest.payload.length > 2000) {
        return {
          successful: false,
          error_code: 'INVALID_PAYLOAD_LENGTH',
          data: null,
        };
      }

      const encryptedData = this.cryptoService.performEncryption(encryptRequest.payload);

      return {
        successful: true,
        error_code: null,
        data: encryptedData,
      };
    } catch (error) {
      throw new HttpException(
        {
          successful: false,
          error_code: 'ENCRYPTION_ERROR',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('/get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt encrypted data' })
  @ApiResponse({
    status: 200,
    description: 'Successfully decrypted data',
    type: ApiResponseDto<DecryptedDataDto>,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: ApiResponseDto,
  })
  decryptData(@Body() decryptRequest: DecryptRequestDto): ApiResponseDto<DecryptedDataDto> {
    try {
      if (!decryptRequest.data1 || !decryptRequest.data2) {
        return {
          successful: false,
          error_code: 'MISSING_REQUIRED_FIELDS',
          data: null,
        };
      }

      const decryptedPayload = this.cryptoService.performDecryption(
        decryptRequest.data1,
        decryptRequest.data2,
      );

      return {
        successful: true,
        error_code: null,
        data: { payload: decryptedPayload },
      };
    } catch (error) {
      throw new HttpException(
        {
          successful: false,
          error_code: 'DECRYPTION_ERROR',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('/admin/test')
  @ApiOperation({ summary: 'Admin test endpoint for smoke testing' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    type: ApiResponseDto,
  })
  adminTest(): ApiResponseDto {
    return {
      successful: true,
      error_code: null,
      data: { message: 'Crypto service is healthy', timestamp: new Date().toISOString() },
    };
  }
}
