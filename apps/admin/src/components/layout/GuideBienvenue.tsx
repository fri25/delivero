import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { etapesGuide, guideDejaVu, marquerGuideVu } from '@/lib/guide';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useGuideStore } from '@/stores/guide-store';

/**
 * Step-by-step walkthrough of the app, opened automatically the first time an
 * account signs in on this device, and on demand afterwards (useGuideStore).
 * Bottom sheet on a phone, centered card on larger screens.
 */
export function GuideBienvenue() {
  const user = useAuthStore((state) => state.user);
  const ouvert = useGuideStore((state) => state.ouvert);
  const ouvrir = useGuideStore((state) => state.ouvrir);
  const fermer = useGuideStore((state) => state.fermer);
  const [index, setIndex] = useState(0);
  const titreId = useId();
  const texteId = useId();
  const principalRef = useRef<HTMLButtonElement>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) fermer();
    else if (!guideDejaVu(userId)) ouvrir();
  }, [userId, ouvrir, fermer]);

  // Keyboard and screen-reader users land on the main action of each step.
  useEffect(() => {
    if (ouvert) principalRef.current?.focus();
  }, [ouvert, index]);

  if (!ouvert || !user) return null;

  const etapes = etapesGuide(user.nom.trim().split(/\s+/)[0] ?? '');
  const etape = etapes[Math.min(index, etapes.length - 1)];
  if (!etape) return null;
  const derniere = index >= etapes.length - 1;
  const Icone = etape.icone;

  const terminer = () => {
    marquerGuideVu(user.id);
    setIndex(0);
    fermer();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onKeyDown={(event) => {
        if (event.key === 'Escape') terminer();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        aria-describedby={texteId}
        className="w-full max-w-md rounded-t-3xl bg-card p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-card-foreground shadow-xl sm:rounded-3xl sm:pb-6"
      >
        <div className="flex min-h-8 items-center justify-between">
          <p className="text-xs font-bold text-muted-foreground tabular-nums">
            Étape {index + 1} sur {etapes.length}
          </p>
          {!derniere && (
            <button
              type="button"
              className="-mr-2 cursor-pointer rounded-lg px-2 py-1.5 text-sm font-bold text-muted-foreground hover:text-foreground"
              onClick={terminer}
            >
              Passer
            </button>
          )}
        </div>

        <div className="mt-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icone className="size-7" aria-hidden="true" />
        </div>
        <h2 id={titreId} className="mt-4 text-xl font-extrabold tracking-tight">
          {etape.titre}
        </h2>
        <p id={texteId} className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {etape.texte}
        </p>

        <div className="mt-6 flex justify-center gap-1.5" aria-hidden="true">
          {etapes.map((e, i) => (
            <span
              key={e.titre}
              className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-primary' : 'w-1.5 bg-border')}
            />
          ))}
        </div>

        <div className="mt-6 flex gap-2">
          {index > 0 && (
            <Button variant="outline" className="h-12 flex-1 text-[15px] font-bold" onClick={() => setIndex(index - 1)}>
              Précédent
            </Button>
          )}
          <Button
            ref={principalRef}
            className="h-12 flex-1 text-[15px] font-bold"
            onClick={() => (derniere ? terminer() : setIndex(index + 1))}
          >
            {derniere ? "C'est parti" : 'Suivant'}
          </Button>
        </div>
      </div>
    </div>
  );
}
