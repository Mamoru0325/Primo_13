import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class EncryptRequestDto {
  @ApiProperty({
    description: 'The payload to encrypt',
    example: 'Hello, this is a secret message!',
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  payload: string;
}
