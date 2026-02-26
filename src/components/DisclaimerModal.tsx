import { useState, useEffect } from 'react';
import { db, getSetting, setSetting } from '@/lib/db';
import { buildSeedFiches } from '@/lib/seed-data';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function DisclaimerModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getSetting('disclaimerAccepted').then(val => {
      if (val !== 'true') setOpen(true);
    });
  }, []);

  const accept = async () => {
    await setSetting('disclaimerAccepted', 'true');
    // Seed demo fiches if DB is empty
    const count = await db.fiches.count();
    if (count === 0) {
      const fiches = buildSeedFiches();
      await db.fiches.bulkAdd(fiches);
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-md" onPointerDownOutside={e => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-xl">⚕️ MedContext</DialogTitle>
          <DialogDescription className="text-base leading-relaxed pt-2">
            MedContext est un outil d'aide-mémoire pour professionnels de santé.
            Il ne remplace en aucun cas le jugement clinique. Les informations
            affichées sont issues de fiches créées par l'utilisateur et n'ont pas
            été validées par l'application.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={accept} className="w-full">
            J'ai compris et j'accepte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
