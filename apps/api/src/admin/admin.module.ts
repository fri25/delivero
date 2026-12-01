import { Module } from '@nestjs/common';
import { CommandesColisModule } from '../commandes-colis/commandes-colis.module';
import { CommandesCoursesExpressModule } from '../commandes-courses-express/commandes-courses-express.module';
import { CommandesEmplettesModule } from '../commandes-emplettes/commandes-emplettes.module';
import { CommandesRepasModule } from '../commandes-repas/commandes-repas.module';
import { PaiementsModule } from '../paiements/paiements.module';
import { AdminCaisseController } from './admin-caisse.controller';
import { AdminCaisseService } from './admin-caisse.service';
import { AdminCommandesController } from './admin-commandes.controller';
import { AdminCommandesService } from './admin-commandes.service';
import { AdminIncidentsController } from './admin-incidents.controller';
import { AdminIncidentsService } from './admin-incidents.service';
import { AdminPartenairesController } from './admin-partenaires.controller';
import { AdminPartenairesService } from './admin-partenaires.service';
import { AdminPromotionsController } from './admin-promotions.controller';
import { AdminPromotionsService } from './admin-promotions.service';
import { AdminStatistiquesController } from './admin-statistiques.controller';
import { AdminStatistiquesService } from './admin-statistiques.service';
import { AdminLivreursController } from './admin-livreurs.controller';
import { AdminLivreursService } from './admin-livreurs.service';
import { AdminSaisieManuelleController } from './admin-saisie-manuelle.controller';
import { AdminSaisieManuelleService } from './admin-saisie-manuelle.service';
import { AdminZonesController } from './admin-zones.controller';
import { AdminZonesService } from './admin-zones.service';

@Module({
  imports: [
    CommandesRepasModule,
    CommandesColisModule,
    CommandesEmplettesModule,
    CommandesCoursesExpressModule,
    PaiementsModule,
  ],
  controllers: [
    AdminCommandesController,
    AdminLivreursController,
    AdminZonesController,
    AdminCaisseController,
    AdminSaisieManuelleController,
    AdminIncidentsController,
    AdminPartenairesController,
    AdminStatistiquesController,
    AdminPromotionsController,
  ],
  providers: [
    AdminCommandesService,
    AdminLivreursService,
    AdminZonesService,
    AdminCaisseService,
    AdminSaisieManuelleService,
    AdminIncidentsService,
    AdminPartenairesService,
    AdminStatistiquesService,
    AdminPromotionsService,
  ],
})
export class AdminModule {}
