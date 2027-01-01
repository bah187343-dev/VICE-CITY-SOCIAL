"use client";

import { Clock3, Sparkles, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/vc-button";

type Props = {
  title: string;
  description: string;
};

export default function ComingSoonPage({ title, description }: Props) {
  const router = useRouter();

  return (
    <main style={{
      minHeight: "65vh",
      display: "grid",
      placeItems: "center",
      padding: "32px 20px",
    }}>
      <section style={{
        width: "100%",
        maxWidth: "620px",
        padding: "38px",
        border: "1px solid rgba(76, 151, 255, .2)",
        borderRadius: "22px",
        background: "linear-gradient(145deg, rgba(20, 52, 91, .8), rgba(7, 20, 38, .95))",
        boxShadow: "0 20px 70px rgba(0, 0, 0, .22)",
        textAlign: "center",
      }}>
        <div style={{
          width: "64px",
          height: "64px",
          margin: "0 auto 22px",
          display: "grid",
          placeItems: "center",
          borderRadius: "19px",
          color: "#64b5ff",
          background: "rgba(45, 133, 255, .13)",
        }}>
          <Sparkles size={30} />
        </div>

        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "7px",
          marginBottom: "15px",
          color: "#70baff",
          fontSize: "11px",
          fontWeight: 800,
          letterSpacing: "1.5px",
          textTransform: "uppercase",
        }}>
          <Clock3 size={14} />
          VICE CITY · BIENTÔT DISPONIBLE
        </div>

        <h1 style={{
          margin: "0 0 13px",
          color: "#f4f8ff",
          fontSize: "clamp(25px, 5vw, 34px)",
          fontWeight: 850,
        }}>
          {title}
        </h1>

        <p style={{
          maxWidth: "440px",
          margin: "0 auto",
          color: "#a9bdd5",
          fontSize: "14px",
          lineHeight: 1.8,
        }}>
          {description}
        </p>

        <Button
  type="button"
  variant="primary"
  size="md"
  leftIcon={<ArrowLeft size={16} />}
  onClick={() => router.push("/feed")}
>
  Retour au fil d&apos;actualité
</Button>
      </section>
    </main>
  );
}
