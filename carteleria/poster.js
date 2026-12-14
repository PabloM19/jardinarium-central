import { dimensions, isQR, paths, webURL } from './data.js';

const images = new Map();
const image = src => {
  if (!src) return Promise.resolve(null);
  if (!images.has(src)) images.set(src,new Promise((resolve,reject)=>{
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('No se pudo cargar una imagen del cartel.'));
    element.src = src;
  }));
  return images.get(src);
};
const serif = '"Crimson Text", Georgia, serif';
const sans = 'Arial, sans-serif';
const font = (ctx,size,family=sans,weight=400) => { ctx.font = `${weight} ${size}px ${family}`; };

function textBlock(ctx,text,x,y,w,h,max,{family=sans,weight=400,color='#243224',min=max*.38,align='start'}={}) {
  if (!text) return;
  for (let size=max; size>=min; size-=Math.max(1,max*.025)) {
    font(ctx,size,family,weight);
    const lines=[];
    let line='';
    for (const word of text.split(/\s+/)) {
      if (ctx.measureText(word).width>w) { line=''; lines.length=0; break; }
      const next=line?line+' '+word:word;
      if (ctx.measureText(next).width>w) {lines.push(line);line=word;} else line=next;
    }
    if (line) lines.push(line);
    if (!lines.length || size*1.14*lines.length>h) continue;
    ctx.fillStyle=color;
    ctx.textBaseline='top';
    lines.forEach((value,i)=>{
      const offset=align==='center'?(w-ctx.measureText(value).width)/2:0;
      ctx.fillText(value,x+offset,y+i*size*1.14);
    });
    return lines.length*size*1.14;
  }
  throw new Error('Un texto no cabe en este formato. Acórtalo o elige un tamaño diferente.');
}
function symbol(ctx,key,x,y,size,color,weight=1.6) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/24,size/24);
  ctx.strokeStyle=color;
  ctx.lineWidth=weight;
  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.stroke(new Path2D(paths[key] || paths.sign));
  ctx.restore();
}
function contain(ctx,img,x,y,w,h) {
  if (!img) return;
  const scale=Math.min(w/img.width,h/img.height);
  ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
}
function rgb(hex) {
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
}
function onBrand(hex) {
  const values=rgb(hex).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return values[0]*.2126+values[1]*.7152+values[2]*.0722>.179?'#151913':'#fff';
}
function qr(ctx,d,x,y,size) {
  if (!isQR(d) || !webURL(d.url)) return;
  const data=globalThis.QRCode.create(webURL(d.url),{errorCorrectionLevel:'M'}).modules;
  const cell=Math.floor(size/(data.size+8));
  if (cell<1) throw Error('El enlace es demasiado largo para este QR.');
  ctx.fillStyle='#fff';
  ctx.fillRect(x,y,cell*(data.size+8),cell*(data.size+8));
  ctx.fillStyle='#101410';
  for(let row=0;row<data.size;row++) for(let col=0;col<data.size;col++) {
    if(data.get(row,col)) ctx.fillRect(x+(col+4)*cell,y+(row+4)*cell,cell,cell);
  }
}
function drawSign(ctx,d,p,photo,W,H,ink,accent,onAccent,m,s) {
  const horizontal=W/H>=1.12;
  const varSide=d.variantLayout===1;
  const top=m+H*.06;
  const mark=p.dir || (d.visual==='type'?'':p.symbol);
  if(d.style==='frame') {
    ctx.strokeStyle=accent;
    ctx.lineWidth=Math.max(1,s*.004);
    ctx.strokeRect(m*.48,m*.48,W-m*.96,H-m*.96);
    if(photo) contain(ctx,photo,W*.22,H*.11,W*.56,H*.27);
    else if(mark) drawMark(ctx,d,mark,(W-s*.24)/2,H*.13,s*.24,ink,accent,onAccent);
    const withGraphic=Boolean(mark||photo);
    textBlock(ctx,p.name,m,H*(withGraphic?.44:.31),W-2*m,H*.36,s*(horizontal?.28:.18),{family:serif,color:ink,align:'center'});
    return;
  }
  if (d.style==='stripe'&&horizontal&&(mark||photo)) {
    const panelW=W*(d.variantLayout===2?.37:.29);
    const right=p.dir==='right'||(!p.dir&&varSide);
    const panelX=right?W-panelW:0;
    const panelColor=d.variantLayout===2?tint(accent,.24):accent;
    const panelInk=onBrand(panelColor);
    ctx.fillStyle=panelColor;
    ctx.fillRect(panelX,0,panelW,H);
    if(photo)contain(ctx,photo,panelX+m,m,panelW-2*m,H-2*m);
    else {
      const iconSize=Math.min(panelW*.63,s*(p.dir?.39:.35));
      symbol(ctx,mark,panelX+(panelW-iconSize)/2,(H-iconSize)/2,iconSize,panelInk,p.dir?2.1:1.55);
    }
    textBlock(ctx,p.name,right?m:panelW+m,H*.26,W-panelW-2*m,H*.55,s*.28,{family:serif,color:ink});
    return;
  }
  if (d.style==='stripe') {
    ctx.fillStyle=accent;
    ctx.fillRect(0,0,W,H*.125);
  }
  if(d.style==='badge')d={...d,iconStyle:'medal'};
  const markSize=s*(p.dir ? .31 : .22);
  const graphic=photo || mark;
  let x=m,y=H*(horizontal?.32:.38),w=W-m*2,h=H*(horizontal?.47:.36);
  if (horizontal && graphic) {
    const reserved=W*(photo?.34:.24);
    const rightSide=p.dir==='right'||(!p.dir&&varSide);
    const gx=rightSide?W-m-reserved:m;
    if (photo) contain(ctx,photo,gx,top,reserved,H*.71);
    if (mark && !photo) drawMark(ctx,d,mark,gx+(reserved-markSize)/2,H*.34,markSize,ink,accent,onAccent);
    if (mark && photo) drawMark(ctx,d,mark,gx,H*.67,markSize*.55,ink,accent,onAccent);
    x=rightSide?m:m+reserved+s*.095;
    w=W-2*m-reserved-s*.095;
  } else if (graphic) {
    if (photo) {
      contain(ctx,photo,m,top,W-2*m,H*.28);
      if (p.dir) drawMark(ctx,d,mark,m,H*.42,markSize*.66,ink,accent,onAccent);
      y=H*(p.dir ? .57 : .49); h=H*.28;
    } else {
      drawMark(ctx,d,mark,m,H*.20,markSize,ink,accent,onAccent);
      y=H*.44;
    }
  } else {
    y=H*.29;
    h=H*.48;
  }
  textBlock(ctx,p.name,x,y,w,h,s*(horizontal?.28:.15),{family:d.style==='dark'?sans:serif,weight:d.style==='dark'?700:400,color:ink});
}
function tint(color,amount,base='#faf7ec') {
  const background=rgb(base), foreground=rgb(color);
  return '#'+foreground.map((c,i)=>Math.round((c*amount+background[i]*(1-amount))*255).toString(16).padStart(2,'0')).join('');
}
function campaignDates({start,end}) {
  const day=value=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
  if(start&&end)return `${day(start)} — ${day(end)}`;
  if(start)return 'Desde el '+day(start);
  if(end)return 'Hasta el '+day(end);
  return '';
}
export function priceText(price) {
  if(!price.trim()||!Number.isFinite(Number(price)))return '';
  const whole=Number.isInteger(Number(price));
  return new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:whole?0:2,maximumFractionDigits:2}).format(Number(price));
}
function twig(ctx,x,y,w,h,color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(w/100,h/100);
  ctx.lineWidth=1.25;
  ctx.strokeStyle=color;
  ctx.fillStyle=color;
  ctx.stroke(new Path2D('M19 93 Q45 69 55 42 Q61 23 64 6 M33 79Q20 59 13 54 M43 68Q60 64 81 53 M52 50Q39 39 29 28 M58 33Q72 27 82 16'));
  const leaves=[
    'M64 16Q57 5 66 0Q73 8 64 16', 'M81 18Q82 5 95 5Q94 15 81 18',
    'M29 30Q17 28 16 15Q29 19 29 30', 'M14 56Q2 54 1 43Q13 44 14 56',
    'M80 55Q85 42 100 44Q93 56 80 55', 'M43 69Q51 49 67 48Q62 65 43 69',
    'M54 49Q45 43 43 31Q56 36 54 49', 'M58 31Q56 24 48 18Q49 29 58 31'
  ];
  ctx.globalAlpha=.78;
  for(const leaf of leaves)ctx.fill(new Path2D(leaf));
  ctx.restore();
}
function drawCampaign(ctx,d,p,brand,photo,logo,W,H,accent,onAccent,s) {
  const landscape=W/H>1.16, dark=d.style==='dark', band=d.style==='stripe', notice=d.variant==='notice';
  const ink=dark?onAccent:'#22291c';
  const m=s*.085, bottom=H-m;
  const top=landscape?H*.14:H*.43;
  const artX=landscape?W*.62:m,artY=landscape?m:H*.06;
  const artW=landscape?W-artX-m:W-2*m,artH=landscape?H-2*m:H*.29;
  const copyW=landscape?artX-2*m:W-2*m;
  const price=notice?'':priceText(d.price);
  const dates=campaignDates(d);
  const datesY=bottom-H*.061;
  ctx.fillStyle=dark?accent:'#faf7ec';
  ctx.fillRect(0,0,W,H);
  ctx.fillStyle=photo?tint(accent,band?.23:.14):dark?tint(accent,.24):tint(accent,band?.88:.125);
  const curve=Math.min(artW*.5,artH*.8);
  ctx.beginPath();
  ctx.moveTo(artX,artY+curve);
  ctx.quadraticCurveTo(artX,artY,artX+artW*.5,artY);
  ctx.quadraticCurveTo(artX+artW,artY,artX+artW,artY+curve);
  ctx.lineTo(artX+artW,artY+artH);
  ctx.lineTo(artX,artY+artH);
  ctx.fill();
  if(photo) {
    contain(ctx,photo,artX+artW*.04,artY+artH*.04,artW*.92,artH*.92);
  } else {
    const twigW=Math.min(artW*.54,artH*.80);
    twig(ctx,artX+(artW-twigW)*.5,artY+artH*.10,twigW,artH*.79,(band&&!dark)?onAccent:accent);
  }
  const caption=notice?'AVISO DEL GARDEN':'PROMOCIÓN DEL GARDEN';
  const labelY=landscape?m*.6:H*.375;
  ctx.fillStyle=dark?onAccent:accent;
  ctx.fillRect(m,labelY+s*.029,s*.051,Math.max(1,s*.003));
  textBlock(ctx,caption,m+s*.075,labelY,copyW-s*.075,s*.09,s*.030,{weight:700,color:ink});
  const titleH=H*(landscape?.30:.168);
  const used=textBlock(ctx,p.name,m,top,copyW,titleH,s*(landscape?.207:.153),{family:serif,color:ink}) || 0;
  const detailsY=top+used+s*.023;
  const priceY=Math.min(bottom-H*(dates?.23:.17),detailsY+H*(d.message?.125:.055));
  const detailsBottom=price?priceY:dates?datesY:H-m*.8;
  const detailsH=Math.min(H*.20,detailsBottom-detailsY-s*.023);
  textBlock(ctx,d.message,m,detailsY,copyW,detailsH,s*.040,{color:ink});
  if(price) {
    const y=priceY;
    const numberSize=s*(landscape?.144:.132);
    if(band) {
      ctx.fillStyle=accent;
      ctx.fillRect(m,y-s*.014,copyW*.86,numberSize*1.24);
    }
    textBlock(ctx,price,m+(band?s*.025:0),y,copyW*.83,H*.17,numberSize,{color:band?onAccent:ink,weight:700});
  }
  if(dates)textBlock(ctx,dates,m,datesY,copyW,s*.06,s*.033,{color:ink});
  identity(ctx,brand,logo,m,H-m*.69,copyW,s,ink);
}
function identity(ctx,brand,logo,x,y,w,s,ink) {
  if(logo) contain(ctx,logo,x,y,s*.20,s*.058);
  else textBlock(ctx,brand.name,x,y,w,s*.059,s*.035,{color:ink,weight:700});
}
function drawMark(ctx,d,mark,x,y,size,ink,accent,onAccent) {
  const circle=d.iconStyle==='medal' && !['up','down','right','left'].includes(mark);
  if(circle) {
    ctx.fillStyle=d.style==='dark'?onAccent:accent;
    ctx.beginPath();ctx.arc(x+size/2,y+size/2,size*.5,0,Math.PI*2);ctx.fill();
    symbol(ctx,mark,x+size*.19,y+size*.19,size*.62,d.style==='dark'?accent:onAccent);
  } else {
    symbol(ctx,mark,x,y,size,ink,d.iconStyle==='strong'?2.45:1.55);
  }
}
function drawMaterial(ctx,d,p,photo,W,H,ink,m,s) {
  const hasQR=isQR(d)&&webURL(d.url);
  const landscape=W/H>1.16;
  const compact=d.size==='90 × 60 mm';
  const picture=photo&&!compact;
  const photoW=landscape?W*.32:W-m*2;
  const photoH=H*(landscape?.62:.30);
  if (picture) {
    const px=landscape?W-m-photoW:m;
    contain(ctx,photo,px,H*(landscape?.15:.12),photoW,photoH);
  }
  const price=priceText(d.price);
  const dates=d.start || d.end ? [d.start,d.end].filter(Boolean).map(formatDate).join(' – ') : '';
  const details=d.type==='plant'?[d.scientific,d.presentation,d.light,d.water]:
    d.type==='workshop'?[[formatDate(d.date),d.time].filter(Boolean).join(' · '),d.venue,d.message]:[d.message,dates];
  const titleY=picture&&!landscape?H*.44:H*.17;
  const w=W-m*2-(picture&&landscape?photoW+s*.055:0);
  const nameHeight=H*(compact?.24:.22);
  textBlock(ctx,p.name,m,titleY,w,nameHeight,s*(landscape?.21:.145),{family:d.style==='dark'?sans:serif,color:ink,weight:d.style==='dark'?700:400});
  let y=titleY+nameHeight+H*.012;
  const notes=compact?[d.presentation].filter(Boolean):details.filter(Boolean);
  const priceY=H*.79;
  const qrSize=s*.23;
  const notesWidth=hasQR&&titleY>H*.4?w-qrSize-s*.035:w;
  const noteH=Math.min(H*.10,Math.max(0,((price?priceY:H*.88)-y)/Math.max(1,notes.length)));
  for (const note of notes) {
    textBlock(ctx,note,m,y,notesWidth,noteH,s*(compact?.052:.041),{color:ink});
    y+=noteH;
  }
  if(price) textBlock(ctx,price,m,priceY,w,H*.105,s*.11,{weight:700,color:ink});
  if(hasQR) {
    const qx=W-m-qrSize;
    const qy=H-m-qrSize-s*.026;
    qr(ctx,d,qx,qy,qrSize);
  }
}
export function formatDate(value) {
  if(!value) return '';
  const [year,month,day]=value.split('-');
  return `${day}/${month}/${year}`;
}
export async function renderPoster(d,p,brand,{resolution=800}={}) {
  const [mmW,mmH]=dimensions(d);
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(mmW/Math.max(mmW,mmH)*resolution);
  canvas.height=Math.round(mmH/Math.max(mmW,mmH)*resolution);
  const W=canvas.width,H=canvas.height,s=Math.min(W,H),m=s*.085;
  const ctx=canvas.getContext('2d',{alpha:false});
  const dark=d.style==='dark',accent=brand.color,onAccent=onBrand(accent);
  const ink=dark?onAccent:'#22291c';
  const back=dark?accent:d.variantLayout===2?'#e8ebdf':'#f9f6ec';
  const [photo,logo]=await Promise.all([image(p.image),image(brand.logo),document.fonts.load('24px '+serif)]);
  if(d.type==='promo') {
    drawCampaign(ctx,d,p,brand,photo,logo,W,H,accent,onAccent,s);
    return canvas;
  }
  ctx.fillStyle=back;
  ctx.fillRect(0,0,W,H);
  if (d.type!=='sign' && d.style==='stripe') {
    ctx.fillStyle=accent;
    ctx.fillRect(0,0,W,H*.075);
  }
  if (d.type==='sign') drawSign(ctx,d,p,photo,W,H,ink,accent,onAccent,m,s);
  else drawMaterial(ctx,d,p,photo,W,H,ink,m,s);
  ctx.fillStyle=ink;
  ctx.globalAlpha=.35;
  ctx.fillRect(m,H-m*.88,W-2*m,Math.max(1,s*.002));
  ctx.globalAlpha=1;
  identity(ctx,brand,logo,m,H-m*.72,W-2*m,s,ink);
  return canvas;
}
