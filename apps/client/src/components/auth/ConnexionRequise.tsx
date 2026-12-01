import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/** Signed-out visitor about to order: an account is required (no guest checkout). */
export function ConnexionRequise() {
  const location = useLocation();
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Connectez-vous pour commander : vos adresses sont mémorisées et vous retrouvez toutes vos commandes.
      </p>
      {/* No flex-1 here: in a column flex container it would zero the
          buttons' height (flex-basis 0 overrides h-11). */}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild>
          {/* Back here after sign-in (LoginPage reads state.from). */}
          <Link to="/connexion" state={{ from: location }}>
            Se connecter
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/inscription">
            Créer un compte
          </Link>
        </Button>
      </div>
    </div>
  );
}
