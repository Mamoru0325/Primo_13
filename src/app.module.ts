import { Module } from '@nestjs/common';
import { CryptoModule } from './crypto/crypto.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [SharedModule, CryptoModule],
})
export class AppModule {}
