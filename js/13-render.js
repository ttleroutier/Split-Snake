"use strict";
/* ═══ BLOC 13 — RENDU ═══
   13.1 squelette lissé · 13.2 décor & effets · 13.3 serpent · 13.4 scène */

/* 13.1 */
function chain(s,now){
 const f=s.moveDur>0?Math.min(1,(now-(s.lastMoveAt||now))/s.moveDur):1;
 const h=s.b[0],p=(s.prevB&&s.prevB[0])||h;
 const raw=[{x:p.x+(h.x-p.x)*f,y:p.y+(h.y-p.y)*f}];
 for(let i=1;i<s.b.length;i++)raw.push({x:s.b[i].x,y:s.b[i].y});
 if(raw.length<2)raw.push({x:h.x,y:h.y});
 const out=[raw[0]];
 for(let i=1;i<raw.length-1;i++){
  const a=raw[i-1],b=raw[i],c=raw[i+1];
  const v1={x:a.x-b.x,y:a.y-b.y},v2={x:c.x-b.x,y:c.y-b.y};
  const l1=Math.hypot(v1.x,v1.y)||1,l2=Math.hypot(v2.x,v2.y)||1;
  if(Math.abs(v1.x*v2.y-v1.y*v2.x)<1e-6){out.push(b);continue;}
  const r=Math.min(CORNER,l1/2,l2/2);
  const p1={x:b.x+v1.x/l1*r,y:b.y+v1.y/l1*r};
  const p2={x:b.x+v2.x/l2*r,y:b.y+v2.y/l2*r};
  out.push(p1);
  for(let k=1;k<ARCSEG;k++){const t=k/ARCSEG,u=1-t;
   out.push({x:u*u*p1.x+2*u*t*b.x+t*t*p2.x,y:u*u*p1.y+2*u*t*b.y+t*t*p2.y});}
  out.push(p2);}
 out.push(raw[raw.length-1]);
 return out;}
function computeVisual(s,now){
 const rp=chain(s,now);let total=0;const cum=[0];
 for(let i=0;i<rp.length-1;i++){
  total+=Math.hypot(rp[i+1].x-rp[i].x,rp[i+1].y-rp[i].y);cum.push(total);}
 const n=s.b.length,sp=n>1?Math.min(1,total/(n-1)):1;
 const sample=dist=>{
  if(dist<=0)return rp[0];
  if(dist>=total)return rp[rp.length-1];
  let lo=0,hi=cum.length-1;
  while(lo<hi-1){const m=(lo+hi)>>1;if(cum[m]<=dist)lo=m;else hi=m;}
  const a=rp[lo],b=rp[lo+1],d=cum[lo+1]-cum[lo],t=d?(dist-cum[lo])/d:0;
  return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};};
 s.pts=[];for(let i=0;i<n;i++)s.pts.push(sample(i*sp));
 if(s.pts.length>1){const a=s.pts[0],b=s.pts[1];
  s.ang=lerpAng(s.ang,Math.atan2(a.y-b.y,a.x-b.x),HEAD_EASE);}}
function gpos(s,i){return(s.pts&&s.pts[i])||s.b[i];}
const segX=(s,i)=>gpos(s,i).x*T+T/2;
const segY=(s,i,now)=>gpos(s,i).y*T+T/2-s.curH[i]*(T*.62)-Math.sin(now/300+i*.5)*2*s.curH[i];
function smoothPath(s,now,off){
 const p=[];for(let i=0;i<s.b.length;i++)p.push({x:segX(s,i),y:segY(s,i,now)+off});
 cx.beginPath();if(!p.length)return;
 cx.moveTo(p[0].x,p[0].y);
 if(p.length<3){for(let i=1;i<p.length;i++)cx.lineTo(p[i].x,p[i].y);return;}
 for(let i=0;i<p.length-1;i++){
  const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
  cx.bezierCurveTo(p1.x+(p2.x-p0.x)/6,p1.y+(p2.y-p0.y)/6,
                   p2.x-(p3.x-p1.x)/6,p2.y-(p3.y-p1.y)/6,p2.x,p2.y);}}
