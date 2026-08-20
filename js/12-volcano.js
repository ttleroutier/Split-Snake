"use strict";
/* ═══ BLOC 12 — VOLCAN ═══
   12.1 boucle d'événements · 12.2 coulée · 12.3 bourrasque */

function volc(now){const p=Math.min(1,(now-t0)/SURV);
 dyn.forEach((v,k)=>{if(v.u<=now){dyn.delete(k);dDirty=true;}});
 for(let i=warns.length-1;i>=0;i--){const w=warns[i];
  if(now<w.at)continue;warns.splice(i,1);
  if(w.k==="bomb"){setD(w.x,w.y,LAVA,6000+rnd()*5000);shake(now,5,350);playSfx("eruption");}
  else if(w.k==="fis")setD(w.x,w.y,LAVA,5000);
  else if(w.k==="gas")setD(w.x,w.y,POIS,6000);
  else if(w.k==="rock")setD(w.x,w.y,WALL,11000,w.crush);}
 if(now>=nB){nB=now+(2400-1600*p+rnd()*700)/volcDiff;
  for(let i=0;i<Math.round((1+(p*3|0))*volcDiff);i++)warn(rc(),now+1500-500*p,"bomb");}
 if(p>.15&&now>=nF){nF=now+(9500-5000*p+rnd()*2500)/volcDiff;
  const h=rnd()<.5,l=5+(rnd()*Math.min(COLS,ROWS)*.6|0),c=rc();
  for(let i=0;i<l;i++)warn({x:h?c.x+i:c.x,y:h?c.y:c.y+i},now+1200+i*45,"fis");
  msg("⚠ Une faille s'ouvre !",1600);}
 if(p>.08&&now>=nL){nL=now+(1700-1000*p)/volcDiff;if(lava.length<AR()*.3)flow();}
 if(p>.25&&now>=nG){nG=now+(8000-3500*p)/volcDiff;const c=rc();
  [[0,0],[1,0],[0,1],[-1,0],[0,-1]].forEach(o=>warn({x:c.x+o[0],y:c.y+o[1]},now+1300,"gas"));
  msg("☠ Geyser de gaz !",1500);}
 if(p>.3&&now>=nQ){nQ=now+(15000-8000*p)/volcDiff;
  shake(now,11,1000);msg("🌋 Séisme !",1800);playSfx("quake");
  for(let i=0;i<(AR()*.02|0);i++){const c=rc();
   if(at(c.x,c.y)===WALL)setD(c.x,c.y,NONE,9000);
   else if(rnd()<Math.min(.6,.35*volcDiff)){
    const th=sn.some(s=>s.alive&&s.b.some((sg,j)=>sg.x===c.x&&sg.y===c.y&&s.alt[j]===0));
    warn(c,now+1000,"rock",th);
    if(th){dangerUntil=now+1300;msg("⚠️ Un pan de roche va vous écraser !",1600);}}}}
 if(p>.4&&now>=nW){nW=now+(12000-5000*p)/volcDiff;
  wind={d:[[1,0],[-1,0],[0,1],[0,-1]][rnd()*4|0],u:now+2800,n:now+800};
  msg("💨 Bourrasque de cendres !",1800);playSfx("gust");}
 if(wind){if(now>=wind.u)wind=null;else if(now>=wind.n){wind.n=now+850;pushW(wind.d);}}
 if(now>=nS){nS=now+400;lava=[];
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(at(x,y)===LAVA)lava.push({x:x,y:y});
  if(food&&(at(food.x,food.y)===LAVA||at(food.x,food.y)===WALL))newFood();}
 if(lava.length&&rnd()<.5+p){const c=lava[rnd()*lava.length|0];
  emb.push({x:(c.x+rnd())*T,y:(c.y+rnd())*T,vx:(rnd()-.5)*.3,vy:-.35-rnd()*.5,l:1});}
 for(let i=emb.length-1;i>=0;i--){const e=emb[i];
  e.x+=e.vx;e.y+=e.vy;e.l-=.012;if(e.l<=0)emb.splice(i,1);}
 if(ash.length<2+(p*6|0)&&rnd()<.02)
  ash.push({x:rnd(),y:rnd(),r:.08+rnd()*.12,vx:(rnd()-.5)*6e-4,vy:(rnd()-.5)*6e-4});
 ash.forEach(a=>{a.x=(a.x+a.vx+1)%1;a.y=(a.y+a.vy+1)%1;});}
/* 12.2 */
function flow(){const c2=[];
 for(const c of lava){
  const nb=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const p of nb){const x=c.x+p[0],y=c.y+p[1];
   if(x<0||y<0||x>=COLS||y>=ROWS)continue;
   const t=at(x,y);
   if(t===NONE||t===SAND||t===ICE||t===BOOST)c2.push({x:x,y:y});}}
 if(!c2.length)return;
 const c=c2[rnd()*c2.length|0];
 setD(c.x,c.y,LAVA,16000+rnd()*12000);if(rnd()<.3)playSfx("lavaFlow");}
/* 12.3 */
function pushW(d){const a=d[0],b=d[1];
 for(const s of sn){
  if(!s.alive||s.alt[0])continue;
  if(!s.b.every(p=>at(p.x+a,p.y+b)!==WALL))continue;
  s.b=s.b.map(p=>({x:p.x+a,y:p.y+b}));s.pts=null;
  if(at(s.b[0].x,s.b[0].y)===LAVA){s.alive=false;
   cause=s.n+" a été projeté dans la lave";playSfx("crash");}}}
