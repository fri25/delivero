import { Module } from '@nestjs/common';
import { PromotionsModule } from '../promotions/promotions.module';
import { CommandesColisController } from './commandes-colis.controller';
import { CommandesColisService } from './commandes-colis.service';

@Module({
  imports: [PromotionsModule],
  controllers: [CommandesColisController],
  providers: [CommandesColisService],
  exports: [CommandesColisService],
})
export class CommandesColisModule {}
