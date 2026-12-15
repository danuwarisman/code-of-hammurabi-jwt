import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LawsController } from './laws.controller.js';
import { LawsService } from './laws.service.js';

@Module({
  imports: [AuthModule],
  controllers: [LawsController],
  providers: [LawsService],
})
export class LawsModule {}
