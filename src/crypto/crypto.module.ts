import { Module } from '@nestjs/common';
import { CryptoController } from './crypto.controller';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [SharedModule],
  controllers: [CryptoController],
})
export class CryptoModule {}
