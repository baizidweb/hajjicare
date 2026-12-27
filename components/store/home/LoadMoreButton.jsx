"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, LoaderCircle } from "lucide-react";
export default function LoadMoreButton({nextBatch}){
 const router=useRouter();
 const [isPending,startTransition]=useTransition();
 function handleLoadMore(){startTransition(()=>router.push("/?more="+nextBatch,{scroll:false}));}
 return <div className="mt-8 flex justify-center"><button type="button" onClick={handleLoadMore} disabled={isPending} className="inline-flex h-11 min-w-40 cursor-pointer items-center justify-center gap-2 rounded-md border border-primary px-6 text-small font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60">{isPending?<><LoaderCircle size={17} className="animate-spin"/>Loading...</>:<>Load more<ArrowDown size={17}/></>}</button></div>;
}