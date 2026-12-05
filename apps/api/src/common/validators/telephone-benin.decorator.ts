import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';
import { normaliserTelephoneSaisi } from '../../auth/telephone';

export const MESSAGE_TELEPHONE_INVALIDE =
  'Numéro de téléphone invalide : 10 chiffres commençant par 01 (ex. 01 57 86 69 59).';

/**
 * A Benin phone number typed today (01XXXXXXXX, with or without +229 and
 * spaces), stored in its international form (+22901XXXXXXXX).
 */
export function TelephoneBenin(): PropertyDecorator {
  return applyDecorators(
    Transform(({ value }: { value: unknown }) =>
      typeof value === 'string'
        ? (normaliserTelephoneSaisi(value) ?? value)
        : value,
    ),
    IsString(),
    Matches(/^\+22901\d{8}$/, { message: MESSAGE_TELEPHONE_INVALIDE }),
  );
}
