import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <h1 className="text-6xl font-extrabold text-primary">404</h1>
          <p className="text-xl text-muted-foreground">Oups ! Page introuvable</p>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            La page que vous cherchez n'existe pas ou a été déplacée.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Button asChild variant="default" className="gap-2">
              <Link to="/"><Home className="h-4 w-4" /> Accueil</Link>
            </Button>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/sdd"><ArrowLeft className="h-4 w-4" /> Toutes les situationstuations</Link>
            </Button>
          </div>
        </div>
      </div>
      <footer className="border-t border-border py-6 px-4">
        <div className="flex items-center justify-center gap-4 flex-wrap text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
          <Link to="/sdd" className="hover:text-foreground transition-colosituations>356 SDD</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
        </div>
      </footer>
    </div>
  );
};

export default NotFound;
