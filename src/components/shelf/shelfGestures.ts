import { shelfWheelEnabled, shelfWheelEvent } from './wheelPreference';
import { clamp, placeVolumes, radius, Volume, wrap } from './shelfProjection';

type Drag = {id:number; x:number; y:number; start:number; time:number; last:number; speed:number; moved:boolean};

export function attachShelf(stage:HTMLElement, items:Volume[], selected:number, deep:boolean,
  choose:(i:number)=>void, info:(i:number)=>void) {
  const n = items.length;
  const circular = n >= 9;
  const nodes = Array.from(stage.children, el=>({
    root:el as HTMLElement,
    pose:el.querySelector<HTMLElement>('.kv-pose')!,
    hit:el.querySelector<HTMLButtonElement>('.kv-hit')!,
    contact:el.querySelector<HTMLElement>('.kv-contact')!
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width=0, height=0, frame=0, lastFrame=0, hover=-1, lean=0, aim=0;
  let depth=Number(deep), skim=0, pos=selected, target=selected, active=true;
  let drag:Drag|undefined, blockUntil=0, transferFocus=false;
  let wheelTime=0, wheelDelta=0, lastStep=0, wheelTravel=0, direction=0;
  const limit = (x:number) => circular ? x : clamp(x,0,n-1);
  const same = (x:number)=>wrap(Math.round(x),n);
  const near = (i:number)=>circular ? i + Math.round((pos-i)/n)*n : i;
  function dirty() {
    if (!frame && active && !document.hidden) {
      stage.toggleAttribute('data-moving',true);
      frame=requestAnimationFrame(tick);
    }
  }

  // Hovering within the same book only rotates the parent layer. Projection
  // depends on the selected position, lift, size and depth, not pointer X.
  let left = 0, lastProjection = '';
  function paint() {
    if (!width || !height) return;
    stage.parentElement!.style.rotate = (lean * .84)+'deg';
    const projection = [pos, height, width, depth, skim, hover, reduced.matches, ...items.map(i=>i.hover)].join('|');
    if (projection === lastProjection) return;
    lastProjection = projection;
    const poses=placeVolumes(items,pos,height,width,depth,0,skim,reduced.matches);
    for (const p of poses) {
      const {root,pose,hit,contact} = nodes[p.index];
      const fade = n === 10 ? clamp(5 - Math.abs(p.order-pos),0,1) : 1;
      const visible=fade>0 && p.x+p.span>0 && p.x<width;
      if (root.hidden===visible) root.hidden=!visible;
      if (!visible) continue;
      if (n === 10) {
        root.style.opacity=String(fade);
        hit.disabled=fade<.5;
      }
      const scale=p.size/height;
      const x=p.x+p.origin;
      pose.style.transform='translate3d('+x+'px,'+-p.y+'px,0) scale('+scale+') perspective('+
        (height*radius)+'px) rotateZ('+p.tilt+'deg) rotateY('+p.angle+'deg)';
      hit.style.transform='translate('+p.x+'px,'+(-p.lift)+'px) scale('+p.span/100+','+p.size/100+')';
      contact.style.transform='translate('+p.x+'px,'+(-p.floor)+'px) scaleX('+p.span/100+')';
      contact.style.opacity=String(.85-.32*p.raised-.18*p.focus*depth);
      const hot=p.index===hover;
      if (hot!==root.hasAttribute('data-hot')) root.toggleAttribute('data-hot',hot);
    }
  }

  function tick(now:number) {
    frame=0;
    if (!active) return;
    const dt=clamp(now-lastFrame, 1, 34);
    lastFrame=now;
    let pending=false;
    const approach=(x:number,y:number,tau:number)=>{
      if (reduced.matches || Math.abs(y-x)<.001) return y;
      pending=true;
      return x+(y-x)*(1-Math.exp(-dt/tau));
    };
    const moving = !!drag?.moved;
    if (!moving) pos=approach(pos,target,81);
    const fast = moving ? Math.min(.88,Math.abs(drag!.speed)*110) : clamp(Math.abs(pos-target)-1,0,.92);
    skim=approach(skim,fast,54);
    depth=approach(depth,Number(deep),99);
    lean=approach(lean,aim,115);
    items.forEach((item,i)=>{item.hover=approach(item.hover,i===hover?1:0,67);});
    paint();
    if (!moving && Math.abs(pos-target)<.32 && same(target)!==selected) {
      selected=same(target);
      choose(selected);
      if (transferFocus) nodes[selected].hit.focus({preventScroll:true});
      transferFocus=false;
    }
    if (pending) dirty();
    else stage.removeAttribute('data-moving');
  }

  function resize() {
    left=stage.getBoundingClientRect().left;
    const w=stage.clientWidth, h=Math.round(parseFloat(getComputedStyle(stage).height));
    if (w===width && h===height) return;
    width=w; height=h;
    stage.style.setProperty('--book-height',height+'px');
    if (drag) cancel();
    paint();
  }
  function resetHover() { hover=-1; aim=0; dirty(); }
  function go(t:number, keyboard=false) {
    target=limit(t);
    transferFocus=keyboard;
    resetHover();
  }
  function step(dir:number) {
    if (active && !drag) go(target+dir);
  }
  function select(i:number,keyboard:boolean) {
    if (!active || (!keyboard && performance.now()<blockUntil)) return;
    if (selected===i && Math.abs(pos-target)<.16 && same(target)===i) info(i);
    else go(near(i),keyboard);
  }

  function wheel(e:WheelEvent) {
    if (!active || drag || e.ctrlKey || e.metaKey || n<2) return;
    const vertical=Math.abs(e.deltaY)>=Math.abs(e.deltaX) && !e.shiftKey;
    // Default wheel listeners are passive. Only the explicit shelf option
    // needs to cancel a vertical scroll while the page is at its origin.
    if (vertical && (!desktop.matches || !shelfWheelEnabled() || !e.cancelable || window.scrollY>2)) return;
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if (!delta) return;
    const now=performance.now();
    const dir=Math.sign(delta);
    if (now-wheelTime>280 || direction!==dir) {wheelDelta=0; wheelTravel=0;}
    wheelTime=now;
    direction=dir;
    if (limit(target+dir)===target || (vertical && wheelTravel>=2)) return;
    if (vertical) e.preventDefault();
    wheelDelta+=delta*(e.deltaMode===1?18:e.deltaMode===2?height:1);
    if (Math.abs(wheelDelta)>=32 && (now-lastStep>90 || !lastStep)) {
      wheelDelta=0; lastStep=now; wheelTravel++;
      step(dir);
    }
  }
  function key(e:KeyboardEvent) {
    if (!active || drag || e.ctrlKey || e.altKey || e.metaKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    go(e.key==='Home'?near(0):e.key==='End'?near(n-1):target+(e.key==='ArrowLeft'?-1:1),true);
  }
  const slot=(e:PointerEvent)=>Number((e.target as Element).closest<HTMLElement>('[data-slot]')?.dataset.slot??-1);
  function down(e:PointerEvent) {
    if (!e.isPrimary || !active || e.button!==0 || drag) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,start:pos,speed:0,moved:false};
    blockUntil=0;
    hover=slot(e); aim=0; dirty();
  }
  function move(e:PointerEvent) {
    if (!active) return;
    if (!drag) {
      if (e.pointerType!=='mouse' || e.buttons) return;
      if (performance.now() - lastScroll < 90) return;
      const next=slot(e);
      const targetLean=clamp(2*(e.clientX-left)/width-1,-1,1);
      if (next===hover && Math.abs(targetLean-aim)<.003) return;
      hover=next;
      aim=targetLean;
      dirty();
      return;
    }
    if (e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved) {
      if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
      if (Math.abs(dy)>Math.abs(dx)) {cancel();return;}
      drag.moved=true;
      stage.setPointerCapture(e.pointerId);
      stage.dataset.dragging='';
      hover=-1;
    }
    const pitch=clamp(height*.4,72,174);
    const elapsed=Math.max(8,e.timeStamp-drag.time);
    drag.speed=drag.speed*.32+(drag.last-e.clientX)/elapsed/pitch*.68;
    drag.time=e.timeStamp; drag.last=e.clientX;
    pos=limit(drag.start-dx/pitch);
    dirty();
  }
  function up(e:PointerEvent) {
    if (!drag || drag.id!==e.pointerId) return;
    const held=drag; drag=undefined;
    delete stage.dataset.dragging;
    if (held.moved) {
      blockUntil=performance.now()+360;
      const coast=e.timeStamp-held.time>95 ? 0 : clamp(held.speed*105,-1.65,1.65);
      go(Math.round(pos+coast));
    } else if (e.pointerType!=='mouse') resetHover();
  }
  function cancel(e?:PointerEvent) {
    if (e && (!drag || e.pointerId!==drag.id)) return;
    if (drag) {
      blockUntil=performance.now()+360;
      target=near(selected);
      drag=undefined;
      delete stage.dataset.dragging;
    }
    resetHover();
  }
  function leave() { if (!drag) resetHover(); }
  function visibility() {
    if (document.hidden) cancel();
    else dirty();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  const events = new AbortController();
  const options={signal:events.signal};
  const desktop=matchMedia('(min-width:761px)');
  function bindWheel() {
    stage.removeEventListener('wheel',wheel);
    wheelTime=wheelDelta=wheelTravel=0;
    stage.addEventListener('wheel',wheel,{...options,passive:!(desktop.matches && shelfWheelEnabled())});
  }
  bindWheel();
  desktop.addEventListener('change',bindWheel,options);
  window.addEventListener(shelfWheelEvent,bindWheel,options);
  let lastScroll = -Infinity;
  window.addEventListener('resize',resize,options);
  window.addEventListener('scroll',()=>{
    lastScroll=performance.now();
    if (!drag && (hover!==-1 || aim!==0)) resetHover();
  },{...options,passive:true,capture:true});
  stage.addEventListener('keydown',key,options);
  stage.addEventListener('pointerdown',down,options);
  stage.addEventListener('pointermove',move,options);
  stage.addEventListener('pointerleave',leave,options);
  window.addEventListener('pointerup',up,options);
  window.addEventListener('pointercancel',cancel,options);
  // A touch starts with implicit capture on the button. Its loss bubbles when
  // the rail takes over a horizontal drag. Only losing the rail ends that drag.
  stage.addEventListener('lostpointercapture',e=>{
    if (e.target===stage) cancel(e);
  },options);
  window.addEventListener('blur',()=>cancel(),options);
  document.addEventListener('visibilitychange',visibility,options);
  reduced.addEventListener('change',resetHover,options);
  return {
    step,select,
    sync(i:number,b:boolean,enabled:boolean) {
      if (!enabled) cancel();
      active=enabled;
      deep=b;
      if (i!==selected || !active) { selected=i; pos=target=near(i); }
      dirty();
    },
    dispose() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    }
  };
}
