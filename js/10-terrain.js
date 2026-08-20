"use strict";
/* ═══ BLOC 10 — RENDU DU TERRAIN ═══
   10.1 mise à l'échelle · 10.2 sol · 10.3 cases · 10.4 couche dynamique */

const tC=document.createElement("canvas"),tX=tC.getContext("2d");
const dC=document.createElement("canvas"),dX=dC.getContext("2d");
/* 10.1 */
function fit(){
 const sd=document.querySelector(".side"),bd=$("board"),fw=$("fuelW");
 const pad=parseFloat(getComputedStyle(bd).padding)*2,fh=fw?fw.offsetHeight+8:0;
 const vw=(window.visualViewport&&visualViewport.width)||innerWidth;
 const vh=(window.visualViewport&&visualViewport.height)||innerHeight;
 const nar=vw<=840||vw/vh<1;
 const aw=nar?vw-24-pad:vw-(sd?sd.offsetWidth:0)-40-pad;
 const ah=nar?vh-(sd?sd.offsetHeight:0)-fh-34-pad:vh-24-pad-fh;
 const s=Math.max(190,Math.min(aw,ah)|0);
 VIEW=s;DPR=Math.min(devicePixelRatio||1,2);T=s/COLS;
 cv.width=Math.round(s*DPR);cv.height=Math.round(s*DPR);
 cv.style.width=s+"px";cv.style.height=s+"px";
 cx.setTransform(DPR,0,0,DPR,0,0);
 if(grid){renderTer();dDirty=true;}
 if(sn.length)draw(performance.now());}
let rf=0;const relay=()=>{cancelAnimationFrame(rf);rf=requestAnimationFrame(fit);};
/* 10.2 */
function floor(c,x,y){const px=x*T,py=y*T,v=cr(x,y,1);
 if(kind==="open"){
  c.fillStyle="rgb("+(26+v*14|0)+","+(78+v*24|0)+","+(42+v*16|0)+")";c.fillRect(px,py,T,T);
  c.strokeStyle="rgba(20,60,30,.35)";c.lineWidth=Math.max(1,T*.04);
  for(let i=0;i<3;i++){const bx=px+cr(x,y,10+i)*T,by=py+cr(x,y,20+i)*T;
   c.beginPath();c.moveTo(bx,by+T*.12);c.lineTo(bx-T*.015,by-T*.08);c.stroke();}
  c.strokeStyle="rgba(0,0,0,.05)";c.lineWidth=1;c.strokeRect(px+.5,py+.5,T-1,T-1);return;}
 c.fillStyle="rgb("+(17+v*9|0)+","+(27+v*11|0)+","+(45+v*13|0)+")";c.fillRect(px,py,T,T);
 c.fillStyle="rgba(255,255,255,.03)";
 for(let i=0;i<3;i++)c.fillRect(px+cr(x,y,10+i)*T*.85,py+cr(x,y,20+i)*T*.85,
  Math.max(1,T*.05),Math.max(1,T*.05));
 c.strokeStyle="rgba(148,163,184,.045)";c.lineWidth=1;c.strokeRect(px+.5,py+.5,T-1,T-1);}
