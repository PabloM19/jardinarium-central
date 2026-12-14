import { dimensions, isDigital } from './data.js';
import { renderPoster } from './poster.js';

function saveFile(url,name) {
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  document.body.append(a);
  a.click();
  a.remove();
}
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'carteleria';

let pdfLibrary;
function loadPDF() {
  pdfLibrary ??= new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='vendor/jspdf.umd.min.js';
    script.onload=()=>resolve(globalThis.jspdf.jsPDF);
    script.onerror=()=>{pdfLibrary=undefined;reject(new Error('No se pudo abrir el exportador PDF.'));};
    document.head.append(script);
  });
  return pdfLibrary;
}
async function buildPDF(d,pieces,brand,progress) {
  const PDF=await loadPDF();
  const format=dimensions(d);
  const orientation=format[0]>=format[1]?'landscape':'portrait';
  const pdf=new PDF({unit:'mm',format,orientation,compress:true});
  for (const [index,piece] of pieces.entries()) {
    progress(index+1,pieces.length);
    const canvas=await renderPoster(d,piece,brand,{resolution:Math.min(3600,Math.max(1400,Math.round(Math.max(...format)*8)))});
    if (index>0) pdf.addPage(format,orientation);
    pdf.addImage(canvas.toDataURL('image/jpeg',.95),'JPEG',0,0,...format);
    canvas.width=1;
  }
  return pdf;
}
export async function exportPDF(d,pieces,brand,file,progress) {
  const pdf=await buildPDF(d,pieces,brand,progress);
  pdf.save(file);
}
export async function exportPrintEmail(d,pieces,brand,file,progress) {
  const pdf=await buildPDF(d,pieces,brand,progress);
  const [w,h]=dimensions(d);
  const copies=d.printCopies || 1;
  const pdf64=pdf.output('datauristring').split(',')[1];
  const body=`Hola Pablo,\n\n¿Nos puedes preparar un presupuesto para este material?\n\nGarden: ${brand.name}\nCentro: ${brand.center}\nMedidas: ${w} × ${h} mm\nPiezas distintas: ${pieces.length}\nCopias de cada pieza: ${copies}\n\nGracias.`;
  const text64=Array.from(new TextEncoder().encode(body),byte=>String.fromCharCode(byte)).join('');
  const lines=encoded=>encoded.match(/.{1,76}/g).join('\r\n');
  const boundary='green-digital-'+crypto.randomUUID();
  const email=[
    'X-Unsent: 1','To: pablo@zerion.es','Subject: Presupuesto de impresion - Green Digital',
    'MIME-Version: 1.0',`Content-Type: multipart/mixed; boundary="${boundary}"`,'',
    '--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',lines(btoa(text64)),
    '--'+boundary,'Content-Type: application/pdf','Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${slug(d.title)}.pdf"`,'',lines(pdf64),'--'+boundary+'--',''
  ].join('\r\n');
  const url=URL.createObjectURL(new Blob([email],{type:'message/rfc822'}));
  saveFile(url,file);
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function exportPNG(d,p,brand,file) {
  const resolution=isDigital(d)?Math.max(...dimensions(d)):2000;
  const canvas=await renderPoster(d,p,brand,{resolution});
  const blob=await new Promise(resolve=>canvas.toBlob(resolve));
  if (!blob) throw new Error('No se pudo preparar el PNG.');
  const url=URL.createObjectURL(blob);
  saveFile(url,file);
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
