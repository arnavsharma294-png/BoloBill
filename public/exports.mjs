import {zipSync,strToU8} from './vendor/fflate.mjs';
export function workbook(orders){
 const rows=[['Order','Date','Status','Item','Quantity','Unit','Unit price (INR)','Line total (INR)']];
 for(const o of orders)for(const p of o.lines)rows.push([o.id,o.date,o.status,p.name,p.qty,p.unit,p.price/100,p.amount/100]);
 const ns='http://schemas.openxmlformats.org/',sheet='<worksheet xmlns="'+ns+'spreadsheetml/2006/main"><sheetData>'+rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,k)=>'<c r="'+String.fromCharCode(65+k)+(i+1)+'" '+(typeof v==='number'?'><v>'+v+'</v>':'t="inlineStr"><is><t>'+v+'</t></is>')+'</c>').join('')+'</row>').join('')+'</sheetData></worksheet>';
 const rel=(type,target)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="r1" Type="'+ns+'officeDocument/2006/relationships/'+type+'" Target="'+target+'"/></Relationships>';
 const files={'[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>','_rels/.rels':rel('officeDocument','xl/workbook.xml'),'xl/workbook.xml':'<workbook xmlns="'+ns+'spreadsheetml/2006/main" xmlns:r="'+ns+'officeDocument/2006/relationships"><sheets><sheet name="Sales" sheetId="1" r:id="r1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':rel('worksheet','worksheets/sheet1.xml'),'xl/worksheets/sheet1.xml':sheet};
 return zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)])));
}
export function pdfInvoice(o){
 const lines=['BoloBill | Tax-free demo receipt','Invoice BB-'+o.id,o.date,'',...o.lines.map(p=>p.name+'   '+p.qty+' '+p.unit+' x INR '+(p.price/100).toFixed(2)+' = INR '+(p.amount/100).toFixed(2)), '', 'Total INR '+(o.total/100).toFixed(2)];
 const s='BT /F1 13 Tf 40 790 Td 20 TL '+lines.map(l=>'('+l+') Tj T*').join(' ')+' ET';
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+s.length+' >>\nstream\n'+s+'\nendstream'];
 let out='%PDF-1.4\n',offsets=[0];objs.forEach((obj,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});const pos=out.length;return out+'xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF';
}