/* 13.2 */
function glow(now){if(!lava.length)return;
 const a=.16+Math.sin(now/380)*.1;
 cx.save();cx.globalCompositeOperation="lighter";cx.globalAlpha=Math.max(0,a);
 cx.fillStyle="#ff7a18";
 for(const c of lava)cx.fillRect(c.x*T,c.y*T,T,T);
 cx.restore();}
function dWarn(now){cx.save();
 for(const w of warns){
  cx.globalAlpha=.3+.55*Math.abs(Math.sin(now/90));
  cx.strokeStyle=w.crush?"#ff1744":"#ff5a2b";
  cx.lineWidth=Math.max(1.5,T*(w.crush?.14:.1));
  cx.strokeRect(w.x*T+2,w.y*T+2,T-4,T-4);}
 cx.restore();}
function dFood(now){if(!food)return;
 const a=food.x*T+T/2,base=food.y*T+T/2;
 const b=food.aerial?base-T*.5-Math.sin(now/500)*3:base;
 const pp=1+Math.sin(now/400)*.12,r=T*.28*pp,coco=kind==="islands";
 cx.save();
 cx.shadowColor=food.aerial?"rgba(125,211,252,.7)":(coco?"rgba(60,40,20,.55)":"rgba(251,146,60,.6)");
 cx.shadowBlur=15*pp;
 const g=cx.createRadialGradient(a-r*.3,b-r*.3,r*.1,a,b,r);
 if(coco){g.addColorStop(0,"#8b5a2b");g.addColorStop(.6,"#5c3a1e");g.addColorStop(1,"#2e1b0e");}
 else if(food.aerial){g.addColorStop(0,"#e0f2fe");g.addColorStop(.5,"#38bdf8");g.addColorStop(1,"#0369a1");}
 else{g.addColorStop(0,"#fde68a");g.addColorStop(.5,"#f97316");g.addColorStop(1,"#c2410c");}
 cx.fillStyle=g;cx.beginPath();cx.arc(a,b,r,0,7);cx.fill();cx.shadowBlur=0;
 if(coco){cx.fillStyle="rgba(20,10,5,.65)";
  [[-.3,-.2],[.3,-.2],[0,.3]].forEach(o=>{
   cx.beginPath();cx.arc(a+o[0]*r,b+o[1]*r,r*.13,0,7);cx.fill();});}
 if(food.aerial){cx.fillStyle="rgba(255,255,255,.62)";
  cx.beginPath();cx.ellipse(a-r*.9,b,r*.55,r*.3,.3,0,7);cx.fill();
  cx.beginPath();cx.ellipse(a+r*.9,b,r*.55,r*.3,-.3,0,7);cx.fill();
  cx.strokeStyle="rgba(125,211,252,.35)";cx.setLineDash([3,4]);cx.lineWidth=1;
  cx.beginPath();cx.moveTo(a,b+r);cx.lineTo(a,base+T*.3);cx.stroke();cx.setLineDash([]);}
 if(now<sunUntil){const prog=1-(sunUntil-now)/SUN_MS;
  cx.save();cx.globalCompositeOperation="lighter";
  cx.globalAlpha=.85*Math.sin(Math.PI*Math.min(1,prog));
  const gg=cx.createRadialGradient(a,b,0,a,b,r*2);
  gg.addColorStop(0,"rgba(255,255,255,.95)");gg.addColorStop(1,"rgba(255,255,255,0)");
  cx.fillStyle=gg;cx.beginPath();cx.arc(a,b,r*2,0,7);cx.fill();cx.restore();}
 cx.restore();}
/* 13.3 */
function drawScales(s,now){cx.save();
 for(let i=1;i<s.b.length-1;i++){
  const x=segX(s,i),y=segY(s,i,now);
  const ang=Math.atan2(segY(s,i+1,now)-segY(s,i-1,now),segX(s,i+1)-segX(s,i-1));
  cx.save();cx.translate(x,y);cx.rotate(ang);
  cx.fillStyle="rgba(255,255,255,.09)";cx.beginPath();
  cx.moveTo(0,-T*.13);cx.lineTo(T*.11,0);cx.lineTo(0,T*.13);cx.lineTo(-T*.11,0);
  cx.closePath();cx.fill();
  cx.strokeStyle="rgba(0,0,0,.07)";cx.lineWidth=1;cx.stroke();cx.restore();}
 cx.restore();}
