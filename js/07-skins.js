"use strict";
/* ═══ BLOC 7 — COULEURS & SKINS ═══
   7.1 nuances · 7.2 catalogue · 7.3 import · 7.4 modèle · 7.5 aperçu */

/* 7.1 */
function shades(h){const n=parseInt(h.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;
 const hx=v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0");
 return{cA:h,cB:"#"+hx(r*.45)+hx(g*.45)+hx(b*.45),
        cC:"#"+hx(r+(255-r)*.45)+hx(g+(255-g)*.45)+hx(b+(255-b)*.45)};}
function applyColors(){COL.green=$("cG").value;COL.pink=$("cP").value;
 const g=shades(COL.green),p=shades(COL.pink);
 document.documentElement.style.setProperty("--gcol",COL.green);
 document.documentElement.style.setProperty("--pcol",COL.pink);
 $("fiG").style.background="linear-gradient(90deg,"+g.cB+","+g.cC+")";
 $("fiP").style.background="linear-gradient(90deg,"+p.cB+","+p.cC+")";
 if(sn[0])Object.assign(sn[0],g);if(sn[1])Object.assign(sn[1],p);renderPreview();}
/* 7.2 */
const SKINS=[{id:"none",name:"Défaut (vectoriel)",src:null}];
const simg={},skin={green:null,pink:null};
function initSkins(){SKINS.forEach(d=>{if(!d.src)return;const i=new Image();i.src=d.src;simg[d.id]=i;});
 ["skG","skP"].forEach(s=>{$(s).innerHTML=SKINS.map(d=>'<option value="'+d.id+'">'+d.name+'</option>').join("");});
 applySkin();}
function applySkin(){skin.green=simg[$("skG").value]||null;skin.pink=simg[$("skP").value]||null;renderPreview();}
/* 7.3 */
function fitDraw(c,src,dx,dy,dw,dh){const r=Math.min(dw/src.width,dh/src.height),
 w=src.width*r,h=src.height*r;c.drawImage(src,dx+(dw-w)/2,dy+(dh-h)/2,w,h);}
function normalizeSkin(img){
 const C=document.createElement("canvas");C.width=768;C.height=256;const c=C.getContext("2d");
 const ar=img.width/img.height;
 if(ar>2.4&&ar<3.6){const cw=img.width/3;
  for(let i=0;i<3;i++){const t=document.createElement("canvas");t.width=cw;t.height=img.height;
   t.getContext("2d").drawImage(img,-i*cw,0);fitDraw(c,t,i*256,0,256,256);}}
 else for(let i=0;i<3;i++)fitDraw(c,img,i*256,0,256,256);
 return C.toDataURL("image/png");}
function uploadSkin(file,key){const fr=new FileReader();
 fr.onload=()=>{const img=new Image();
  img.onload=()=>{const data=normalizeSkin(img);
   try{localStorage.setItem("splitSnake.customSkin."+key,data);}catch(e){}
   const im=new Image();
   im.onload=()=>{simg["custom_"+key]=im;const sel=$(key==="green"?"skG":"skP");
    if(![...sel.options].some(o=>o.value==="custom_"+key)){
     const o=document.createElement("option");o.value="custom_"+key;o.textContent="Importé";sel.appendChild(o);}
    sel.value="custom_"+key;applySkin();};
   im.src=data;};
  img.src=fr.result;};
 fr.readAsDataURL(file);}
function loadCustomSkins(){["green","pink"].forEach(key=>{
 const data=localStorage.getItem("splitSnake.customSkin."+key);if(!data)return;
 const im=new Image();
 im.onload=()=>{simg["custom_"+key]=im;const sel=$(key==="green"?"skG":"skP");
  const o=document.createElement("option");o.value="custom_"+key;o.textContent="Importé";sel.appendChild(o);};
 im.src=data;});}
/* 7.4 */
function dlTpl(){const C=document.createElement("canvas");C.width=768;C.height=256;const c=C.getContext("2d");
 const n=["TÊTE (vers la droite)","CORPS","QUEUE"];
 for(let i=0;i<3;i++){const x=i*256;
  c.fillStyle=i%2?"#111c33":"#132038";c.fillRect(x,0,256,256);
  c.strokeStyle="rgba(255,255,255,.25)";c.lineWidth=3;c.strokeRect(x+2,2,252,252);
  c.fillStyle="rgba(229,231,235,.25)";c.font="bold 15px sans-serif";c.textAlign="center";
  c.fillText(n[i],x+128,240);}
 const a=document.createElement("a");a.download="snake-skin-template.png";a.href=C.toDataURL();a.click();}
/* 7.5 */
function renderPreview(){const pcv=$("prevCv");if(!pcv)return;const pcx=pcv.getContext("2d");
 const W=pcv.width,H=pcv.height;pcx.clearRect(0,0,W,H);pcx.fillStyle="#08101e";pcx.fillRect(0,0,W,H);
 const n=7,t=28,cyy=H/2;
 const one=(ox,key,hex)=>{const sh=shades(hex),img=simg[$(key==="green"?"skG":"skP").value]||null;
  const pts=[];for(let i=0;i<n;i++)pts.push({x:ox+(n-1-i)*t*.78,y:cyy+Math.sin(i*.8)*5});
  if(img&&img.complete&&img.width){const cw=img.width/3;
   for(let i=n-1;i>=0;i--){let c=1;if(i===0)c=0;else if(i===n-1)c=2;
    const p=pts[i],q=pts[i-1]||{x:p.x-1,y:p.y},ang=Math.atan2(q.y-p.y,q.x-p.x);
    pcx.save();pcx.translate(p.x,p.y);pcx.rotate(ang);
    pcx.drawImage(img,c*cw,0,cw,img.height,-t/2,-t/2,t,t);pcx.restore();}}
  else{pcx.save();pcx.lineCap="round";pcx.lineJoin="round";
   pcx.lineWidth=t*.72;pcx.strokeStyle=sh.cB;pcx.beginPath();
   pts.forEach((p,i)=>i?pcx.lineTo(p.x,p.y):pcx.moveTo(p.x,p.y));pcx.stroke();
   pcx.lineWidth=t*.52;pcx.strokeStyle=sh.cA;pcx.beginPath();
   pts.forEach((p,i)=>i?pcx.lineTo(p.x,p.y):pcx.moveTo(p.x,p.y));pcx.stroke();
   const hr=t*.4,hg=pcx.createRadialGradient(pts[0].x-hr*.3,pts[0].y-hr*.3,0,pts[0].x,pts[0].y,hr);
   hg.addColorStop(0,sh.cC);hg.addColorStop(1,sh.cB);pcx.fillStyle=hg;
   pcx.beginPath();pcx.arc(pts[0].x,pts[0].y,hr,0,7);pcx.fill();pcx.restore();}};
 one(t*.7,"green",$("cG").value);one(W/2+t*.7,"pink",$("cP").value);}
