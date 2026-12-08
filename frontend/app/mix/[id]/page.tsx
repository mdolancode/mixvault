import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { gql } from "@/lib/graphql";
import { MIX_QUERY } from "@/lib/queries";
import type { MixQueryData } from "@/lib/types";
import MixWorkspace from "./_components/MixWorkspace";

type MixPageProps = {
  params: Promise<{ id: string }>;
};

// `gql` uses `cache: "no-store"`, so Next.js won't dedupe the fetch itself.
// React.cache() memoizes per server request, letting generateMetadata and the
// page component share a single API call.
const getMix = cache((id: string) => gql<MixQueryData>(MIX_QUERY, { id }));

export async function generateMetadata({
  params,
}: MixPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const data = await getMix(id);
    return { title: data.mix?.title ?? "Mix not found" };
  } catch {
    // Let the page render and hit error.tsx instead of failing metadata.
    return { title: "Mix unavailable" };
  }
}

export default async function MixPage({ params }: MixPageProps) {
  const { id } = await params;

  const data = await getMix(id);

  if (!data.mix) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">
          404
        </p>
        <h1 className="text-2xl font-semibold">Mix not found</h1>
        <Link href="/" className="text-sm text-accent-soft hover:underline">
          Back to MixVault
        </Link>
      </main>
    );
  }

  return (
    <main>
      <MixWorkspace initialMix={data.mix} />
    </main>
  );
}