function eyes(hx,hy,hr,ang,col){
 const fx=Math.cos(ang),fy=Math.sin(ang),px=-fy,py=fx;
 const off=hr*.42,fwd=hr*.2,r=Math.max(1.5,hr*.28);
 [1,-1].forEach(sg=>{
  const a=hx+fx*fwd+px*off*sg,b=hy+fy*fwd+py*off*sg;
  cx.fillStyle="#fff";cx.beginPath();cx.arc(a,b,r,0,7);cx.fill();
  cx.fillStyle=col;cx.beginPath();cx.arc(a+fx*r*.18,b+fy*r*.18,r*.55,0,7);cx.fill();
  cx.fillStyle="#0f172a";cx.beginPath();cx.arc(a+fx*r*.24,b+fy*r*.24,r*.3,0,7);cx.fill();});
 const nx=hx+fx*hr*.72,ny=hy+fy*hr*.72;
 cx.fillStyle="rgba(0,0,0,.28)";
 cx.beginPath();cx.arc(nx+px*hr*.16,ny+py*hr*.16,hr*.06,0,7);cx.fill();
 cx.beginPath();cx.arc(nx-px*hr*.16,ny-py*hr*.16,hr*.06,0,7);cx.fill();}
function dShadow(s){cx.save();cx.fillStyle="#000";
 for(let i=0;i<s.b.length;i++){
  const hf=s.curH[i];if(hf<=.03)continue;
  const g=gpos(s,i);cx.globalAlpha=.18*(1-hf*.6);
  cx.beginPath();cx.ellipse(g.x*T+T/2+3,g.y*T+T/2+5,T*.36,T*.2,0,0,7);cx.fill();}
 cx.restore();}
function dCloud(s,now){cx.save();cx.fillStyle="#c7d2fe";
 for(let i=0;i<s.b.length;i++){
  const hf=s.curH[i];if(hf<=.2)continue;
  const g=gpos(s,i),a=g.x*T+T/2,b=g.y*T+T/2+T*.55;
  const dr=Math.sin(now/450+i*.8)*T*.12,bo=Math.cos(now/380+i*1.3)*T*.05;
  cx.globalAlpha=.38*hf;
  [[0,0,.32],[-.26,.05,.22],[.26,.05,.22],[-.1,-.12,.18],[.14,-.1,.2]].forEach((o,k)=>{
   const j=cr(i,k,7)*.15-.075;
   cx.beginPath();cx.arc(a+dr+o[0]*T,b+bo+o[1]*T+j*T,T*(o[2]+j*.3),0,7);cx.fill();});}
 cx.restore();}
function alp(s,now){if(!s.up)return 1;
 if(s.fuel<=1000)return .3+.7*(Math.sin(now/80*Math.PI)+1)/2;
 if(s.fuel<=3000)return .5+.5*(Math.sin(now/180*Math.PI)+1)/2;
 return .75+.25*(Math.sin(now/400*Math.PI)+1)/2;}
function dSkin(s,img,al,now){
 const cw=img.width/3,ch=img.height,z=T*1.05,B=s.b;
 cx.save();cx.globalAlpha=al;
 for(let i=B.length-1;i>=0;i--){
  const a=segX(s,i),b=segY(s,i,now);
  let c=1,ang;
  if(i===0){c=0;ang=s.ang;}
  else{ang=Math.atan2(segY(s,i-1,now)-b,segX(s,i-1)-a);c=(i===B.length-1)?2:1;}
  cx.save();cx.translate(a,b);cx.rotate(ang);
  cx.drawImage(img,c*cw,0,cw,ch,-z/2,-z/2,z,z);cx.restore();}
 cx.restore();}
