import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { useAuthStore } from '../stores/auth-store';

// F-ADM-11 — promo codes (rules decided 2026-12-01).

export type TypeReduction = 'pourcentage' | 'livraison_offerte';
export type ServicePromo = 'repas' | 'colis' | 'courses_express';

export interface Promotion {
  id: string;
  code: string;
  description: string | null;
  typeReduction: TypeReduction;
  valeurPourcentage: number | null;
  plafond: string | null;
  typeService: ServicePromo | null;
  partenaireId: string | null;
  partenaire: { id: string; nom: string } | null;
  montantMinimum: string | null;
  debutAt: string | null;
  finAt: string | null;
  actif: boolean;
  createdAt: string;
  _count: { commandes: number };
}

export interface PromotionInput {
  code: string;
  description?: string | null;
  typeReduction: TypeReduction;
  valeurPourcentage?: number | null;
  plafond?: number | null;
  typeService?: ServicePromo | null;
  partenaireId?: string | null;
  montantMinimum?: number | null;
  debutAt?: string | null;
  finAt?: string | null;
  actif?: boolean;
}

const CLE = ['admin-promotions'];

export function usePromotions() {
  const token = useAuthStore((state) => state.token);
  return useQuery({
    queryKey: CLE,
    queryFn: () => apiFetch<Promotion[]>('/admin/promotions', { token }),
    enabled: Boolean(token),
  });
}

export function useCreerPromotion() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: PromotionInput) => apiFetch<Promotion>('/admin/promotions', { method: 'POST', body: dto, token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLE }),
  });
}

export function useModifierPromotion() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<PromotionInput> }) =>
      apiFetch<Promotion>(`/admin/promotions/${id}`, { method: 'PATCH', body: dto, token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLE }),
  });
}
