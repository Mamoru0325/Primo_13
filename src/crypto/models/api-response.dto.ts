import { ApiProperty } from '@nestjs/swagger';

export class EncryptedDataDto {
  @ApiProperty({
    description: 'Encrypted AES key',
    example: 'base64-encoded-encrypted-aes-key',
  })
  data1: string;

  @ApiProperty({
    description: 'Encrypted payload',
    example: 'hex-encoded-encrypted-payload',
  })
  data2: string;
}

export class DecryptedDataDto {
  @ApiProperty({
    description: 'Decrypted payload',
    example: 'Hello, this is a secret message!',
  })
  payload: string;
}

export class ApiResponseDto<T = any> {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: true,
  })
  successful: boolean;

  @ApiProperty({
    description: 'Error code if operation failed',
    example: null,
    required: false,
  })
  error_code: string | null;

  @ApiProperty({
    description: 'Response data',
    required: false,
  })
  data: T | null;
}
