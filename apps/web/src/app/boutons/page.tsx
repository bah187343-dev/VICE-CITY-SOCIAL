"use client";

import { useState } from "react";
import { ArrowRight, Bell, Check, Heart, Plus, Send, Trash2, UserPlus } from "lucide-react";
import {
  AsyncButton, Button, FloatingActionButton, IconButton, PremiumButton,
} from "@/components/vc-button";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1500));

export default function ButtonsPage() {
  const [message, setMessage] = useState("Essayez un bouton.");
  const [loading, setLoading] = useState(false);

  async function follow() {
    await wait();
    setMessage("Abonnement confirmé");
  }

  return (
    <main style={{ minHeight: "100dvh", background: "#071426", color: "#e8f4ff", padding: "24px 16px 120px" }}>
      <section style={{ maxWidth: 720, margin: "0 auto", background: "#102440", borderRadius: 20, padding: 20, display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <h1 style={{ width: "100%", margin: 0 }}>Boutons VICE CITY</h1>
        <p role="status" style={{ width: "100%" }}>{message}</p>

        <Button rightIcon={<ArrowRight />} onClick={() => setMessage("Publié")}>Publier</Button>
        <Button variant="secondary" leftIcon={<UserPlus />}>Inviter un ami</Button>
        <Button variant="outline" leftIcon={<Send />}>Envoyer un message</Button>
        <Button variant="ghost">Annuler</Button>
        <Button variant="danger" leftIcon={<Trash2 />}>Supprimer</Button>
        <Button variant="success" leftIcon={<Check />}>Confirmer</Button>

        <IconButton icon={<Heart />} label="J’aime" />
        <IconButton icon={<Bell />} label="Notifications" variant="ghost" size="sm" />
        <Button aria-label="Ajouter" leftIcon={<Plus />} />
        <PremiumButton onClick={() => setMessage("Offre Premium")} />

        <Button
          loading={loading}
          loadingText="Envoi…"
          onClick={async () => { setLoading(true); await wait(); setLoading(false); }}
        >
          Envoyer
        </Button>
        <AsyncButton variant="secondary" onAction={follow}>Suivre</AsyncButton>

        <Button size="sm" disabled>Indisponible</Button>
        <Button size="lg" variant="outline" fullWidth>Bouton pleine largeur</Button>
      </section>

      <FloatingActionButton icon={<Plus />} label="Créer" extended onClick={() => setMessage("Nouvelle publication")} />
    </main>
  );
}
