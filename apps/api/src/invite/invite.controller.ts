import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../auth/decorators/public.decorator';
import { NoterCommandeDto } from '../notations/dto/noter-commande.dto';
import { InviteService } from './invite.service';

// F-CLI-02: orders placed without an account. Creating one was closed on
// 2026-12-01 (user decision: an account is required to order); what stays is
// the follow-up of guest orders placed before, reachable only through their
// signed link `:jeton` (see JetonInviteService): track, pay, cancel, rate.
@Public()
@Controller('invite')
export class InviteController {
  constructor(private readonly inviteService: InviteService) {}

  @Get('suivi/:jeton')
  suivi(@Param('jeton') jeton: string) {
    return this.inviteService.suivi(jeton);
  }

  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post('suivi/:jeton/paiement/initier')
  @HttpCode(200)
  initierPaiement(@Param('jeton') jeton: string) {
    return this.inviteService.initierPaiement(jeton);
  }

  @Post('suivi/:jeton/paiement/synchroniser')
  @HttpCode(200)
  synchroniserPaiement(@Param('jeton') jeton: string) {
    return this.inviteService.synchroniserPaiement(jeton);
  }

  @Patch('suivi/:jeton/annuler')
  annuler(@Param('jeton') jeton: string) {
    return this.inviteService.annuler(jeton);
  }

  @Post('suivi/:jeton/notations')
  noter(@Param('jeton') jeton: string, @Body() dto: NoterCommandeDto) {
    return this.inviteService.noter(jeton, dto);
  }
}
