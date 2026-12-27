import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import Carousel from "@/components/store/shared/Carousel";
const slideCopy=[
 {eyebrow:"Your journey, thoughtfully prepared",title:"Prepare for a meaningful journey.",description:"Discover practical essentials for every step of Hajj and Umrah."},
 {eyebrow:"Thoughtful everyday essentials",title:"Make room for what matters.",description:"Explore useful pieces for prayer, travel and everyday worship."},
 {eyebrow:"Selected with care",title:"A little more ease in every step.",description:"Find the essentials that make your journey feel more prepared."}
];
export default function HeroSection({products=[],offerCategory}){
 const slides=products.length?products.slice(0,3):[null,null,null];
 return <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
  <div className="min-w-0 overflow-hidden rounded-md bg-deep-green text-inverse lg:col-span-2">
   <Carousel ariaLabel="Featured banners" autoPlay showDots itemClassName="w-full" trackClassName="gap-0">
    {slides.map((product,index)=>{const copy=slideCopy[index];const Heading=index===0?"h1":"h2";return <div key={product?String(product._id):"hero-"+index} className="relative grid min-h-80 grid-cols-1 items-center overflow-hidden px-5 py-9 sm:min-h-96 sm:px-9 sm:py-12 md:grid-cols-5 md:px-11">
     <div className="relative z-10 md:col-span-3"><p className="text-small font-semibold text-accent">{copy.eyebrow}</p><Heading className="mt-3 max-w-xl text-page-title font-bold leading-tight text-inverse sm:text-display">{copy.title}</Heading><p className="mt-4 max-w-md text-body leading-7 text-inverse/75">{copy.description}</p><Link href="/shop" className="mt-7 inline-flex h-11 items-center gap-2 rounded-md bg-inverse px-5 text-small font-semibold text-deep-green transition-colors hover:bg-background-secondary">Explore the shop<ArrowRight size={16}/></Link></div>
     <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-3/5 md:block"><div className="absolute -right-16 -top-20 size-72 rotate-12 rounded-md border border-inverse/10"/><div className="absolute -right-8 -top-12 size-56 rotate-12 rounded-md border border-accent/30"/>{product?.images?.[0]?.url?<div className="absolute inset-y-6 right-6 w-3/5"><Image src={product.images[0].url} alt={product.images[0].alt||product.name} fill unoptimized priority={index===0} sizes="(max-width: 1023px) 0px, 35vw" className="object-contain"/></div>:<div className="absolute inset-y-0 right-0 flex w-3/5 items-center justify-center text-accent"><Sparkles size={100} strokeWidth={0.7}/></div>}</div>
    </div>})}
   </Carousel>
  </div>
  <Link href={offerCategory?"/collections/"+offerCategory.slug:"/shop"} className="group relative flex aspect-square min-h-64 flex-col justify-between overflow-hidden rounded-md bg-primary p-6 text-primary-foreground transition-colors hover:bg-primary-hover sm:p-8">
   <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-56 rotate-12 rounded-md border border-primary-foreground/15"/><div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-5 size-40 rotate-12 rounded-md border border-primary-foreground/15"/>
   <div className="relative"><span className="inline-flex items-center gap-2 text-small font-semibold text-primary-foreground/80"><Sparkles size={16}/>Offer zone</span><h2 className="mt-5 max-w-xs text-section-title font-semibold leading-tight text-primary-foreground sm:text-page-title">Special picks for your next journey.</h2><p className="mt-3 max-w-xs text-small leading-6 text-primary-foreground/75">Explore selected essentials and discover something useful today.</p></div>
   <span className="relative inline-flex items-center gap-2 text-small font-semibold text-primary-foreground">Explore offers<ArrowRight size={17} className="transition-transform group-hover:translate-x-1"/></span>
  </Link>
 </section>;
}