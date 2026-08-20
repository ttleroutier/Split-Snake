"use strict";
/* ═══ BLOC 6 — FOND ANIMÉ ═══
   6.1 canvas · 6.2 simulation · 6.3 rendu */

const bgCv=$("bgCv"),bgCx=bgCv.getContext("2d");let bgSnakes=[],bgFruits=[];
function bgResize(){bgCv.width=innerWidth;bgCv.height=innerHeight;}
function bgInit(){bgResize();bgSnakes=[];
 for(let i=0;i<16;i++)bgSnakes.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,
  ang:Math.random()*6.28,len:10+Math.random()*8,hue:150+Math.random()*160,trail:[],speed:.5+Math.random()*.6});
 bgFruits=[];for(let i=0;i<11;i++)bgFruits.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight});}
function bgStep(){for(const s of bgSnakes){
 let best=null,bd=1e9;
 for(const f of bgFruits){const d=(f.x-s.x)**2+(f.y-s.y)**2;if(d<bd){bd=d;best=f;}}
 if(best){const ta=Math.atan2(best.y-s.y,best.x-s.x);let df=ta-s.ang;
  while(df>Math.PI)df-=6.28;while(df<-Math.PI)df+=6.28;
  s.ang+=Math.max(-.045,Math.min(.045,df*.05));}
 s.x+=Math.cos(s.ang)*s.speed;s.y+=Math.sin(s.ang)*s.speed;
 if(s.x<-20)s.x=innerWidth+20;if(s.x>innerWidth+20)s.x=-20;
 if(s.y<-20)s.y=innerHeight+20;if(s.y>innerHeight+20)s.y=-20;
 s.trail.unshift({x:s.x,y:s.y});if(s.trail.length>s.len)s.trail.pop();
 if(best&&bd<460){best.x=Math.random()*innerWidth;best.y=Math.random()*innerHeight;}}}
function bgDraw(){const W=bgCv.width,H=bgCv.height;bgCx.clearRect(0,0,W,H);
 const t=Math.max(30,Math.min(W,H)/22);
 bgCx.strokeStyle="rgba(125,211,252,.055)";bgCx.lineWidth=1;
 for(let x=0;x<W;x+=t){bgCx.beginPath();bgCx.moveTo(x+.5,0);bgCx.lineTo(x+.5,H);bgCx.stroke();}
 for(let y=0;y<H;y+=t){bgCx.beginPath();bgCx.moveTo(0,y+.5);bgCx.lineTo(W,y+.5);bgCx.stroke();}
 bgCx.save();bgCx.globalAlpha=phase==="menu"?.8:.35;
 for(const f of bgFruits){bgCx.fillStyle="#fb923c";bgCx.shadowColor="#fb923c";bgCx.shadowBlur=12;
  bgCx.beginPath();bgCx.arc(f.x,f.y,4,0,7);bgCx.fill();bgCx.shadowBlur=0;}
 for(const s of bgSnakes){bgCx.strokeStyle="hsla("+s.hue+",80%,58%,.5)";bgCx.lineWidth=5;
  bgCx.lineCap="round";bgCx.lineJoin="round";bgCx.beginPath();
  s.trail.forEach((p,i)=>i?bgCx.lineTo(p.x,p.y):bgCx.moveTo(p.x,p.y));bgCx.stroke();
  if(s.trail[0]){bgCx.fillStyle="hsla("+s.hue+",85%,66%,.65)";
   bgCx.beginPath();bgCx.arc(s.trail[0].x,s.trail[0].y,4.4,0,7);bgCx.fill();}}
 bgCx.restore();
 const v=bgCx.createRadialGradient(W/2,H/2,Math.min(W,H)*.28,W/2,H/2,Math.max(W,H)*.75);
 v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.5)");
 bgCx.fillStyle=v;bgCx.fillRect(0,0,W,H);}
function bgLoop(){bgStep();bgDraw();requestAnimationFrame(bgLoop);}
