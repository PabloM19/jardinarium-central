import { defaultBrand } from './data.js';

const storageKey='gd-carteleria-local-v1';
export function readWorkspace() {
  const empty={brand:{...defaultBrand}, designs:[], assets:[], jobs:[], drafts:[], draft:null, style:'light'};
  try {
    const ws={...empty,...JSON.parse(localStorage.getItem(storageKey) || 'null')};
    if(ws.draft&&!ws.drafts.some(d=>d.id===ws.draft.id)) ws.drafts.unshift(ws.draft);
    return ws;
  }
  catch { return empty; }
}
export function writeWorkspace(workspace) {
  localStorage.setItem(storageKey,JSON.stringify(workspace));
}
export async function prepareImage(file,size) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>10*1024*1024) {
    throw Error('Usa un PNG, JPEG o WebP de hasta 10 MB.');
  }
  const bitmap=await createImageBitmap(file);
  const ratio=Math.min(1,size/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
  canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/webp',.81);
}
