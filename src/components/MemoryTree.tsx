import Image from "next/image"
import {useRef,useState,type PointerEvent} from "react"
import {Plus,RotateCcw,Heart,ArrowDown} from "lucide-react"
import type {Story} from "../data/site-content"
import {Heading,TreeLights,burst} from "./Effects"
import {useCue} from "./Sound"

const points=[[40,31],[60,42],[32,53],[51,62],[70,69],[23,78],[54,87]]
type Props={s:Story;active:string;found:number[];unlocked:boolean;onComplete:()=>void;onStar:()=>void;onOpen:(btn:HTMLButtonElement,index:number,photos:Story["memories"])=>void}
type Drag={photo:number;id:number;x:number;y:number;moving:boolean}

export function MemoryTree({s,active,found,unlocked,onComplete,onStar,onOpen}:Props){
 const photos=[...s.ornaments,...s.memories.slice(0,points.length)].slice(0,points.length)
 const tree=useRef<HTMLDivElement>(null),box=useRef<HTMLDivElement>(null)
 const drag=useRef<Drag|null>(null),ghost=useRef<HTMLDivElement>(null),ignoreClick=useRef(false)
 const [slots,arrange]=useState<number[]>(()=>photos.map(()=>-1))
 const [picked,pick]=useState(-1),[target,highlight]=useState(-1)
 const [floating,lift]=useState(-1)
 const cue=useCue()
 const count=slots.filter(n=>n!==-1).length
 const remaining=photos.length-count
 const selected=floating>=0?floating:picked

 function place(photo:number,slot:number){
  if(photo<0)return
  const before=slots.indexOf(photo)
  const next=[...slots]
  if(before>=0)next[before]=next[slot]??-1
  if(slot>=0)next[slot]=photo
  arrange(next);pick(-1)
  if(slot!==before){
    cue("star")
    const done=next.every(n=>n!==-1)
    if(done)onComplete()
    const el=slot<0?box.current:tree.current?.querySelectorAll(".branch")[slot]
    const r=el?.getBoundingClientRect()
    if(r)burst(r.x+r.width/2,r.y+r.height/2,done&&slot>=0&&before<0?54:13)
  }
 }
 function destination(x:number,y:number){
  const tray=box.current!.getBoundingClientRect()
  if(x>=tray.left&&x<=tray.right&&y>=tray.top&&y<=tray.bottom)return -1
  const r=tree.current!.getBoundingClientRect()
  let best=-2,distance=Infinity
  for(let i=0;i<slots.length;i++){
   const [left,top]=points[i]
   const d=Math.hypot(x-r.left-left*r.width/100,y-r.top-top*r.height/100)
   if(d<distance&&d<Math.max(40,r.width*.18)){distance=d;best=i}
  }
  // Dropping a boxed photo onto an occupied branch returns that ornament to the box.
  return best
 }
 function start(e:PointerEvent<HTMLButtonElement>,photo:number){
  if(!e.isPrimary||e.button!==0||drag.current)return
  ignoreClick.current=false
  drag.current={photo,id:e.pointerId,x:e.clientX,y:e.clientY,moving:false}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent<HTMLButtonElement>){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  if(!d.moving){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
   d.moving=true;lift(d.photo)
  }
  ghost.current!.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
  highlight(destination(e.clientX,e.clientY))
 }
 function end(e:PointerEvent<HTMLButtonElement>,cancel=false){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null
  if(d.moving){
   ignoreClick.current=true
   const slot=destination(e.clientX,e.clientY)
   if(!cancel&&slot!==-2)place(d.photo,slot)
   lift(-1);highlight(-1)
  }
 }
 function handlers(photo:number){
  return {onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>start(e,photo),onPointerMove:move,onPointerUp:(e:PointerEvent<HTMLButtonElement>)=>end(e),onPointerCancel:(e:PointerEvent<HTMLButtonElement>)=>end(e,true),onLostPointerCapture:(e:PointerEvent<HTMLButtonElement>)=>end(e,true)}
 }
 return <section tabIndex={-1} id="Tree" className={(floating>=0?"dragging ":"")+(picked>=0?"picking":"")} onKeyDown={e=>{if(e.key==="Escape")pick(-1)}}>
 <div className="treeHeading">
 <Heading n="02">Our Christmas tree</Heading>
 <p>{remaining?"Drag a photo onto a branch, or tap a photo and then a spot.":"Every memory has a place. Tap one to open it."}</p>
 <div className="treeStatus" aria-live="polite">
  <small className="discovered">{count} of {photos.length} hung{found.length>0&&" · "+found.length+" opened"}</small>
  <div className="treeProgress" aria-hidden><span style={{width:(count/photos.length)*100+"%"}}/></div>
 </div>
 </div>
 <div className="fir" ref={tree}>
 <Image src={s.tree} alt="A Christmas tree trimmed in velvet and gold" fill sizes="(max-width:580px) 100vw, (max-width:900px) 540px, 600px"/>
 <TreeLights/>
 <button className="treeStar" aria-label="A wish on the star" onClick={onStar}/>
 {slots.map((photo,i)=>{
 const p=photos[photo]
 return <button key={i} style={{left:points[i][0]+'%',top:points[i][1]+'%'}}
 {...(p?handlers(photo):{})}
 aria-label={p?p.caption+(found.includes(photo)?", opened":""):"Hang photo on branch "+(i+1)}
 className={"branch "+(p?"bauble":"socket")+(target===i?" over":"")+(found.includes(photo)?" seen":"")+(active==="orb"+photo?" chosen":"")+(p&&floating===photo?" lifted":"")}
 onClick={e=>{
 if(e.detail&&ignoreClick.current){ignoreClick.current=false;return}
 if(picked>=0)place(picked,i)
 else if(p)onOpen(e.currentTarget,photo,photos)
 else{box.current?.querySelector<HTMLButtonElement>('.miniPhoto')?.focus()}
 }}>
 {p?<Image key={photo} fill unoptimized draggable={false} sizes="130px" style={{objectPosition:p.position??"50% 25%"}} src={p.image} alt={p.alt}/>:<Plus size={19}/>}
 </button>
 })}
 </div>
 <div className="treeControls">
 <div className="keepsake" ref={box}>
 <div className="trayTitle"><span>{picked>=0?"Choose a branch":remaining?"Memory box":"Tree complete"}</span>
 {count>0&&<button type="button" className="resetTree" onClick={()=>{arrange(photos.map(()=>-1));pick(-1)}}><RotateCcw size={13}/>Start over</button>}</div>
 <div className="tray">
 {photos.map((p,i)=>slots.includes(i)?null:
 <button className={"miniPhoto"+(floating===i?" lifted":"")} key={i} {...handlers(i)} aria-label={"Pick up "+p.caption} aria-pressed={picked===i} onClick={e=>{
 if(e.detail&&ignoreClick.current){ignoreClick.current=false;return}
 pick(picked===i?-1:i);cue("photo")
 }}><Image src={p.image} fill unoptimized draggable={false} sizes="120px" style={{objectPosition:p.position??"50% 25%"}} alt={p.alt}/></button>)}
 {!remaining&&<span className="finished"><Heart size={17} fill="currentColor"/>All hung with love</span>}
 </div>
 </div>
 <div className="treePrompt" aria-live="polite">
  {unlocked?(
   <a href="#Memories" className="continueStory treeContinue">
    Continue our story <ArrowDown size={18}/>
   </a>
  ):(
   <small className="treeLockHint">Hang all {photos.length} memories to unlock the next chapter</small>
  )}
 </div>
 </div>
 <div className="carried" ref={ghost} aria-hidden>{floating>=0&&<Image fill unoptimized draggable={false} sizes="120px" style={{objectPosition:photos[selected].position??"50% 25%"}} src={photos[selected].image} alt=""/>}</div>
 </section>
}

