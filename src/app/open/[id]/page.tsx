import { Suspense } from "react";
import type { Metadata } from "next";
import OpenCardView from "@/components/OpenCardView";
import { loadSharedCard } from "@/lib/card-store";

export const metadata: Metadata = {
  title: "A Letter Sealed For You — Vellum",
  description: "Break the seal and unfold your digital letter from Vellum.",
};

async function OpenShortCardLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const card = await loadSharedCard(id);
  return <OpenCardView initialCard={card} shortId={id} />;
}

export default function OpenShortCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-noir text-ivory">
          <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-ivory/70">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gold shadow-[0_0_12px_rgba(201,169,110,0.9)]" />
            Preparing your envelope...
          </div>
        </div>
      }
    >
      <OpenShortCardLoader params={params} />
    </Suspense>
  );
}
