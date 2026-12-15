import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function CategoryCard({ category }) {
  return (
    <Link href={`/collections/${category.slug}`} className="group relative block aspect-[1/1.08] overflow-hidden rounded-lg bg-[#e8e5dc]">
      {category.image ? <Image src={category.image} alt={category.name} fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
        <div><h3 className="text-sm font-semibold sm:text-base">{category.name}</h3><p className="mt-1 line-clamp-2 text-xs text-white/75">Explore essentials</p></div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/50 transition-colors group-hover:bg-white group-hover:text-neutral-900"><ArrowUpRight size={16} /></span>
      </div>
    </Link>
  );
}
