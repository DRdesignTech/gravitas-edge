import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { OpportunitiesModule } from '../opportunities/opportunities.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [ConfigModule, OpportunitiesModule, UsersModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
