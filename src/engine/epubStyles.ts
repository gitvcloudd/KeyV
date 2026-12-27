import type { EpubPaint, KvbTextRun } from '../types/keyv';
import { descendants, resolveEpubTarget, tokens, type inspectEpub } from './epubPackage';

type Package = Awaited<ReturnType<typeof inspectEpub>>;
export type RunStyle = Omit<KvbTextRun, 'text'>;
type Key = keyof EpubPaint | 'bold' | 'italic' | 'underline' | 'strike' | 'vertical';
type Value = boolean | string | number;
type Declaration = { key: Key; value: Value; important: boolean };
type Rule = { selector: string; specificity: number; declarations: Declaration[] };
const paintProperties = ['color','background-color','text-align','text-indent','float','font-size'];
const supported = new Set([...paintProperties,'font-weight','font-style','text-decoration','text-decoration-line','vertical-align']);
const MAX_SHEET = 256 * 1024, MAX_TOTAL = 1024 * 1024, MAX_RULES = 512;
// Simple compound selectors only. No pseudo, escaping, combinators, attributes,
// universal, namespaces or CSS-generated content. Source sheets are NEVER adopted.
const simpleSelector = /^(?:[a-z][a-z0-9-]*)?(?:[.#][a-z_][a-z0-9_-]*)*$/i;
export function selectorSpecificity(selector: string) {
  if (!selector || selector.length>128 || !simpleSelector.test(selector) || (selector.match(/[.#]/g)?.length||0)>8) return undefined;
  return (selector.match(/#/g)?.length || 0)*100 + (selector.match(/\./g)?.length || 0)*10 + (/^[a-z]/i.test(selector)?1:0);
}
export function safeDeclaration(property: string, raw: string, important = false): Declaration[] {
  const v=raw.trim().toLowerCase();
  const make=(key:Key,value:Value):Declaration=>({key,value,important});
  // CSSOM canonicalizes hex colours. Only opaque numeric channels survive.
  if(property==='color'||property==='background-color') {
    const rgb=/^rgb\((\d{1,3}), (\d{1,3}), (\d{1,3})\)$/.exec(v);
    if(rgb && rgb.slice(1).every(x=>+x<=255)) return [make(property==='color'?'ink':'paper',v)];
    if(v==='white'||v==='black') return [make(property==='color'?'ink':'paper',v==='white'?'rgb(255, 255, 255)':'rgb(0, 0, 0)')];
  }
  if(property==='text-align' && /^(center|left|right|justify)$/.test(v)) return [make('align',v)];
  if(property==='float' && /^(none|left)$/.test(v)) return [make('floated',v==='left')];
  if(property==='text-indent' && (v==='0px'||/^\d(\.\d+)?em$/.test(v)))
    return [make('indent',Math.min(3,parseFloat(v)))];
  if(property==='font-size' && /^\d(\.\d+)?em$/.test(v) && parseFloat(v)>=.8)
    return [make('scale',Math.min(5,parseFloat(v)))];
  if(property==='font-weight') {
    if(v==='normal'||v==='bold') return [make('bold',v==='bold')];
    if(/^\d{1,4}$/.test(v) && +v>=1 && +v<=1000) return [make('bold',+v>=600)];
  }
  if(property==='font-style' && ['normal','italic','oblique'].includes(v)) return [make('italic',v!=='normal')];
  if(property==='text-decoration-line' && (v==='none'||/^(?:underline|line-through)(?:\s+(?:underline|line-through))?$/.test(v)))
    return [make('underline',v.includes('underline')),make('strike',v.includes('line-through'))];
  if(property==='vertical-align' && ['super','sub','baseline'].includes(v)) return [make('vertical',v as 'super'|'sub'|'baseline')];
  return [];
}
function declarations(style: CSSStyleDeclaration, limited:()=>void) {
  const result:Declaration[]=[];
  for(const property of [...paintProperties,'font-weight','font-style','text-decoration-line','vertical-align']) {
    const value=style.getPropertyValue(property);
    if(value) {
      const entries=safeDeclaration(property,value,style.getPropertyPriority(property)==='important');
      if(!entries.length) limited();
      result.push(...entries);
    }
  }
  for(let i=0;i<style.length;i++) if(!supported.has(style.item(i))) limited();
  return result;
}
function parseSheet(text:string, limited:()=>void): Rule[] {
  if(text.length>MAX_SHEET || typeof CSSStyleSheet!=='function') {limited();return [];}
  // Constructable CSSStyleSheet is detached. No stylesheet is installed in a
  // document or shadow root; URLs, @font-face and @import are not loaded.
  if(/@import\b/i.test(text)) limited();
  const result:Rule[]=[];
  try {
    const sheet=new CSSStyleSheet();sheet.replaceSync(text);
    for(const raw of Array.from(sheet.cssRules)) {
      if(raw.type!==1) {limited();continue;}
      const rule=raw as CSSStyleRule;
      const values=declarations(rule.style,limited);
      if(!values.length) continue;
      for(const selector of rule.selectorText.split(',').map(s=>s.trim())) {
        const specificity=selectorSpecificity(selector);
        if(specificity===undefined) {limited();continue;}
        if(result.length>=MAX_RULES) {limited();return result;}
        result.push({selector,specificity,declarations:values});
      }
    }
  } catch {limited();}
  return result;
}
function inlineDeclarations(text:string, limited:()=>void) {
  if(text.length>8192 || typeof CSSStyleSheet!=='function') {limited();return [];}
  try {
    const sheet=new CSSStyleSheet();sheet.replaceSync('keyv-inline{'+text+'}');
    if(sheet.cssRules.length!==1 || sheet.cssRules[0].type!==1 || (sheet.cssRules[0] as CSSStyleRule).selectorText!=='keyv-inline') {limited();return [];}
    return declarations((sheet.cssRules[0] as CSSStyleRule).style,limited);
  } catch {limited();return [];}
}
export function semanticStyle(tag:string, inherited: RunStyle):RunStyle {
  const next={...inherited};
  if(['b','strong'].includes(tag)) next.bold=true;
  if(['em','i'].includes(tag)) next.italic=true;
  if(tag==='code') next.code=true;
  if(tag==='u') next.underline=true;
  if(['s','strike','del'].includes(tag)) next.strike=true;
  if(tag==='sup') next.vertical='super';
  if(tag==='sub') next.vertical='sub';
  return next;
}
export function applyCascade(base:RunStyle, matched:{specificity:number;declarations:Declaration[]}[]):RunStyle {
  const winners=new Map<Key,{value:Value;important:boolean;specificity:number}>();
  for(const rule of matched) for(const d of rule.declarations) {
    const old=winners.get(d.key);
    if(!old || (d.important===old.important ? rule.specificity>=old.specificity : d.important))
      winners.set(d.key,{value:d.value,important:d.important,specificity:rule.specificity});
  }
  const next={...base};
  for(const [key,{value}] of winners) {
    if(key==='vertical') next.vertical=value==='baseline'?undefined:value as 'super'|'sub';
    else if(key==='bold'||key==='italic'||key==='underline'||key==='strike') next[key]=value as boolean;
    else next.epubPaint={...next.epubPaint,[key]:value};
  }
  return next;
}
export function epubStyleReader(pkg:Package, warnings:Set<string>) {
  const manifest=new Map(pkg.publication.resources.map(r=>[r.path,r.mediaType]));
  const cache=new Map<string,Rule[]>();let budget=0;
  const limited=()=>warnings.add('KeyV chỉ dùng kiểu chữ và màu an toàn. Một số quy tắc dàn trang chỉ có trong tệp EPUB gốc.');
  async function stylesheet(path:string) {
    if(cache.has(path)) return cache.get(path)!;
    let rules:Rule[]=[];
    try {
      if(manifest.get(path)!=='text/css') throw new Error('not CSS');
      const bytes=await pkg.archive.read(path);budget+=bytes.length;
      if(bytes.length>MAX_SHEET || budget>MAX_TOTAL) throw new Error('CSS limit');
      rules=parseSheet(new TextDecoder('utf-8',{fatal:true}).decode(bytes),limited);
    } catch {limited();}
    cache.set(path,rules);return rules;
  }
  return async (doc:Document,path:string)=>{
    const rules:Rule[]=[];
    const head=descendants(doc,'head')[0];
    if(head) for(const el of Array.from(head.getElementsByTagName('*'))) {
      const media=(el.getAttribute('media')||'').trim().toLowerCase();
      if(el.localName==='style') {
        if(media && media!=='all') {limited();continue;}
        const text=el.textContent||'';budget+=text.length;
        if(budget>MAX_TOTAL) {limited();continue;}
        rules.push(...parseSheet(text,limited));
      } else if(el.localName==='link' && tokens(el.getAttribute('rel')).includes('stylesheet')) {
        if(media && media!=='all' || el.hasAttribute('disabled')) {limited();continue;}
        try {const target=resolveEpubTarget(path,el.getAttribute('href')||'');if(target.fragment) throw new Error('fragment');rules.push(...await stylesheet(target.path));}
        catch {limited();}
      }
      if(rules.length>=MAX_RULES) {if(rules.length>MAX_RULES) limited();rules.length=MAX_RULES;break;}
    }
    let comparisons=0, inlineBudget=0;
    const inlineCache=new Map<string,Declaration[]>();
    return (el:Element,inherited:RunStyle)=>{
      const matched:Rule[]=[];
      if(comparisons+rules.length<=1_000_000) {
        comparisons+=rules.length;
        for(const rule of rules) if(el.matches(rule.selector)) matched.push(rule);
      } else limited();
      if(el.hasAttribute('style')) {
        const text=el.getAttribute('style')||'';
        if(!inlineCache.has(text)) {
          inlineBudget+=text.length;
          if(inlineBudget>MAX_SHEET||inlineCache.size>=512) limited();
          else inlineCache.set(text,inlineDeclarations(text,limited));
        }
        const values=inlineCache.get(text);
        if(values) matched.push({selector:'',specificity:1000,declarations:values});
      }
      return applyCascade(semanticStyle(el.localName.toLowerCase(),inherited),matched);
    };
  };
}