function dSnake(s,now){
 if(!s.alive||!s.b.length)return;
 const a=isAct(s),al=alp(s,now)*(a?1:.62),img=skin[s.key];
 if(img&&img.complete&&img.width)dSkin(s,img,al,now);
 else{
  cx.save();cx.globalAlpha=al;cx.lineCap="round";cx.lineJoin="round";
  cx.lineWidth=T*.86;cx.strokeStyle=s.cB;cx.shadowColor=s.cA;cx.shadowBlur=9+s.curH[0]*14;
  smoothPath(s,now,0);cx.stroke();cx.shadowBlur=0;
  cx.lineWidth=T*.66;cx.strokeStyle=s.cA;smoothPath(s,now,0);cx.stroke();
  cx.lineWidth=T*.16;cx.strokeStyle="rgba(255,255,255,.22)";smoothPath(s,now,-T*.12);cx.stroke();
  cx.restore();
  drawScales(s,now);
  cx.save();cx.globalAlpha=al;
  const hx=segX(s,0),hy=segY(s,0,now),hr=T*.47;
  const hg=cx.createRadialGradient(hx-hr*.25,hy-hr*.25,0,hx,hy,hr);
  hg.addColorStop(0,s.cC);hg.addColorStop(1,s.cB);
  cx.fillStyle=hg;cx.beginPath();cx.arc(hx,hy,hr,0,7);cx.fill();
  eyes(hx,hy,hr,s.ang,s.cA);cx.restore();}
 const hx=segX(s,0),hy=segY(s,0,now),hr=T*.47;
 cx.save();cx.globalAlpha=al;
 if(sn.length>1&&a){cx.strokeStyle=s.cA;cx.lineWidth=2.5;cx.globalAlpha=.45;
  cx.beginPath();cx.arc(hx,hy,hr+4+Math.sin(now/180)*3,0,7);cx.stroke();}
 if(sn.length>1&&!a){cx.fillStyle="rgba(255,255,255,.75)";
  cx.font="bold "+Math.max(9,T*.32)+"px sans-serif";
  cx.textAlign="center";cx.textBaseline="middle";cx.fillText("¼×",hx,hy-T*.75);}
 cx.restore();}
/* 13.4 */
function draw(now){
 for(const s of sn)if(s.alive)computeVisual(s,now);
 cx.save();
 if(shkT>now){const m=shkM*((shkT-now)/shkD);
  cx.translate((Math.random()-.5)*m,(Math.random()-.5)*m);}
 cx.clearRect(-24,-24,VIEW+48,VIEW+48);
 cx.drawImage(tC,0,0,VIEW,VIEW);
 if(surv){if(dDirty)renderDyn();cx.drawImage(dC,0,0,VIEW,VIEW);}
 drawWaterAnim(now);glow(now);
 if(surv)dWarn(now);
 dFood(now);
 for(const s of sn)if(s.alive)dShadow(s);
 for(const s of sn)if(s.alive)dCloud(s,now);
 for(const s of sn)if(s.alive)dSnake(s,now);
 if(surv){
  cx.save();
  for(const e of emb){cx.globalAlpha=Math.max(0,e.l)*.85;
   cx.fillStyle=e.l>.5?"#ffd166":"#ff6b35";
   cx.beginPath();cx.arc(e.x,e.y,Math.max(1,T*.07*e.l),0,7);cx.fill();}
  cx.globalAlpha=.16;cx.fillStyle="#94a3b8";
  for(const a of ash){cx.beginPath();cx.arc(a.x*VIEW,a.y*VIEW,a.r*VIEW,0,7);cx.fill();}
  cx.restore();
  const k=phase==="play"?Math.min(1,(now-t0)/SURV):0,h=Math.max(5,T*.26);
  cx.fillStyle="rgba(2,6,23,.55)";cx.fillRect(0,0,VIEW,h);
  const g=cx.createLinearGradient(0,0,VIEW,0);
  g.addColorStop(0,"#22c55e");g.addColorStop(.6,"#eab308");g.addColorStop(1,"#ef4444");
  cx.fillStyle=g;cx.fillRect(0,0,VIEW*k,h);}
 cx.restore();}
