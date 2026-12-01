import { Module } from '@nestjs/common';
import { PromotionsModule } from '../promotions/promotions.module';
import { CommandesRepasController } from './commandes-repas.controller';
import { CommandesRepasService } from './commandes-repas.service';

@Module({
  imports: [PromotionsModule],
  controllers: [CommandesRepasController],
  providers: [CommandesRepasService],
  exports: [CommandesRepasService],
})
export class CommandesRepasModule {}
