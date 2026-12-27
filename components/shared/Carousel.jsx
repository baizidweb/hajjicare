"use client";
import { Children, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function Carousel({children,ariaLabel="Carousel",itemClassName="w-full shrink-0",trackClassName="",autoPlay=false,interval=5500,showDots=false}){
 const trackRef=useRef(null);
 const items=Children.toArray(children);
 const [activeIndex,setActiveIndex]=useState(0);
 function goTo(index){
  const safeIndex=Math.max(0,Math.min(index,items.length-1));
  const item=trackRef.current?.children[safeIndex];
  if(!item)return;
  trackRef.current.scrollTo({left:item.offsetLeft,behavior:"smooth"});
  setActiveIndex(safeIndex);
 }
 function handleScroll(){
  const track=trackRef.current;
  if(!track)return;
  let nearest=0,distance=Number.POSITIVE_INFINITY;
  Array.from(track.children).forEach((item,index)=>{
   const next=Math.abs(item.offsetLeft-track.scrollLeft);
   if(next<distance){distance=next;nearest=index;}
  });
  setActiveIndex(nearest);
 }
 useEffect(()=>{
  if(!autoPlay||items.length<2)return undefined;
  const timer=window.setInterval(()=>{
   const nextIndex=(activeIndex+1)%items.length;
   const item=trackRef.current?.children[nextIndex];
   if(!item)return;
   trackRef.current.scrollTo({left:item.offsetLeft,behavior:"smooth"});
   setActiveIndex(nextIndex);
  },interval);
  return ()=>window.clearInterval(timer);
 },[activeIndex,autoPlay,interval,items.length]);
 if(!items.length)return null;
 return <div className="relative min-w-0">
  <div ref={trackRef} onScroll={handleScroll} aria-label={ariaLabel} className={"flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none "+trackClassName}>
   {items.map((item,index)=><div key={index} className={"min-w-0 snap-start "+itemClassName}>{item}</div>)}
  </div>
  {items.length>1?<div className="mt-4 flex items-center justify-end gap-2">
   {showDots?<div className="mr-auto flex items-center gap-2">{items.map((item,index)=><button key={index} type="button" onClick={()=>goTo(index)} aria-label={"Go to slide "+(index+1)} aria-current={activeIndex===index?"true":undefined} className={"h-2 rounded-full transition-all "+(activeIndex===index?"w-6 bg-primary":"w-2 bg-border hover:bg-muted")}/>)}</div>:null}
   <button type="button" onClick={()=>goTo(activeIndex-1)} disabled={activeIndex===0} aria-label="Previous items" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={17}/></button>
   <button type="button" onClick={()=>goTo(activeIndex+1)} disabled={activeIndex>=items.length-1} aria-label="Next items" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"><ArrowRight size={17}/></button>
  </div>:null}
 </div>;
}