/* 10.3 */
function cell(c,x,y,t){const px=x*T,py=y*T,s=T,v=cr(x,y,3);
 c.save();c.beginPath();c.rect(px,py,s,s);c.clip();
 if(t===WALL){const g=c.createLinearGradient(px,py,px+s,py+s);
  g.addColorStop(0,"hsl(214,12%,"+(33+v*9|0)+"%)");
  g.addColorStop(.5,"hsl(214,13%,"+(25+v*6|0)+"%)");
  g.addColorStop(1,"hsl(214,16%,"+(17+v*5|0)+"%)");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  const bh=s/3;c.strokeStyle="rgba(8,12,20,.6)";c.lineWidth=Math.max(1,s*.045);
  for(let r=1;r<3;r++){c.beginPath();c.moveTo(px,py+r*bh);c.lineTo(px+s,py+r*bh);c.stroke();}
  for(let r=0;r<3;r++){const o=(r%2?.5:0)*s;
   c.beginPath();c.moveTo(px+o,py+r*bh);c.lineTo(px+o,py+(r+1)*bh);c.stroke();}
  c.fillStyle="rgba(255,255,255,.13)";c.fillRect(px,py,s,Math.max(1,s*.07));
  c.fillStyle="rgba(0,0,0,.36)";c.fillRect(px,py+s-Math.max(1,s*.09),s,Math.max(1,s*.09));}
 else if(t===SAND){const g=c.createLinearGradient(px,py,px,py+s);
  g.addColorStop(0,"hsl("+(38+v*6|0)+",60%,"+(72+v*6|0)+"%)");
  g.addColorStop(1,"hsl("+(32+v*5|0)+",52%,"+(55+v*5|0)+"%)");
  c.fillStyle=g;c.fillRect(px,py,s,s);c.fillStyle="rgba(120,80,30,.33)";
  for(let i=0;i<7;i++)c.fillRect(px+cr(x,y,70+i)*s,py+cr(x,y,80+i)*s,
   Math.max(1,s*.045),Math.max(1,s*.045));}
 else if(t===WATER){const g=c.createLinearGradient(px,py,px+s,py+s);
  g.addColorStop(0,"#1b4f72");g.addColorStop(.5,"#154360");g.addColorStop(1,"#0b2942");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  c.strokeStyle="rgba(255,255,255,.12)";c.lineWidth=Math.max(1,s*.04);
  for(let i=0;i<2;i++){const oy=py+s*(.3+i*.35+cr(x,y,50+i)*.15);
   c.beginPath();c.moveTo(px,oy);c.quadraticCurveTo(px+s*.5,oy-s*.12,px+s,oy);c.stroke();}}
 else if(t===LAVA){c.fillStyle="#3a1108";c.fillRect(px,py,s,s);
  const g=c.createRadialGradient(px+s*(.4+v*.2),py+s*(.4+v*.2),s*.05,px+s/2,py+s/2,s*.85);
  g.addColorStop(0,"#fff1a6");g.addColorStop(.35,"#ffb020");
  g.addColorStop(.7,"#e2543a");g.addColorStop(1,"#6b1a0d");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  c.strokeStyle="rgba(255,214,120,.78)";c.lineWidth=Math.max(1,s*.06);
  c.beginPath();c.moveTo(px,py+s*(.3+v*.4));
  c.lineTo(px+s*.45,py+s*(.45+cr(x,y,11)*.2));
  c.lineTo(px+s,py+s*(.25+cr(x,y,12)*.5));c.stroke();}
 else if(t===ICE){const g=c.createLinearGradient(px,py,px+s,py+s);
  g.addColorStop(0,"hsl(196,80%,"+(86+v*6|0)+"%)");
  g.addColorStop(1,"hsl(202,62%,"+(63+v*8|0)+"%)");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=Math.max(1,s*.05);
  c.beginPath();c.moveTo(px+s*.12,py+s*.8);c.lineTo(px+s*.5,py+s*.2);c.stroke();}
 else if(t===BOOST){const g=c.createRadialGradient(px+s/2,py+s/2,s*.05,px+s/2,py+s/2,s*.55);
  g.addColorStop(0,"#5eead4");g.addColorStop(.6,"#0f9b7e");g.addColorStop(1,"#0a5c4a");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=Math.max(1,s*.028);
  for(let i=1;i<4;i++){c.beginPath();c.moveTo(px+s*i/4,py+s*.08);c.lineTo(px+s*i/4,py+s*.92);c.stroke();
   c.beginPath();c.moveTo(px+s*.08,py+s*i/4);c.lineTo(px+s*.92,py+s*i/4);c.stroke();}
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=Math.max(2,s*.09);
  c.strokeRect(px+s*.04,py+s*.04,s*.92,s*.92);
  c.fillStyle="rgba(224,255,245,.9)";
  for(let k=0;k<2;k++){const o=(k-.5)*s*.3;c.beginPath();
   c.moveTo(px+s/2+o,py+s*.26);c.lineTo(px+s/2+o+s*.11,py+s*.48);
   c.lineTo(px+s/2+o+s*.04,py+s*.48);c.lineTo(px+s/2+o+s*.04,py+s*.72);
   c.lineTo(px+s/2+o-s*.04,py+s*.72);c.lineTo(px+s/2+o-s*.04,py+s*.48);
   c.lineTo(px+s/2+o-s*.11,py+s*.48);c.closePath();c.fill();}}
 else if(t===UPDR){const g=c.createLinearGradient(px,py,px,py+s);
  g.addColorStop(0,"#dff6ff");g.addColorStop(1,"#89c9e8");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=Math.max(1,s*.06);
  for(let k=0;k<3;k++){const ox=px+s*(.25+k*.25);c.beginPath();
   c.moveTo(ox,py+s*.85-k*2);c.lineTo(ox,py+s*.25);c.lineTo(ox-s*.08,py+s*.4);
   c.moveTo(ox,py+s*.25);c.lineTo(ox+s*.08,py+s*.4);c.stroke();}}
 else if(t===POIS){const g=c.createRadialGradient(px+s*.38,py+s*.36,s*.05,px+s/2,py+s/2,s*.85);
  g.addColorStop(0,"#c9a2ff");g.addColorStop(.6,"#7c3aed");g.addColorStop(1,"#3b0d70");
  c.fillStyle=g;c.fillRect(px,py,s,s);
  for(let i=0;i<5;i++){const a=px+cr(x,y,160+i)*s,b=py+cr(x,y,170+i)*s,
   r=s*(.05+cr(x,y,180+i)*.1);
   c.fillStyle="rgba(236,214,255,.55)";c.beginPath();c.arc(a,b,r,0,7);c.fill();}}
 c.restore();}
function renderTer(){
 tC.width=Math.round(VIEW*DPR);tC.height=Math.round(VIEW*DPR);
 const c=tX;c.setTransform(DPR,0,0,DPR,0,0);
 const g=c.createLinearGradient(0,0,VIEW,VIEW);
 g.addColorStop(0,"#0a1322");g.addColorStop(1,"#070e1a");
 c.fillStyle=g;c.fillRect(0,0,VIEW,VIEW);
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  const t=grid[ix(x,y)];t===NONE?floor(c,x,y):cell(c,x,y,t);}
 const v=c.createRadialGradient(VIEW/2,VIEW/2,VIEW*.34,VIEW/2,VIEW/2,VIEW*.78);
 v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.4)");
 c.fillStyle=v;c.fillRect(0,0,VIEW,VIEW);}
/* 10.4 */
function renderDyn(){
 dC.width=Math.round(VIEW*DPR);dC.height=Math.round(VIEW*DPR);
 const c=dX;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VIEW,VIEW);
 dyn.forEach((v,k)=>{const x=k%COLS,y=(k-x)/COLS;v.t===NONE?floor(c,x,y):cell(c,x,y,v.t);});
 dDirty=false;}
function drawWaterAnim(now){if(kind!=="islands")return;
 cx.save();cx.globalCompositeOperation="lighter";
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  if(grid[ix(x,y)]!==WATER)continue;
  const sh=(Math.sin(now/900+x*.6+y*.4)+1)/2;
  cx.globalAlpha=.04+sh*.07;cx.fillStyle="#7ec8e3";cx.fillRect(x*T,y*T,T,T);}
 cx.restore();}
