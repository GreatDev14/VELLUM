import { Suspense } from "react";
import type { Metadata } from "next";
import CardStudio from "@/components/CardStudio";

export const metadata: Metadata = {
  title: "Vellum Studio — Design & Seal Your Letter",
  description:
    "Customize bespoke digital letters and greeting cards for Christmas, Birthdays, New Year, Anniversaries, and moments worth keeping.",
};

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-noir text-ivory">
          <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-ivory/70">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gold shadow-[0_0_12px_rgba(201,169,110,0.9)]" />
            Opening Vellum Studio...
          </div>
        </div>
      }
    >
      <CardStudio />
    </Suspense>
  );
}
