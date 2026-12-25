"use client";

import { useEffect, useRef, useState } from "react";
import { Move3D, ArrowLeft, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { geometry, type Sculpture } from "./geometry";
import { createRenderer } from "./render";

const portrait="(max-width: 1100px) and (orientation: portrait), (max-width: 650px)";
const work: Sculpture[] = ["book","paths","wave","road","ticket"];
const roles: Sculpture[] = ["stack","browser","gear","chat","market","helix"];
const camera: Record<Sculpture, number[]> = {
  knot: [.07,-.05,-.52,1.74], book: [-.32,.52,.07,1.55],
  paths: [-.12,.2,0,1.63], wave: [.3,.46,-.11,1.64],
  road: [.02,.23,-.15,1.49], ticket: [-.35,.19,.32,1.72],
  stack: [-.72,.34,0,1.34], browser: [.41,.21,-.09,1.72],
  gear: [-.48,.23,.08,1.94], chat: [.32,-.17,.15,1.77],
  market: [-.3,.14,.09,1.57], helix: [.15,-.07,.7,1.76],
  mark: [.22,.13,.12,1.59], cube: [-.62,.51,-.15,1.81],
  plane: [.14,.15,.25,1.68]
};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>v*v*(3-2*v);
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const number=(n:number)=>String(n).padStart(2,"0");

type Stop = { at:number; arrival:number; shape:Sculpture; x:number; y:number; size:number };
function layout() {
  const h=innerHeight, mobile=matchMedia(portrait).matches;
  const element=(selector:string)=>document.querySelector<HTMLElement>(selector)!;
  const top=(node:HTMLElement)=>node.getBoundingClientRect().top+scrollY;
  const dock=element(".flight").offsetHeight;
  const maxScroll=Math.max(1,document.documentElement.scrollHeight-h);
  const bar=element("header").offsetHeight;
  const line=mobile?(dock+bar+h)*.5:h*.51;
  const stops:Stop[]=[];
  function stop(chapter:string, shape:Sculpture,at:number,arrival=at) {
    const rect=element("."+chapter+"-stage .sculpture").getBoundingClientRect();
    const y=mobile?bar-5+dock*.5:h*(h<600?.54:chapter==="contact"?.52:.49);
    const size=mobile?Math.min(dock*(chapter==="home"?1.03:.87),innerWidth*(chapter==="home"?.96:.72)):Math.min(rect.width,h<600?h*.76:rect.width);
    stops.push({at:Math.min(maxScroll,at),arrival:Math.min(maxScroll,at,arrival),shape,x:rect.left+rect.width*.5,y,size});
  }
  stop("home","knot",0);
  function steps(id:string,shapes:Sculpture[]) {
    const articles=document.querySelectorAll<HTMLElement>("#"+id+" [data-step]");
    // A chapter link lands on its heading, before the first article reaches
    // the reading line. Hold the first form through that whole interval.
    const landing=top(element("#"+id))-(mobile?dock+bar:bar);
    articles.forEach((article,i)=>{
      const mid=top(article)+article.offsetHeight*.5-line;
      stop(id,shapes[i],mid,i===0?landing:mid);
    });
  }
  steps("work",work);
  steps("experience",roles);
  const about=element("#about"), skills=element(".skills-title");
  stop("about","mark",top(about)-(mobile?dock+bar:60));
  stop("about","cube",top(skills)-line+.09*h);
  stop("contact","plane",maxScroll);
  return {stops,maxScroll,mobile};
}

const chapters=["home","work","experience","about","contact"];
const anchors=["home",...work.map((_,i)=>"work-"+i),...roles.map((_,i)=>"experience-"+i),"about","skills","contact"];

function TouchSteps({step}:{step:number}) {
  const total=work.length+roles.length;
  if(step<1||step>total)return null;
  const isWork=step<=work.length;
  const index=isWork?step:step-work.length;
  return <div className="touch-steps">
    <a href={"#"+anchors[step-1]} aria-label="Previous entry"><ArrowLeft size={18}/></a>
    <span>{isWork?"Project":"Role"} &nbsp; {number(index)} / {number(isWork?work.length:roles.length)}</span>
    <a href={"#"+anchors[step+1]} aria-label="Next entry"><ArrowRight size={18}/></a>
  </div>;
}

export function ParticleField() {
  const [step,setStep]=useState(0);
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let track=layout();
    const small=innerWidth<600;
    const size=small?480:760;
    const count=small?51200:108800;
    canvas.width=canvas.height=size;
    const pixels=ctx.createImageData(size,size);
    const output=new Uint32Array(pixels.data.buffer);
    const render=createRenderer(size,count);
    const cache=new Map<Sculpture,Float32Array>();
    function model(kind:Sculpture) {
      if(!cache.has(kind))cache.set(kind,geometry(kind,count));
      return cache.get(kind)!;
    }
    // Prepare the other destinations between frames. Never discard a surface on scroll.
    const queue=track.stops.map(s=>s.shape);
    let spare=0;
    function warm() {
      const next=queue.shift();
      if(next) {model(next);spare=window.setTimeout(warm,85)}
    }
    const articles=Array.from(document.querySelectorAll<HTMLElement>("[data-step]"));
    let previous=-1;
    function select(step:number) {
      if(previous===step)return;
      previous=step;
      setStep(step);
      const active=track.stops[step].shape;
      const project=Math.min(work.length-1,Math.max(0,step-1));
      const job=Math.min(roles.length-1,Math.max(0,step-work.length-1));
      articles.forEach((node,i)=>node.classList.toggle("current",i===step-1));
      window.dispatchEvent(new CustomEvent("portfolio-step",{detail:{work:project,experience:job}}));
      canvas.dataset.form=active;
    }

    let frame=0,prev=0,time=0,position=scrollY;
    let x=0,y=0,drag=0,angle=0,tilt=0,grab:number|undefined;
    let dirty=false;
    function schedule() {
      if(!frame)frame=requestAnimationFrame(draw);
    }
    function draw(now:number) {
      frame=0;
      if(!ctx)return;
      if(dirty){track=layout();dirty=false}
      const {stops,mobile,maxScroll}=track;
      const dt=Math.min(.07,(now-prev)/1000);
      prev=now;
      const still=media.matches;
      if(!still)time+=dt;
      const target=clamp(scrollY/maxScroll)*maxScroll;
      position=lerp(position,target,still?1:1-Math.exp(-dt*15));
      if(Math.abs(target-position)<.05)position=target;
      let i=0;
      while(i<stops.length-2 && position>=stops[i+1].at)i++;
      const a=stops[i], b=stops[i+1];
      const progress=clamp((position-a.at)/Math.max(1,b.arrival-a.at));
      const edge=i===0?.1:.14;
      const mix=still?Math.round(progress):ease(clamp((progress-edge)/(1-edge*2)));
      select(i+Math.round(mix));
      const sweep=4*mix*(1-mix);
      const crossing=Math.abs(a.x-b.x)>innerWidth*.2;
      const arc=crossing?1:.5+.5*Math.sin(i*2.12);
      const diameter=lerp(a.size,b.size,mix)*(1+sweep*(mobile?.04:crossing?.18:.065));
      const left=lerp(a.x,b.x,mix)-diameter*.5;
      const lift=crossing?Math.min(.12*innerHeight,Math.max(0,a.y-diameter*.39-60)):0;
      const center=lerp(a.y,b.y,mix)-lift*sweep;
      canvas.style.transform=`translate3d(${left}px,${center-diameter*.5}px,0) scale(${diameter/size})`;
      const [yaw,pitch,roll,zoom]=camera[a.shape].map((v,j)=>lerp(v,camera[b.shape][j],mix));
      const rate=still?1:1-Math.exp(-dt*10);
      angle=lerp(angle,drag+x,rate);
      tilt=lerp(tilt,y,rate);
      const rot=lerp(a.shape==="knot"?.29:.11,.11,mix);
      const spin=lerp(a.shape==="gear"?1:0,b.shape==="gear"?1:0,mix);
      const phase=still?0:time;
      render(output,model(a.shape),model(b.shape),mix,
        yaw+angle+rot*Math.sin(phase*.39)+sweep*(arc-.5)*.65,
        pitch+tilt+rot*.5*Math.sin(phase*.56)+sweep*.18,
        roll+rot*Math.sin(phase*.26)+sweep*(i%2?.33:-.33)+spin*.32*Math.sin(phase*.75),
        phase,zoom,arc);
      ctx.putImageData(pixels,0,0);
      if(!still)schedule();
    }

    function down(e:PointerEvent) {
      if(e.button!==0)return;
      grab=e.clientX;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    function move(e:PointerEvent) {
      if(grab!==undefined) {
        drag+=(e.clientX-grab)*.009;
        grab=e.clientX;
        schedule();
      }else if(!media.matches&&e.pointerType==="mouse"){
        x=(e.clientX/innerWidth-.5)*.32;
        y=(e.clientY/innerHeight-.5)*.32;
      }
    }
    function up(){grab=undefined}
    function reset(){drag=0;schedule()}
    function resize(){dirty=true;schedule()}
    const targets=[canvas,...document.querySelectorAll<HTMLElement>(".sculpture")];
    for(const node of targets) {
      node.addEventListener("pointerdown",down);
      node.addEventListener("lostpointercapture",up);
      node.addEventListener("dblclick",reset);
    }
    const observer=new ResizeObserver(resize);
    observer.observe(document.querySelector("main")!);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",resize);
    window.addEventListener("pointermove",move);
    media.addEventListener("change",resize);
    schedule();
    spare=window.setTimeout(warm,140);
    return ()=>{
      cancelAnimationFrame(frame);
      clearTimeout(spare);
      observer.disconnect();
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",move);
      media.removeEventListener("change",resize);
      for(const node of targets) {
        node.removeEventListener("pointerdown",down);
        node.removeEventListener("lostpointercapture",up);
        node.removeEventListener("dblclick",reset);
      }
    };
  },[]);
  return <div className="flight"><canvas ref={ref} aria-hidden="true"/><TouchSteps step={step}/></div>;
}

