import {RefObject,useLayoutEffect,useRef} from 'react';

type Anchor = {block:HTMLElement; offset:number; glyph?:Range; line?:number};

// Keep a local text position for reflow. Durable progress continues to use KVB identifiers.
export function useReadingLayout(ref:RefObject<HTMLDivElement>,active:boolean) {
  const saved=useRef<Anchor>();
  const step=useRef(0);
  useLayoutEffect(()=>{
    const root=ref.current;
    const article=root?.querySelector('article');
    if(!active || !root || !article)return;
    const blocks=[...article.querySelectorAll<HTMLElement>('[data-reader-block]')];
    if(!blocks.length)return;
    let lastWidth=0,lastHeight=0,lastSize='',lastScroll=-1;
    // Measure only text near the two edges, after scrolling settles.
    let settle=0;
    const fitEdges=()=>{
      const box=root.getBoundingClientRect();
      if(!box.height)return;
      let top=0,bottom=0;
      for(const edge of [box.top,box.bottom]){
        let lo=0,hi=blocks.length-1;
        while(lo<hi){
          const mid=(lo+hi)>>1;
          if(blocks[mid].getBoundingClientRect().bottom<edge)lo=mid+1;else hi=mid;
        }
        const block=blocks[lo];
        const bounds=block.getBoundingClientRect();
        if(bounds.top>=edge || bounds.bottom<=edge || block.querySelector('table,figure'))continue;
        const nodes=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
        const range=document.createRange();
        for(let node=nodes.nextNode();node;node=nodes.nextNode()){
          range.selectNodeContents(node);
          for(const line of range.getClientRects()){
            if(line.top>=edge || line.bottom<=edge || line.height>box.height/3)continue;
            if(edge===box.top)top=Math.max(top,Math.ceil(line.bottom-edge));
            else bottom=Math.max(bottom,Math.ceil(edge-line.top));
          }
        }
      }
      root.style.clipPath=top||bottom ? 'inset('+top+'px 0 '+bottom+'px)' : '';
    };
    const remember=()=>{
      const y=root.scrollTop;
      lastScroll=y;
      if(y<1){saved.current=undefined;return;}
      let lo=0,hi=blocks.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>1,b=blocks[mid];
        if(b.offsetTop+b.offsetHeight>y+24)hi=mid;else lo=mid+1;
      }
      const block=blocks[lo];
      const anchor:Anchor={block,offset:block.offsetTop-y};
      const rect=root.getBoundingClientRect();
      const r=block.getBoundingClientRect();
      // A point within the first line stays meaningful even inside a very long paragraph.
      const doc=document as Document & {caretRangeFromPoint?:(x:number,y:number)=>Range|null};
      const glyph=doc.caretRangeFromPoint?.(r.left+10,rect.top+24);
      if(glyph && block.contains(glyph.startContainer) && glyph.startContainer.nodeType===Node.TEXT_NODE){
        const line=glyph.getBoundingClientRect();
        if(line.height>0){anchor.glyph=glyph;anchor.line=line.top-rect.top;}
      }
      saved.current=anchor;
    };
    const layout=()=>{
      if(!root.clientHeight)return;
      const style=getComputedStyle(article);
      const height=parseFloat(style.lineHeight);
      const rows=Math.max(1,Math.floor(root.clientHeight/height));
      step.current=Math.max(1,rows-1)*height;
      lastWidth=root.clientWidth;lastHeight=root.clientHeight;lastSize=style.fontSize;
      const a=saved.current;
      if(a && article.contains(a.block)){
        const line=a.glyph?.getBoundingClientRect();
        root.scrollTop=line && line.height && a.line!==undefined
          ? root.scrollTop+line.top-root.getBoundingClientRect().top-a.line
          : a.block.offsetTop-a.offset;
      }
      lastScroll=root.scrollTop;
      fitEdges();
    };
    layout();
    if(!saved.current)remember();
    const onScroll=()=>{
      root.style.clipPath='';
      clearTimeout(settle);settle=window.setTimeout(fitEdges,110);
      if(Math.abs(lastScroll-root.scrollTop)<1 || lastWidth!==root.clientWidth ||
         lastHeight!==root.clientHeight || lastSize!==getComputedStyle(article).fontSize)return;
      remember();
    };
    const observer=new ResizeObserver(layout);
    observer.observe(root);observer.observe(article);
    // A fold can be requested before the browser dispatches its scroll event.
    window.addEventListener('keyv:flush-reader',onScroll);
    root.addEventListener('scroll',onScroll,{passive:true});
    document.fonts.addEventListener('loadingdone',layout);
    return ()=>{
      clearTimeout(settle);root.style.clipPath='';
      window.removeEventListener('keyv:flush-reader',onScroll);
      observer.disconnect();root.removeEventListener('scroll',onScroll);
      document.fonts.removeEventListener('loadingdone',layout);
    };
  },[active,ref]);
  return step;
}
