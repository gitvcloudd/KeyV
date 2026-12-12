import {useRef, useLayoutEffect, RefObject} from 'react';

// Both endpoints use viewport coordinates. Only copies move, leaving focus and hit testing intact.
export function useBookFlight(rail:RefObject<HTMLDivElement>, id:string|undefined,
  choose:(next:string|null)=>void, paused:boolean) {
  const pending = useRef(false);
  const cleanup = useRef(new Set<()=>void>());
  function stop(){
    pending.current=false;
    for(const clear of cleanup.current) clear();
  }
  function move(out:boolean){
    const host=rail.current?.closest('.home-trial');
    const slot=host?.querySelector<HTMLElement>('.tray-spine-btn.is-selected');
    const cover=host?.querySelector<HTMLElement>('.lectern-resting-cuboid');
    if(!slot||!cover||!cover.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const a=slot.getBoundingClientRect(), b=cover.parentElement!.getBoundingClientRect();
    if(a.bottom<0||b.bottom<0||a.top>innerHeight)return;
    const ghost=cover.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('data-book-id');
    ghost.className='flight-copy';
    ghost.inert=true;
    ghost.setAttribute('aria-hidden','true');
    Object.assign(ghost.style,{position:'fixed',left:b.x+'px',top:b.y+'px',width:b.width+'px',
      height:b.height+'px',transformStyle:'preserve-3d',pointerEvents:'none',zIndex:out?'45':'46'});
    const dx=a.x+a.width/2-b.x-b.width/2,dy=a.y+a.height/2-b.y-b.height/2;
    const soft=slot.querySelector('.binding-paperback');
    const side=out?-1:1;
    const pose=(x:number,y:number,angle:number,tilt:number,scale:number,depth=0)=>
      'translate3d('+x+'px,'+y+'px,0) perspective(1400px) translateZ('+depth+'px) rotateX('+
      (12*(1-angle/90))+'deg) rotateY('+angle+'deg) rotateZ('+tilt+'deg) scale('+scale+')';
    const start=a.height/b.height;
    const frames=[
      {offset:0,transform:pose(dx,dy,90,0,start)},
      {offset:.19,transform:pose(dx,dy-26,87,-3*side,start)},
      {offset:.56,transform:pose(dx*.48+side*b.width*.36,dy*.36-32,40,side*(soft?10:6),.92,48)},
      {offset:.88,transform:pose(0,-6,11,-1,1,20)},
      {offset:1,transform:'perspective(1400px) translateZ(16px) rotateX(12deg) rotateY(14deg) rotateZ(-2deg)'}
    ];
    document.body.append(ghost);
    if(!out)cover.style.visibility='hidden';
    const anim=ghost.animate(frames,{duration:out?450:580,direction:out?'reverse':'normal',
      easing:'cubic-bezier(.36,.05,.22,1)',fill:'both'});
    const hide=out?slot.animate([{opacity:0},{opacity:0,offset:.88},{opacity:1}],450):null;
    const clear=()=>{
      cleanup.current.delete(clear);
      anim.cancel();hide?.cancel();ghost.remove();
      cover.style.removeProperty('visibility');
    };
    cleanup.current.add(clear);
    anim.onfinish=clear;
  }
  useLayoutEffect(()=>{
    if(paused)stop();
    else if(pending.current){pending.current=false;move(false);}
  },[id,paused]);
  useLayoutEffect(()=>{
    window.addEventListener('resize',stop);
    window.addEventListener('scroll',stop,{passive:true});
    return ()=>{stop();window.removeEventListener('resize',stop);window.removeEventListener('scroll',stop)};
  },[]);
  return (next:string|null)=>{
    stop();
    if(id)move(true);
    pending.current=!!next;
    choose(next);
  };
}
