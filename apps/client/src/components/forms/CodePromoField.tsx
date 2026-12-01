import { useState, type SyntheticEvent } from 'react';
import { Check, TicketPercent, X } from 'lucide-react';
import { useVerifierCodePromo, type ServicePromo } from '@/api/promotions';
import { formatPrixFcfa } from '@/lib/format';
import { libelleReduction, type ApercuReduction, type PromotionVerifiee } from '@/lib/promotion';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Promo code entry of the order recap (F-ADM-11). Signed-in clients only:
 * orders require an account. The parent keeps the applied code and sends
 * it with the order; the server checks and prices it again.
 */
export function CodePromoField({
  typeService,
  partenaireId,
  promotion,
  apercu,
  onChange,
}: {
  typeService: ServicePromo;
  partenaireId?: string;
  promotion: PromotionVerifiee | null;
  apercu: ApercuReduction | null;
  onChange: (promotion: PromotionVerifiee | null) => void;
}) {
  const token = useAuthStore((state) => state.token);
  const verifier = useVerifierCodePromo();
  const [saisie, setSaisie] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);

  if (!token) return null;

  const appliquer = (event: SyntheticEvent) => {
    event.preventDefault();
    const code = saisie.trim();
    if (!code) return;
    setErreur(null);
    verifier.mutate(
      { code, typeService, partenaireId },
      {
        onSuccess: (promo) => {
          onChange(promo);
          setSaisie('');
        },
        onError: (error) => setErreur(error.message),
      },
    );
  };

  if (promotion) {
    return (
      <div className="rounded-xl border border-primary/30 bg-accent px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm">
            <strong className="font-mono">{promotion.code}</strong> · {libelleReduction(promotion)}
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground"
            aria-label={`Retirer le code ${promotion.code}`}
          >
            <X className="size-4" />
          </button>
        </div>
        {apercu?.motif ? (
          <p className="mt-1 text-xs font-medium text-destructive">{apercu.motif}</p>
        ) : apercu && apercu.montant > 0 ? (
          <p className="mt-1 text-xs text-primary">Vous économisez {formatPrixFcfa(apercu.montant)}.</p>
        ) : null}
        {promotion.description && <p className="mt-0.5 text-xs text-muted-foreground">{promotion.description}</p>}
      </div>
    );
  }

  // Not a <form>: the field sits inside order forms; Enter applies the code.
  return (
    <div>
      <label htmlFor={`code-promo-${typeService}`} className="text-sm font-semibold">
        Code promo
      </label>
      <div className="mt-1.5 flex gap-2">
        <div className="relative flex-1">
          <TicketPercent className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id={`code-promo-${typeService}`}
            value={saisie}
            onChange={(event) => {
              setSaisie(event.target.value.toUpperCase());
              setErreur(null);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') appliquer(event);
            }}
            placeholder="Ex. BIENVENUE10"
            autoComplete="off"
            maxLength={40}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? `code-promo-erreur-${typeService}` : undefined}
            className="h-11 w-full rounded-xl border border-input bg-card pr-3 pl-9 font-mono text-[15px] uppercase outline-none placeholder:font-sans placeholder:normal-case focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
          />
        </div>
        <button
          type="button"
          onClick={appliquer}
          disabled={!saisie.trim() || verifier.isPending}
          className="h-11 shrink-0 cursor-pointer rounded-xl border border-primary px-4 text-sm font-bold text-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {verifier.isPending ? '…' : 'Appliquer'}
        </button>
      </div>
      {erreur && (
        <p id={`code-promo-erreur-${typeService}`} role="alert" className="mt-1 text-xs font-medium text-destructive">
          {erreur}
        </p>
      )}
    </div>
  );
}
