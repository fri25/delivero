import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { etapesGuide, guideDejaVu, marquerGuideVu } from '@/lib/guide';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useGuideStore } from '@/stores/guide-store';

/** Room around the highlighted element. */
const MARGE = 8;
/** Height of the arrow between the element and the bubble. */
const FLECHE = 56;
const BORD = 16;

interface Mesure {
  rect: DOMRect;
  largeur: number;
  hauteur: number;
}

/** First visible element marked `data-guide="cle"` (mobile and desktop navs both carry it). */
function trouverCible(cle: string): HTMLElement | null {
  for (const element of document.querySelectorAll<HTMLElement>(`[data-guide="${cle}"]`)) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return element;
  }
  return null;
}

/**
 * Follows the element a step points at: brings it into view, then keeps its
 * position up to date (scroll, resize, lazy page still rendering). Null while
 * it is not on screen: the step then shows as a centered card.
 */
function useCible(cle: string | undefined, pathname: string): Mesure | null {
  // Tagged with what it measured: a stale measure (previous step or screen)
  // is ignored instead of being reset synchronously.
  const cleCourante = cle ? `${cle}|${pathname}` : null;
  const [etat, setEtat] = useState<{ cle: string; mesure: Mesure } | null>(null);

  useLayoutEffect(() => {
    if (!cle || !cleCourante) return;

    let element: HTMLElement | null = null;
    let image = 0;
    const mesurer = () => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(() => {
        if (!element?.isConnected) element = trouverCible(cle);
        if (!element) return setEtat(null);
        setEtat({
          cle: cleCourante,
          mesure: { rect: element.getBoundingClientRect(), largeur: window.innerWidth, hauteur: window.innerHeight },
        });
      });
    };

    // The page may still be loading (lazy route): look again for a while.
    let essais = 0;
    const recherche = window.setInterval(() => {
      element = trouverCible(cle);
      essais += 1;
      if (element || essais > 30) window.clearInterval(recherche);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < 80 || rect.bottom > window.innerHeight - 80) {
        element.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      mesurer();
    }, 100);

    window.addEventListener('resize', mesurer);
    window.addEventListener('scroll', mesurer, true);
    return () => {
      window.clearInterval(recherche);
      cancelAnimationFrame(image);
      window.removeEventListener('resize', mesurer);
      window.removeEventListener('scroll', mesurer, true);
    };
  }, [cle, cleCourante]);

  return etat && etat.cle === cleCourante ? etat.mesure : null;
}

/**
 * Guided tour of the app, opened automatically the first time an account signs
 * in on this device, and on demand afterwards (useGuideStore). Each step darkens
 * the screen except the element to tap, with a bouncing arrow pointing at it
 * and the explanation next to it; a step without such an element (or whose
 * element is not shown) is a centered card.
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
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) fermer();
    else if (!guideDejaVu(userId)) ouvrir();
  }, [userId, ouvrir, fermer]);

  const etapes = user ? etapesGuide(user.nom.trim().split(/\s+/)[0] ?? '') : [];
  const etape = ouvert ? etapes[Math.min(index, etapes.length - 1)] : undefined;

  // A step may live on another screen: go there first.
  const page = etape?.page;
  useEffect(() => {
    if (page && page !== pathname) navigate(page);
  }, [page, pathname, navigate]);

  const mesure = useCible(etape?.cible, pathname);

  // Keyboard and screen-reader users land on the main action of each step.
  useEffect(() => {
    if (ouvert) principalRef.current?.focus();
  }, [ouvert, index]);

  if (!etape || !user) return null;

  const derniere = index >= etapes.length - 1;
  const Icone = etape.icone;

  const terminer = () => {
    marquerGuideVu(user.id);
    setIndex(0);
    fermer();
  };

  const contenu = (
    <>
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

      <div className={cn('flex gap-3', mesure ? 'mt-2 items-center' : 'mt-4 flex-col')}>
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary',
            mesure ? 'size-10' : 'size-14',
          )}
        >
          <Icone className={mesure ? 'size-5' : 'size-7'} aria-hidden="true" />
        </div>
        <h2 id={titreId} className={cn('font-extrabold tracking-tight', mesure ? 'text-lg leading-tight' : 'text-xl')}>
          {etape.titre}
        </h2>
      </div>
      <p id={texteId} className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        {etape.texte}
      </p>

      <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
        {etapes.map((e, i) => (
          <span
            key={e.titre}
            className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-primary' : 'w-1.5 bg-border')}
          />
        ))}
      </div>

      <div className="mt-4 flex gap-2">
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
    </>
  );

  const proprietesDialogue = {
    role: 'dialog',
    'aria-modal': true,
    'aria-labelledby': titreId,
    'aria-describedby': texteId,
  } as const;

  if (!mesure) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
        onKeyDown={(event) => {
          if (event.key === 'Escape') terminer();
        }}
      >
        <div
          {...proprietesDialogue}
          className="w-full max-w-md rounded-t-3xl bg-card p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-card-foreground shadow-xl sm:rounded-3xl sm:pb-6"
        >
          {contenu}
        </div>
      </div>
    );
  }

  // Spotlight on the element, arrow and bubble on the side with more room.
  const { rect, largeur, hauteur } = mesure;
  const enDessous = hauteur - rect.bottom >= rect.top;
  const centreX = Math.min(Math.max(rect.left + rect.width / 2, BORD + 24), largeur - BORD - 24);
  const largeurBulle = Math.min(368, largeur - 2 * BORD);
  const gaucheBulle = Math.min(Math.max(centreX - largeurBulle / 2, BORD), largeur - largeurBulle - BORD);

  const trou: CSSProperties = {
    top: rect.top - MARGE,
    left: rect.left - MARGE,
    width: rect.width + 2 * MARGE,
    height: rect.height + 2 * MARGE,
  };
  const fleche: CSSProperties = enDessous
    ? { top: rect.bottom + MARGE + 4, left: centreX - 24 }
    : { bottom: hauteur - rect.top + MARGE + 4, left: centreX - 24 };
  const bulle: CSSProperties = enDessous
    ? { top: rect.bottom + MARGE + FLECHE, left: gaucheBulle, width: largeurBulle }
    : { bottom: hauteur - rect.top + MARGE + FLECHE, left: gaucheBulle, width: largeurBulle };
  const Fleche = enDessous ? ArrowUp : ArrowDown;

  return (
    <div
      className="fixed inset-0 z-50"
      onKeyDown={(event) => {
        if (event.key === 'Escape') terminer();
      }}
    >
      {/* Catches taps: the tour shows where to tap, the person taps after it. */}
      <div className="absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none fixed rounded-2xl shadow-[0_0_0_9999px_rgb(0_0_0/0.62)] transition-all duration-300"
        style={trou}
        aria-hidden="true"
      >
        <span className="absolute inset-0 rounded-2xl ring-4 ring-white motion-safe:animate-pulse" />
      </div>
      <div className="pointer-events-none fixed flex w-12 justify-center motion-safe:animate-bounce" style={fleche} aria-hidden="true">
        <Fleche className="size-12 text-white drop-shadow-[0_2px_6px_rgb(0_0_0/0.5)]" strokeWidth={3} />
      </div>
      <div
        {...proprietesDialogue}
        className="fixed max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl bg-card p-5 text-card-foreground shadow-2xl"
        style={bulle}
      >
        {contenu}
      </div>
    </div>
  );
}
