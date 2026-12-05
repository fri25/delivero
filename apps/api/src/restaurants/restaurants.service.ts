import { Injectable, NotFoundException } from '@nestjs/common';
import { TypePartenaire } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MediasService } from '../medias/medias.service';
import { CreatePlatDto } from './dto/create-plat.dto';
import { UpdatePlatDto } from './dto/update-plat.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { correspondanceRecherche } from './recherche-catalogue';

// [DÉDUIT] "Price" filter (F-CLI-11) and "plat dès" on the cards: no price
// level is defined per restaurant, so it is derived from the menu — price
// range of available dishes, drinks and add-ons excluded (a 300 F drink is
// not a meal).
const CATEGORIES_HORS_PRIX = /boisson|suppl[ée]ment|accompagnement/i;

export function fourchettePrixRepas(
  plats: { prix: { toString(): string }; categorie: string | null }[],
): { prixMin: number | null; prixMax: number | null } {
  const prix = plats
    .filter((plat) => !CATEGORIES_HORS_PRIX.test(plat.categorie ?? ''))
    .map((plat) => Number(plat.prix.toString()));
  if (prix.length === 0) {
    return { prixMin: null, prixMax: null };
  }
  return { prixMin: Math.min(...prix), prixMax: Math.max(...prix) };
}

@Injectable()
export class RestaurantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly medias: MediasService,
  ) {}

  async findAllPublic(search?: string) {
    const restaurants = await this.prisma.partenaire.findMany({
      where: {
        type: TypePartenaire.restaurant,
        statutOuverture: true,
        suspendu: false,
      },
      select: {
        id: true,
        nom: true,
        logoUrl: true,
        imageUrl: true,
        description: true,
        horaires: true,
        noteMoyenne: true,
        statutOuverture: true,
        specialiteCuisine: true,
        delaiMoyenMinutes: true,
        typesCuisine: true,
        delaiPreparationMin: true,
        plats: {
          where: { disponible: true },
          select: { nom: true, description: true, prix: true, categorie: true },
        },
      },
      orderBy: { nom: 'asc' },
    });
    const resultats = restaurants.map(({ plats, ...restaurant }) => ({
      restaurant: {
        ...restaurant,
        ...fourchettePrixRepas(plats),
      },
      platsCorrespondants: search
        ? correspondanceRecherche({ ...restaurant, plats }, search)
        : [],
    }));
    return resultats
      .filter(({ platsCorrespondants }) => platsCorrespondants !== null)
      .map(({ restaurant, platsCorrespondants }) => ({
        ...restaurant,
        platsCorrespondants,
      }));
  }

  // V06 : projection en liste blanche — un `include` sans `select` renvoyait
  // tous les champs scalaires de Partenaire, dont userId, tauxCommission,
  // latitude/longitude et zoneId (aucun usage client à ce stade, aucune
  // intégration Maps réelle — voir CLAUDE.md [À FAIRE]).
  async findOnePublic(id: string) {
    const restaurant = await this.prisma.partenaire.findFirst({
      // A suspended restaurant (F-ADM-08) no longer exists for clients.
      where: { id, type: TypePartenaire.restaurant, suspendu: false },
      select: {
        id: true,
        nom: true,
        logoUrl: true,
        imageUrl: true,
        description: true,
        horaires: true,
        adresse: true,
        pointDeRepere: true,
        statutOuverture: true,
        noteMoyenne: true,
        specialiteCuisine: true,
        delaiMoyenMinutes: true,
        typesCuisine: true,
        delaiPreparationMin: true,
        plats: { orderBy: [{ categorie: 'asc' }, { nom: 'asc' }] },
        zone: { select: { fraisLivraison: true } },
      },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant introuvable.');
    }
    // Frais de livraison à plat pour le client (RG-08) : la zone elle-même
    // reste un détail d'implémentation côté zones de tarification.
    const { zone, ...rest } = restaurant;
    return { ...rest, fraisLivraison: zone.fraisLivraison };
  }

  async getOwn(userId: string) {
    const partenaire = await this.prisma.partenaire.findFirst({
      where: { userId, type: TypePartenaire.restaurant },
    });
    if (!partenaire) {
      throw new NotFoundException('Aucun restaurant associé à ce compte.');
    }
    return partenaire;
  }

  async updateOwn(userId: string, dto: UpdateRestaurantDto) {
    const partenaire = await this.getOwn(userId);
    const logoUrl = dto.logoUrl?.trim();
    if (logoUrl) {
      this.medias.assertUrlsAutorisees([logoUrl], 'logos');
    }
    const imageUrl = dto.imageUrl?.trim();
    if (imageUrl) {
      this.medias.assertUrlsAutorisees([imageUrl], 'couvertures');
    }
    return this.prisma.partenaire.update({
      where: { id: partenaire.id },
      data: {
        ...dto,
        ...(dto.logoUrl !== undefined ? { logoUrl: logoUrl || null } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: imageUrl || null } : {}),
      },
    });
  }

  async toggleOuverture(userId: string, statutOuverture: boolean) {
    const partenaire = await this.getOwn(userId);
    return this.prisma.partenaire.update({
      where: { id: partenaire.id },
      data: { statutOuverture },
    });
  }

  async listOwnPlats(userId: string) {
    const partenaire = await this.getOwn(userId);
    return this.prisma.plat.findMany({
      where: { partenaireId: partenaire.id },
      orderBy: [{ categorie: 'asc' }, { nom: 'asc' }],
    });
  }

  async createPlat(userId: string, dto: CreatePlatDto) {
    const partenaire = await this.getOwn(userId);
    if (dto.photoUrl && dto.photoUrl.trim() !== '') {
      this.medias.assertUrlsAutorisees([dto.photoUrl], 'plats');
    }
    return this.prisma.plat.create({
      data: {
        ...dto,
        photoUrl: dto.photoUrl?.trim() || null,
        partenaireId: partenaire.id,
      },
    });
  }

  async updatePlat(userId: string, platId: string, dto: UpdatePlatDto) {
    const plat = await this.getOwnPlat(userId, platId);
    if (dto.photoUrl && dto.photoUrl.trim() !== '') {
      this.medias.assertUrlsAutorisees([dto.photoUrl], 'plats');
    }
    return this.prisma.plat.update({
      where: { id: plat.id },
      data: {
        ...dto,
        ...(dto.photoUrl !== undefined
          ? { photoUrl: dto.photoUrl?.trim() || null }
          : {}),
      },
    });
  }

  async togglePlatDisponibilite(
    userId: string,
    platId: string,
    disponible: boolean,
  ) {
    const plat = await this.getOwnPlat(userId, platId);
    return this.prisma.plat.update({
      where: { id: plat.id },
      data: { disponible },
    });
  }

  async removePlat(userId: string, platId: string) {
    const plat = await this.getOwnPlat(userId, platId);
    await this.prisma.plat.delete({ where: { id: plat.id } });
  }

  private async getOwnPlat(userId: string, platId: string) {
    const partenaire = await this.getOwn(userId);
    const plat = await this.prisma.plat.findUnique({ where: { id: platId } });
    if (!plat || plat.partenaireId !== partenaire.id) {
      throw new NotFoundException('Plat introuvable.');
    }
    return plat;
  }
}
