import { typefaces, type ReadingStyle } from './readingStyle';

export type InitialStyle = 'auto' | 'inline' | 'accent' | 'plain';
export const presetFields = ['font','leading','align','indent','paragraphGap','dropCap','initialStyle','headingStyle'] as const;
export type PresetField = typeof presetFields[number];
type Typography = Pick<ReadingStyle, PresetField>;
export const readingPresets = [
  {id:'classic', label:'Văn học cổ điển', description:'Serif cổ điển · chữ đầu màu nhấn', style:{font:'ebgaramond',leading:1.65,align:'justify',indent:true,paragraphGap:.35,dropCap:true,initialStyle:'accent',headingStyle:'centered'}},
  {id:'modern', label:'Tiểu thuyết hiện đại', description:'Serif rõ nét · chữ đầu cùng dòng', style:{font:'literata',leading:1.6,align:'justify',indent:true,paragraphGap:.25,dropCap:true,initialStyle:'inline',headingStyle:'centered'}},
  {id:'nonfiction', label:'Phi hư cấu', description:'Tiêu đề trái · đoạn tách rõ', style:{font:'sourceserif',leading:1.65,align:'left',indent:false,paragraphGap:.7,dropCap:false,initialStyle:'plain',headingStyle:'left'}},
  {id:'webnovel', label:'Truyện mạng', description:'Chữ sans-serif · thoáng đoạn', style:{font:'bevietnam',leading:1.8,align:'left',indent:false,paragraphGap:.75,dropCap:false,initialStyle:'plain',headingStyle:'compact'}},
] satisfies {id:string;label:string;description:string;style:Typography}[];

export function presetPreference(bookId:string) {
  return 'keyv.reader.book.v1.'+bookId+'.typography';
}
export function loadTypography(bookId:string): {id:string; overrides: Partial<Typography>} {
  try {
    const data=JSON.parse(localStorage.getItem(presetPreference(bookId)) || 'null');
    const preset=readingPresets.find(p=>p.id===data?.id);
    if(!preset)return {id:'default',overrides:{}};
    const overrides: Partial<Typography>={...preset.style};
    const saved=data.overrides||{};
    if(typefaces.some(face=>face.id===saved.font)) overrides.font=saved.font;
    if(typeof saved.leading==='number' && saved.leading>=1.4 && saved.leading<=2.4) overrides.leading=saved.leading;
    if(typeof saved.paragraphGap==='number' && saved.paragraphGap>=0 && saved.paragraphGap<=1) overrides.paragraphGap=saved.paragraphGap;
    if(saved.align==='left'||saved.align==='justify') overrides.align=saved.align;
    for(const key of ['indent','dropCap'] as const) if(typeof saved[key]==='boolean') overrides[key]=saved[key];
    if(['auto','inline','accent','plain'].includes(saved.initialStyle)) overrides.initialStyle=saved.initialStyle;
    if(['centered','left','compact'].includes(saved.headingStyle)) overrides.headingStyle=saved.headingStyle;
    return {id:preset.id,overrides};
  } catch { return {id:'default',overrides:{}}; }
}
export function saveTypography(bookId:string,id:string,overrides:Partial<Typography>) {
  try {
    if(id==='default') localStorage.removeItem(presetPreference(bookId));
    else localStorage.setItem(presetPreference(bookId),JSON.stringify({id,overrides}));
  } catch { /* session only */ }
}
