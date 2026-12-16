import { CircleHelp, History, LogOut, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LigneCompte } from '@/components/compte/LigneCompte';
import { Button } from '@/components/ui/button';
import { desactiverPush } from '@/lib/push';
import { WHATSAPP_SUPPORT } from '@/lib/support';
import { useAuthStore } from '@/stores/auth-store';
import { useGuideStore } from '@/stores/guide-store';

/** Account tab: everything that is not ordering, gathered in one place. */
export function ComptePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const ouvrirGuide = useGuideStore((state) => state.ouvrir);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {user ? (
        <header>
          <h1 className="titre-page truncate">{user.nom}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground tabular-nums">{user.telephone}</p>
          {user.email && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
        </header>
      ) : (
        <section className="space-y-4">
          <div>
            <h1 className="titre-page">Votre compte</h1>
            <p className="mt-2 text-[15px] text-muted-foreground">
              Connectez-vous avec votre numéro pour retrouver vos adresses et suivre vos commandes à Natitingou.
              Pas de mot de passe à retenir : un code par SMS ou WhatsApp suffit.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild className="h-11 text-[15px] font-bold">
              <Link to="/connexion">Se connecter</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 text-[15px] font-bold">
              <Link to="/inscription">Créer un compte</Link>
            </Button>
          </div>
        </section>
      )}

      <ul className="carte divide-y divide-border px-4">
        {user && (
          <>
            <LigneCompte to="/commandes" icon={History} label="Mes commandes" detail="Suivi et historique complet" />
            <LigneCompte to="/adresses" icon={MapPin} label="Mes adresses" detail="Domicile, bureau, points de repère" />
          </>
        )}
        {user && (
          <LigneCompte onClick={ouvrirGuide} icon={Sparkles} label="Guide de démarrage" detail="Revoir la présentation de l'app" />
        )}
        <LigneCompte to="/aide" icon={CircleHelp} label="Aide & FAQ" detail="Questions fréquentes" />
        <LigneCompte href={WHATSAPP_SUPPORT} icon={MessageCircle} label="Écrire au support" detail="WhatsApp · 01 57 86 69 59" />
      </ul>

      {user && (
        <Button
          variant="outline"
          className="h-11 w-full border-0 bg-card font-bold text-destructive shadow-(--shadow-carte) hover:bg-destructive/5 hover:text-destructive"
          onClick={() => {
            if (token) void desactiverPush(token);
            logout();
            navigate('/');
          }}
        >
          <LogOut className="size-4" /> Se déconnecter
        </Button>
      )}
    </div>
  );
}
