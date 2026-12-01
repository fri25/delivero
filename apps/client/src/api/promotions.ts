import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';
import { useAuthStore } from '../stores/auth-store';
import type { PromotionVerifiee } from '@/lib/promotion';

export type ServicePromo = 'repas' | 'colis' | 'courses_express';

/** F-ADM-11: checks a promo code for this service (and restaurant, Repas). */
export function useVerifierCodePromo() {
  const token = useAuthStore((state) => state.token);
  return useMutation({
    mutationFn: (input: { code: string; typeService: ServicePromo; partenaireId?: string }) =>
      apiFetch<PromotionVerifiee>('/promotions/verifier', { method: 'POST', body: input, token }),
  });
}
