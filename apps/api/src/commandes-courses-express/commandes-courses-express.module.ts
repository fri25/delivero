import { Module } from '@nestjs/common';
import { PromotionsModule } from '../promotions/promotions.module';
import { CommandesCoursesExpressController } from './commandes-courses-express.controller';
import { CommandesCoursesExpressService } from './commandes-courses-express.service';

@Module({
  imports: [PromotionsModule],
  controllers: [CommandesCoursesExpressController],
  providers: [CommandesCoursesExpressService],
  exports: [CommandesCoursesExpressService],
})
export class CommandesCoursesExpressModule {}
