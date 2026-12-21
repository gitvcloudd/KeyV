const {zip}=require('./epubZip.cjs');
function docx({notes=false,unsupported=false,image=false,external=false}={}){
 return zip([
  {name:'[Content_Types].xml',text:'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
  {name:'_rels/.rels',text:'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
  ...(notes?[{name:'word/footnotes.xml',text:'<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:footnote w:id="3"><w:p><w:r><w:footnoteRef/><w:t>Nội dung chú thích.</w:t></w:r></w:p></w:footnote></w:footnotes>'}]:[]),
  {name:'word/document.xml',text:'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Mở tài liệu</w:t></w:r></w:p><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Chữ đậm</w:t></w:r><w:r><w:t xml:space="preserve"> còn đủ.</w:t></w:r>'+(notes?'<w:r><w:footnoteReference w:id="3"/></w:r>':'')+'</w:p>'+ (unsupported?'<w:p><w:r><w:drawing/></w:r></w:p>':image?'<w:p><w:r><w:t>Trước ảnh</w:t><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:docPr id="1" name="pic" descr="Ảnh Word"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rPic"/></a:graphicData></a:graphic></wp:inline></w:drawing><w:t>Sau ảnh</w:t></w:r></w:p>':'')+'<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Ô A</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Ô B</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:sectPr/></w:body></w:document>'},
  ...(image?[{name:'word/_rels/document.xml.rels',text:'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rPic" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="'+(external?'https://keyv-test.invalid/pic':'media/pic.png')+'" '+(external?'TargetMode="External"':'')+'/></Relationships>'},{name:'word/media/pic.png',text:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p1sAAAAASUVORK5CYII=','base64')}]:[]),
  {name:'docProps/core.xml',text:'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+(notes?'DOCX ghi chú':image?'DOCX có ảnh':'DOCX thử nghiệm')+'</dc:title><dc:creator>Tác giả DOCX</dc:creator></cp:coreProperties>'}
 ]);
}
function mobi({links=false,version=6,encrypted=false,compression=1}={}){
 let raw=Buffer.from('<html><body><h1>MOBI thử</h1><p><b>Chữ đậm MOBI</b> còn đủ.</p><mbp:pagebreak/><p>Cuối sách không mất.</p></body></html>');
 if(links){
   const body=raw.toString().replace('<mbp:pagebreak/>','<p><a filepos="000000">Đọc đoạn cuối</a></p><mbp:pagebreak/>');
   const offset=Buffer.from(body).indexOf('<p>Cuối');
   raw=Buffer.from(body.replace('000000',String(offset).padStart(6,'0')));
 }
 const title=Buffer.from('MOBI thử nghiệm');
 const head=Buffer.alloc(244+title.length);
 head.writeUInt16BE(compression,0);head.writeUInt32BE(raw.length,4);head.writeUInt16BE(1,8);head.writeUInt16BE(4096,10);head.writeUInt16BE(encrypted?2:0,12);
 head.write('MOBI',16);head.writeUInt32BE(228,20);head.writeUInt32BE(65001,28);head.writeUInt32BE(version,36);head.writeUInt32BE(244,84);head.writeUInt32BE(title.length,88);head.writeUInt32BE(0xffffffff,108);title.copy(head,244);
 const db=Buffer.alloc(96);db.write('BOOKMOBI',60);db.writeUInt16BE(2,76);db.writeUInt32BE(96,78);db.writeUInt32BE(96+head.length,86);
 // PalmDOC literal runs explicitly cover all UTF-8 bytes without a compressor.
 const packed=[];for(let i=0;i<raw.length;i+=8){const part=raw.subarray(i,i+8);packed.push(Buffer.from([part.length]),part);}
 return Buffer.concat([db,head,compression===2?Buffer.concat(packed):raw]);
}
module.exports={docx,mobi};
