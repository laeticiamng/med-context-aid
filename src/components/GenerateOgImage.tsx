import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ImageIcon, Download, Loader2 } from 'lucide-react';

export function GenerateOgImage() {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setImageUrl(null);
    try {
      const { data, error } = await supabase.functions.invoke('generate-og-image');
      
      if (error) {
        toast.error(`Erreur : ${error.message}`);
        return;
      }

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.image) {
        setImageUrl(data.image);
        toast.success('Image OG générée !');
      } else {
        toast.error('Aucune image retournée');
      }
    } catch (err) {
      toast.error('Erreur lors de la génération');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = 'og-image.png';
    a.click();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <ImageIcon className="h-4 w-4" /> Générer image OG (1200×630)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Génère une bannière professionnelle pour le partage social via l'IA.
        </p>
        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={generate}
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Génération en cours…</>
          ) : (
            <><ImageIcon className="h-4 w-4" /> Générer l'image OG</>
          )}
        </Button>

        {imageUrl && (
          <div className="space-y-2">
            <img
              src={imageUrl}
              alt="OG Image preview"
              className="w-full rounded-md border border-border"
            />
            <Button variant="outline" className="w-full gap-2" onClick={downloadImage}>
              <Download className="h-4 w-4" /> Télécharger le PNG
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
