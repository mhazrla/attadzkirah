import type { ReferenceComposition } from './vision-ai';

export interface CompositionAnchor {
  label: string; value: string; x: number; y: number; width: number; alignment: string;
}
export interface ContentInspection { selector: string; values: string[]; classicAutoFit?: boolean; anchors?: CompositionAnchor[]; titleFit?: {width:number;height:number;x?:number;y?:number;rotation?:number;alignment?:string;fontSizePercent?:number} }

const HEADLINE_ROLE=/(?:^|[\s_-])(?:headline|title)(?:$|[\s_-])/i;

export function kajianTitleFit(composition: ReferenceComposition) {
  const region =
    composition.regions.find((r) => HEADLINE_ROLE.test(r.role)) ??
    composition.regions.find((r) => /(?:heading|judul|utama|header)/i.test(r.role) && !/sub/i.test(r.role)) ??
    composition.regions.slice().sort((a, b) => b.fontSizePercent - a.fontSizePercent)[0];
  if (!region) throw new Error("Reference headline region is missing");
  return {width:region.width,height:region.height,x:region.x,y:region.y,rotation:region.rotation,alignment:region.alignment,fontSizePercent:region.fontSizePercent};
}

// Only the headline changes size. Its measured area and original anchor stay fixed.
export const KAJIAN_TITLE_FIT_SCRIPT = `(inputs) => {
  const issues=[];
  for(const input of inputs) {
    if(!input.titleFit)continue;
    const root=document.querySelector(input.selector),title=root?.querySelector('[data-kajian-title]');
    if(!title){issues.push(input.selector+': missing adjustable title');continue;}
    if(title.parentElement!==root){issues.push(input.selector+': place data-kajian-title directly inside the canvas, outside layout wrappers');continue;}
    const base=parseFloat(getComputedStyle(title).fontSize);
    Object.assign(title.style,{width:(root.clientWidth*input.titleFit.width/100)+'px',height:(root.clientHeight*input.titleFit.height/100)+'px',boxSizing:'border-box',maxWidth:'none',maxHeight:'none',minWidth:'0',minHeight:'0',padding:'0',margin:'0',whiteSpace:'normal',textWrap:'balance'});
    if(input.titleFit.x!==undefined)Object.assign(title.style,{position:'absolute',left:input.titleFit.x+'%',top:input.titleFit.y+'%',display:'block',transform:'rotate('+(input.titleFit.rotation||0)+'deg)',textAlign:input.titleFit.alignment});
    const fits=()=>title.scrollWidth<=title.clientWidth+1&&title.scrollHeight<=title.clientHeight+1;
    let low=Math.max(24,base*.6,root.clientWidth*(input.titleFit.fontSizePercent||0)/100*.7),high=Math.max(low,Math.min(title.clientWidth,title.clientHeight));
    title.style.fontSize=low+'px';
    if(!fits()){issues.push(input.selector+': title cannot fit its reference area at a readable size; shorten the title or repair its line breaks');continue;}
    for(let i=0;i<12;i++) {
      const mid=(low+high)/2;title.style.fontSize=mid+'px';
      if(fits())low=mid;else high=mid;
    }
    title.style.fontSize=(Math.floor(low*100)/100)+'px';
  }
  return issues;
}`;

export function referenceAnchors(composition: ReferenceComposition, values: {headline?:string;speaker?:string;time?:string;venue?:string;body?:string;source?:string}): CompositionAnchor[] {
  const roles={headline:HEADLINE_ROLE,speaker:/speaker/i,time:/time|date/i,venue:/venue|location/i,body:/body|translation|quote/i,source:/citation|source/i};
  return Object.entries(values).flatMap(([role,value])=>{
    if(!value?.trim())return [];
    const region=composition.regions.find(r=>roles[role as keyof typeof roles].test(r.role));
    return region?[{label:role,value,x:region.x,y:region.y,width:region.width,alignment:region.alignment}]:[];
  });
}

/** Executed in Chromium after fonts load; source text must actually be visible. */
export const VISION_INSPECTION_SCRIPT = `(inputs) => {
  const issues=[];
  const normalize=s=>s.normalize('NFKC').replace(/\\*\\*/g,'').replace(/\\s+/g,'');
  for (const input of inputs) {
    const root=document.querySelector(input.selector);
    if (!root) {issues.push(input.selector+': slide missing');continue;}
    const box=root.getBoundingClientRect();
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const visible=[];
    while(walker.nextNode()) {
      const node=walker.currentNode;
      if(!node.textContent.trim() || node.parentElement.closest('script,style')) continue;
      let parent=node.parentElement, hidden=false;
      while(parent) {
        const cs=getComputedStyle(parent);
        if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0) hidden=true;
        if(parent===root) break;
        parent=parent.parentElement;
      }
      const range=document.createRange();range.selectNodeContents(node);
      const rects=[...range.getClientRects()];
      if(hidden||!rects.length||!rects.some(r=>r.width&&r.height)) continue;
      visible.push(node.textContent);
      for(const r of rects) {
        if(r.left<box.left-2||r.right>box.right+2||r.top<box.top-2||r.bottom>box.bottom+2) {
          issues.push(input.selector+': clipped text '+node.textContent.trim().slice(0,70));break;
        }
        parent=node.parentElement;
        while(parent&&parent!==root) {
          const cs=getComputedStyle(parent),p=parent.getBoundingClientRect();
          if((/hidden|clip|auto|scroll/.test(cs.overflowX)&&(r.left<p.left-2||r.right>p.right+2))||(/hidden|clip|auto|scroll/.test(cs.overflowY)&&(r.top<p.top-2||r.bottom>p.bottom+2))) {
            issues.push(input.selector+': text clipped by container '+node.textContent.trim().slice(0,70));break;
          }
          parent=parent.parentElement;
        }
      }
    }
    const actual=normalize(visible.join(''));
    for(const value of input.values.filter(v=>v&&v.trim())) if(!actual.includes(normalize(value))) {
      issues.push(input.selector+': missing or altered visible content '+value.slice(0,90));
    }
    for(const anchor of input.anchors||[]) {
      const wanted=normalize(anchor.value);
      const candidates=[...root.querySelectorAll('*')].filter(el=>!el.matches('script,style')&&normalize(el.textContent).includes(wanted)&&el.getClientRects().length)
        .sort((a,b)=>normalize(a.textContent).length-normalize(b.textContent).length);
      const match=candidates[0];
      if(!match)continue;
      const range=document.createRange();range.selectNodeContents(match);
      const r=range.getBoundingClientRect();
      const x=(r.left-box.left)/box.width*100,y=(r.top-box.top)/box.height*100,w=r.width/box.width*100;
      const align=anchor.alignment.toLowerCase();
      const expectedX=/center/.test(align)?anchor.x+anchor.width/2:/right/.test(align)?anchor.x+anchor.width:anchor.x;
      const actualX=/center/.test(align)?x+w/2:/right/.test(align)?x+w:x;
      if(Math.abs(actualX-expectedX)>4||Math.abs(y-anchor.y)>4) {
        issues.push(input.selector+': reference anchor '+anchor.label+' drifted. Expected x-anchor '+expectedX.toFixed(1)+'%, top '+anchor.y.toFixed(1)+'%; actual x-anchor '+actualX.toFixed(1)+'%, top '+y.toFixed(1)+'%. Restore original zone; do not redesign.');
      }
    }
  }
  return [...new Set(issues)];
}`;
