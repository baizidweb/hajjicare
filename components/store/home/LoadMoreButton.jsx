"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function LoadMoreButton({ nextBatch }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  function handleLoadMore() {
    startTransition(() =>
      router.push("/?more=" + nextBatch, { scroll: false }),
    );
  }
  return (
    <div className="mt-8 flex justify-center">
      <button
        type="button"
        onClick={handleLoadMore}
        disabled={isPending}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-white border border-border px-6 text-small font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? <>Loading...</> : <>Load more</>}
      </button>
    </div>
  );
}
