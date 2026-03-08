import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-extrabold text-primary">404</h1>
        <p className="text-xl text-muted-foreground">Oups ! Page introuvable</p>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <a href="/" className="inline-flex items-center gap-2 text-primary font-medium hover:underline">
          ← Retour à l'accueil
        </a>
      </div>
    </div>
  );
};

export default NotFound;
