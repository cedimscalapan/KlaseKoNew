
function workbook(rows){
 const enc=new TextEncoder(),ns='http://schemas.openxmlformats.org/',office=ns+'officeDocument/2006/relationships',sheet=ns+'spreadsheetml/2006/main'
 const rel=(type,path)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${office}/${type}" Target="${path}"/></Relationships>`
 const xml=s=>esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
 const files={
 '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
 '_rels/.rels':rel('officeDocument','xl/workbook.xml'),
 'xl/workbook.xml':`<workbook xmlns="${sheet}" xmlns:r="${office}"><sheets><sheet name="KlaseKo" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':rel('worksheet','worksheets/sheet1.xml'),
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${sheet}"><cols><col min="1" max="3" width="26" customWidth="1"/><col min="4" max="10" width="15" customWidth="1"/></cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((x,j)=>`<c r="${String.fromCharCode(65+j)}${i+1}" `+(typeof x==='number'?`t="n"><v>${x}</v>`:`t="inlineStr"><is><t>${xml(x)}</t></is>`)+`</c>`).join('')}</row>`).join('')}</sheetData></worksheet>`
 }
 const u=x=>[x&255,x>>>8&255],d=x=>[...u(x),...u(x>>>16)]
 const chunks=[],dir=[];let offset=0
 for(const [name,str] of Object.entries(files)){
 const path=enc.encode(name),buf=enc.encode(str)
 let crc=-1
 for(const b of buf){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const meta=[...u(20),...u(0),...u(0),...u(0),...u(33),...d(~crc),...d(buf.length),...d(buf.length),...u(path.length),...u(0)]
 const header=Uint8Array.from([...d(0x04034b50),...meta,...path])
 chunks.push(header,buf);dir.push(...d(0x02014b50),...u(20),...meta,...u(0),...u(0),...u(0),...d(0),...d(offset),...path);offset+=header.length+buf.length
 }
 const n=Object.keys(files).length
 return new Blob([...chunks,Uint8Array.from(dir),Uint8Array.from([...d(0x06054b50),...d(0),...u(n),...u(n),...d(dir.length),...d(offset),...u(0)])])
}


const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); export {workbook}