export function Navigation() {
  const [active,setActive]=useState("home");
  const menu=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const sections=Array.from(document.querySelectorAll<HTMLElement>("main>section[id], footer>[id]"));
    const scroll=()=>{
      const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*(matchMedia(portrait).matches?.62:.42)).pop();
      setActive(current?.id||"home");
      document.documentElement.style.setProperty("--read",String(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    };
    scroll();
    window.addEventListener("scroll",scroll,{passive:true});
    return ()=>window.removeEventListener("scroll",scroll);
  },[]);
  return <><nav aria-label="Portfolio">{["work","experience","about"].map(id=>
    <a key={id} aria-current={active===id?"location":undefined} href={"#"+id}>{id}</a>)}</nav>
    <button className="menu-button" aria-haspopup="dialog" aria-label="Open navigation"
      onClick={()=>menu.current?.showModal()}><Menu size={22}/></button>
    <dialog ref={menu} aria-label="Portfolio navigation"
      onClick={event=>{if(event.target===event.currentTarget)menu.current?.close()}}>
      <div className="menu-sheet">
        <div><span>Navigate</span><button aria-label="Close navigation" onClick={()=>menu.current?.close()}><X size={21}/></button></div>
        {chapters.map((id,i)=><a key={id} href={"#"+id}
          onClick={()=>menu.current?.close()} aria-current={active===id?"location":undefined}>
          <small>{number(i+1)}</small>{id}<ArrowUpRight size={20}/>
        </a>)}
      </div>
    </dialog>
  </>;
}

export function Scene({chapter,labels=[]}:{chapter:string;labels?:string[]}) {
  const [index,setIndex]=useState(0);
  useEffect(()=>{
    if(!labels.length)return;
    const update=(event:Event)=>setIndex((event as CustomEvent).detail[chapter]);
    window.addEventListener("portfolio-step",update);
    return ()=>window.removeEventListener("portfolio-step",update);
  },[chapter,labels.length]);
  return <div className={"stage "+chapter+"-stage"}>
    <div className="sculpture"/>
    {chapter==="home" && <span className="hint"><Move3D size={17}/> Drag to rotate</span>}
    {labels.length>0 && <div className="legend">
      <span key={index}>{number(index+1)} &nbsp; / &nbsp; {labels[index]}</span>
      <div>{labels.map((label,i)=>
        <a key={label} href={"#"+chapter+"-"+i} aria-label={"Go to "+label} aria-current={i===index?"step":undefined}/>)}</div>
    </div>}
  </div>;
}
