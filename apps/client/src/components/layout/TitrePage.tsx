import { useEffect } from 'react';
import { useMatches } from 'react-router-dom';
import { titreComplet, type HandleRoute } from '@/lib/titre-page';

/** Applies the current route's title and robots rule (see lib/titre-page.ts). */
export function TitrePage() {
  const matches = useMatches();
  const handle = [...matches].reverse().find((match) => match.handle)?.handle as HandleRoute | undefined;
  const titreDynamique = handle?.titreDynamique ?? false;
  const titre = handle?.titre;
  const noindex = handle?.noindex ?? false;

  useEffect(() => {
    if (!titreDynamique) {
      document.title = titreComplet(titre);
    }
  }, [titre, titreDynamique]);

  useEffect(() => {
    if (!noindex) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [noindex]);

  return null;
}
