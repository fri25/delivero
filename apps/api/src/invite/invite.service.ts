import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TypeService } from '@prisma/client';
import { CommandesColisService } from '../commandes-colis/commandes-colis.service';
import { CommandesCoursesExpressService } from '../commandes-courses-express/commandes-courses-express.service';
import { CommandesRepasService } from '../commandes-repas/commandes-repas.service';
import { NotationsService } from '../notations/notations.service';
import { NoterCommandeDto } from '../notations/dto/noter-commande.dto';
import { JetonInviteService } from '../notifications/jeton-invite.service';
import { PaiementsService } from '../paiements/paiements.service';
import { PrismaService } from '../prisma/prisma.service';

/**
 * F-CLI-02: follow-up of orders placed without an account. Creating them was
 * closed on 2026-12-01 (an account is required to order); guest orders placed
 * before stay reachable through their signed tracking link: track, pay,
 * cancel, rate.
 */
@Injectable()
export class InviteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly repas: CommandesRepasService,
    private readonly colis: CommandesColisService,
    private readonly coursesExpress: CommandesCoursesExpressService,
    private readonly paiements: PaiementsService,
    private readonly notations: NotationsService,
    private readonly jetonInvite: JetonInviteService,
  ) {}

  /** Guest tracking page: the order as its owner sees it. */
  async suivi(jeton: string) {
    const commande = await this.resoudre(jeton);
    return {
      typeService: commande.typeService,
      commandeServiceId: commande.commandeServiceId,
      commande: await this.detail(
        commande.typeService,
        commande.commandeServiceId,
      ),
    };
  }

  async initierPaiement(jeton: string) {
    const { id } = await this.resoudre(jeton);
    return this.paiements.initierInvite(id, jeton);
  }

  async synchroniserPaiement(jeton: string) {
    const { id } = await this.resoudre(jeton);
    return this.paiements.synchroniserInvite(id);
  }

  async annuler(jeton: string) {
    const { id, typeService, commandeServiceId } = await this.resoudre(jeton);
    const demandeur = { commandeInviteId: id };
    switch (typeService) {
      case TypeService.repas:
        return this.repas.annuler(demandeur, commandeServiceId);
      case TypeService.colis:
        return this.colis.annuler(demandeur, commandeServiceId);
      case TypeService.courses_express:
        return this.coursesExpress.annuler(demandeur, commandeServiceId);
      default:
        throw new BadRequestException('Service non disponible sans compte.');
    }
  }

  async noter(jeton: string, dto: NoterCommandeDto) {
    const { id } = await this.resoudre(jeton);
    return this.notations.noter(await this.notations.getCommande(id), dto);
  }

  // Invalid, forged or non-guest links all answer 404 alike: nothing to learn
  // from probing.
  private async resoudre(jeton: string) {
    const commandeId = this.jetonInvite.verifier(jeton);
    const commande = commandeId
      ? await this.prisma.commande.findUnique({
          where: { id: commandeId },
          select: {
            id: true,
            typeService: true,
            clientId: true,
            commandeRepas: { select: { id: true } },
            commandeColis: { select: { id: true } },
            commandeCoursesExpress: { select: { id: true } },
          },
        })
      : null;
    const specialisation =
      commande?.commandeRepas ??
      commande?.commandeColis ??
      commande?.commandeCoursesExpress;
    if (!commande || commande.clientId !== null || !specialisation) {
      throw new NotFoundException('Commande introuvable.');
    }
    return {
      id: commande.id,
      typeService: commande.typeService,
      commandeServiceId: specialisation.id,
    };
  }

  private detail(typeService: TypeService, commandeServiceId: string) {
    switch (typeService) {
      case TypeService.repas:
        return this.repas.findOneForInvite(commandeServiceId);
      case TypeService.colis:
        return this.colis.findOneForInvite(commandeServiceId);
      case TypeService.courses_express:
        return this.coursesExpress.findOneForInvite(commandeServiceId);
      default:
        throw new NotFoundException('Commande introuvable.');
    }
  }
}
