import { IsInt, Max, Min } from 'class-validator';

export class ProposerPrixAchatDto {
  /** Price of the purchase found by the livreur, in FCFA. */
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  montantAchat!: number;
}
