import type { FormatAdapter } from './bookModel';
import { projectHtml } from './htmlAdapter';
import { readMobi } from './mobiContainer';
import { readerRaster } from '../reader/readerRaster';

export const mobiAdapter:FormatAdapter={
  parse(bytes,title){
    const mobi=readMobi(bytes);
    let images=0;
    const resolveImage=(el:Element)=>{
      const embed=/^kindle:embed:([0-9A-V]+)(?:\?[^#]*)?$/i.exec(el.getAttribute('src')||el.getAttribute('href')||el.getAttributeNS('http://www.w3.org/1999/xlink','href')||'');
      const index=el.getAttribute('recindex')||(embed?String(parseInt(embed[1],32)):undefined);
      if(!index){
        const src=el.getAttribute('src')||'';
        if(src && !src.startsWith('data:'))throw new Error('MOBI: loại tham chiếu ảnh chưa hỗ trợ ('+(src.startsWith('kindle:')?'Kindle':'ngoài gói')+').');
        return;
      }
      if(!/^\d+$/.test(index))throw new Error('MOBI: chỉ số ảnh không hợp lệ.');
      let data=mobi.image(Number(index));
      images+=data.length;
      if(data.length>8*1024*1024||images>32*1024*1024)throw new Error('MOBI: ảnh vượt giới hạn.');
      const head=String.fromCharCode(...data.subarray(0,12));
      const mime=head.startsWith('\x89PNG')?'png':head.startsWith('\xff\xd8\xff')?'jpeg':head.startsWith('GIF8')?'gif':undefined;
      if(!mime)throw new Error('MOBI: định dạng ảnh chưa hỗ trợ.');
      // PalmDB record padding can follow PNG IEND. Remove only zero alignment bytes.
      if(mime==='png')data=unpadPng(data);
      let raw='';for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
      const image=readerRaster('data:image/'+mime+';base64,'+btoa(raw));
      if(!image)throw new Error('MOBI: dữ liệu ảnh '+mime+' không hợp lệ ở record '+index+'.');
      return image;
    };
    const models=(mobi.sections||[mobi.html]).map(html=>projectHtml(html,mobi.title||title,resolveImage));
    const model=models[0];
    model.chapters=models.flatMap(m=>m.chapters).map((c,i)=>({...c,chapterIndex:i+1}));
    model.title=mobi.title||model.title;
    model.author=mobi.author||model.author;
    if(!mobi.sections)model.chapters[0].title=model.title;
    model.warnings=[...new Set(models.flatMap(m=>m.warnings||[])),mobi.sections?'KF8: dựng phần skeleton/fragment; chưa tái tạo NCX, liên kết kindle:pos và CSS/flow.':'MOBI: luồng KF7/legacy; không tái tạo chỉ mục NCX, liên kết filepos hoặc bố cục nguồn.'];
    return model;
  }
};

export function unpadPng(data:Uint8Array){
  const end=[0,0,0,0,73,69,78,68,174,66,96,130];
  for(let n=0;n<=3;n++){
    const p=data.length-n-end.length;
    if(p>=8&&end.every((b,i)=>data[p+i]===b))return data.subarray(0,data.length-n);
    if(data[data.length-1-n]!==0)break;
  }
  return data;
}
