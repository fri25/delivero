import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { VerifierPromotionDto } from './dto/verifier-promotion.dto';
import { PromotionsService } from './promotions.service';

// Signed-in clients only (orders require an account since 01/12): keeps
// anonymous code guessing out.
@Controller('promotions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Post('verifier')
  @HttpCode(200)
  verifier(@Body() dto: VerifierPromotionDto) {
    return this.promotionsService.verifier(
      dto.code,
      dto.typeService,
      dto.partenaireId ?? null,
    );
  }
}
