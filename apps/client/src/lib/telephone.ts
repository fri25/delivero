// Benin numbers have 10 digits starting with 01 since the 2024 renumbering.
// Same rule as the API (apps/api/src/auth/telephone.ts, normaliserTelephoneSaisi).

export const AIDE_TELEPHONE = '10 chiffres commençant par 01 (ex. 01 57 86 69 59).';

/** International form (+22901XXXXXXXX) of a number typed by a client, or null. */
export function normaliserTelephone(saisie: string): string | null {
  const national = saisie.replace(/[\s.-]/g, '').replace(/^(\+|00)229/, '');
  return /^01\d{8}$/.test(national) ? `+229${national}` : null;
}
