import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DecryptRequestDto {
  @ApiProperty({
    description: 'Encrypted AES key',
    example: 'base64-encoded-encrypted-aes-key',
  })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({
    description: 'Encrypted payload',
    example: 'hex-encoded-encrypted-payload',
  })
  @IsString()
  @IsNotEmpty()
  data2: string;
}
