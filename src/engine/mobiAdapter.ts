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
      if(!index)return;
      if(!/^\d+$/.test(index))throw new Error('MOBI: chỉ số ảnh không hợp lệ.');
      const data=mobi.image(Number(index));
      images+=data.length;
      if(data.length>8*1024*1024||images>32*1024*1024)throw new Error('MOBI: ảnh vượt giới hạn.');
      const head=String.fromCharCode(...data.subarray(0,12));
      const mime=head.startsWith('\x89PNG')?'png':head.startsWith('\xff\xd8\xff')?'jpeg':head.startsWith('GIF8')?'gif':undefined;
      if(!mime)throw new Error('MOBI: định dạng ảnh chưa hỗ trợ.');
      let raw='';for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
      return readerRaster('data:image/'+mime+';base64,'+btoa(raw));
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
