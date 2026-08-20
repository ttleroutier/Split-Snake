"use strict";
/* ═══ BLOC 11 — SERPENTS (logique) ═══
   11.1 accès & création · 11.2 nourriture · 11.3 pilotage
   11.4 split & vol · 11.5 énergie · 11.6 déplacement
   11.7 fusion & collisions · 11.8 tick */

/* 11.1 */
const G=()=>sn[0]||null, P=()=>sn[1]||null;
const occ=(x,y)=>sn.some(s=>s.alive&&s.b.some(p=>p.x===x&&p.y===y));
const isAct=s=>sn.length<=1||sn[act]===s;
function mk(o){
 const l=o.len||Math.max(4,COLS*.18|0);
 const b=o.b||Array.from({length:l},(_,i)=>({x:o.x-o.d.x*i,y:o.y-o.d.y*i}));
 return{n:o.n,key:o.key,b:b,d:{x:o.d.x,y:o.d.y},nd:{x:o.d.x,y:o.d.y},
  ang:Math.atan2(o.d.y,o.d.x),pts:null,
  cA:o.cA,cB:o.cB,cC:o.cC,alive:true,up:false,
  alt:o.alt||b.map(()=>0),curH:o.curH||b.map(()=>0),
  fuel:o.fuel===undefined?FMAX:o.fuel,cd:0,
  boostUntil:0,freeUntil:0,flyStart:0,forcedLandAt:0,
  prevB:null,lastMoveAt:performance.now(),moveDur:STEP};}
/* 11.2 */
function newFood(){let t=0;
 const aerial=rnd()<AERO_MIN+rnd()*(AERO_MAX-AERO_MIN);
 do{food={x:rnd()*COLS|0,y:rnd()*ROWS|0,aerial:aerial};t++;}
 while(t<900&&(occ(food.x,food.y)||at(food.x,food.y)===WALL
  ||at(food.x,food.y)===LAVA||at(food.x,food.y)===WATER));}
/* 11.3 */
function cost(s){let c=1;
 if(!s.alt[0]){const t=at(s.b[0].x,s.b[0].y);if(t===SAND&&kind!=="islands")c=2;}
 if(s.boostUntil){if(performance.now()<s.boostUntil)c*=.5;else s.boostUntil=0;}
 return isAct(s)?c:c*SLOW;}
function steer(s,x,y){if(!s||!s.alive)return;
 const n={x:x,y:y};if(!opp(n,s.d))s.nd=n;}
/* 11.4 */
function split(){const g=G();
 if(!g||!g.alive)return;
 if(P()){msg("Déjà séparé !");return;}
 if(g.b.length<MINSPLIT){msg("Min "+MINSPLIT+" segments pour se séparer.");return;}
 const h=g.b.length>>1,pb=g.b.splice(h),palt=g.alt.splice(h),pcurH=g.curH.splice(h);
 let d={x:g.d.x,y:g.d.y};
 if(pb.length>1){const a=pb[0].x-pb[1].x,b=pb[0].y-pb[1].y;
  if(Math.abs(a)+Math.abs(b)===1)d={x:a,y:b};}
 const f=g.fuel/2;g.fuel=f;g.pts=null;
 g.prevB=g.b.map(p=>({x:p.x,y:p.y}));g.lastMoveAt=performance.now();
 const cp=shades(COL.pink);
 sn.push(mk({b:pb,d:d,alt:palt,curH:pcurH,cA:cp.cA,cB:cp.cB,cC:cp.cC,
  n:"Rose",key:"pink",fuel:f}));
 act=0;$("frP").classList.remove("off");
 msg("Split ! Réserve de vol partagée.");playSfx("split");
 stat("splits");pushEvent("split");}
function fly(s){if(!s||!s.alive)return;
 if(s.up){s.up=false;s.freeUntil=0;msg(s.n+" amorce la descente.");playSfx("land");return;}
 if(s.fuel<FMIN){msg(s.n+" : réserve de vol trop basse.",1400);return;}
 s.up=true;s.flyStart=performance.now();gameFlew=true;
 stat("flights");msg(s.n+" décolle !");playSfx("takeoff");}
/* 11.5 */
function fuel(dt){const now=performance.now();
 for(const s of sn){
  if(!s.alive)continue;
  if(s.boostUntil&&now>=s.boostUntil)s.boostUntil=0;
  if(s.freeUntil){if(now>=s.freeUntil){s.freeUntil=0;s.up=false;
    msg(s.n+" redescend du courant.");playSfx("land");}continue;}
  if(s.up){s.fuel-=dt;
   if(s.fuel<=0){s.fuel=0;s.up=false;s.forcedLandAt=now;
    msg(s.n+" à court de carburant !");playSfx("land");}}
  else s.fuel=Math.min(FMAX,s.fuel+dt*FREG);}}
function easeVisuals(dt){const k=Math.min(1,dt/260);
 for(const s of sn){if(!s.alive)continue;
  for(let i=0;i<s.curH.length;i++)s.curH[i]+=(s.alt[i]-s.curH[i])*k;}}
/* 11.6 */
function move(s){if(!s||!s.alive)return;
 s.prevB=s.b.map(p=>({x:p.x,y:p.y}));s.lastMoveAt=performance.now();
 const g0=s.alt[0]===0;
 if(g0&&at(s.b[0].x,s.b[0].y)===ICE)stat("iceSlides");
 if(!(g0&&at(s.b[0].x,s.b[0].y)===ICE)&&!opp(s.nd,s.d)){s.d.x=s.nd.x;s.d.y=s.nd.y;}
 const h=s.b[0],nh={x:h.x+s.d.x,y:h.y+s.d.y};
 if(nh.x<0||nh.x>=COLS||nh.y<0||nh.y>=ROWS){
  s.alive=false;cause=s.n+" a heurté le bord";playSfx("crash");deathCheck(s);return;}
 const target=s.up?1:0,t=at(nh.x,nh.y);
 if(target===0&&t===WALL){
  const dc=dyn.get(ix(nh.x,nh.y)),cru=dc&&dc.crush;
  s.alive=false;cause=s.n+(cru?" a été écrasé par un effondrement !":" a percuté un mur");
  playSfx(cru?"crush":"crash");deathCheck(s);return;}
 s.b.unshift(nh);s.alt.unshift(target);s.curH.unshift(s.curH.length?s.curH[0]:target);
 const here=food&&nh.x===food.x&&nh.y===food.y;
 const eat=here&&((food.aerial&&target===1)||(!food.aerial&&target===0));
 if(eat){score+=food.aerial?15:10;stat("fruits");
  if(food.aerial)stat("aerialFruits");
  playSfx(food.aerial?"eatAerial":"eat");trackLen(s);newFood();}
 else{s.b.pop();s.alt.pop();s.curH.pop();}
 if(target===1)return;
 if(t===LAVA){s.alive=false;cause=s.n+" a plongé dans la lave";playSfx("crash");deathCheck(s);return;}
 if(t===WATER){s.alive=false;cause=s.n+" s'est noyé dans l'océan";playSfx("crash");deathCheck(s);return;}
 if(t===POIS){
  if(s.b.length<=3){s.alive=false;cause=s.n+" a succombé au poison";playSfx("crash");deathCheck(s);return;}
  s.b.pop();s.alt.pop();s.curH.pop();score=Math.max(0,score-2);
  msg(s.n+" perd un segment (poison)");playSfx("poison");stat("poisonSurvived");}
 if(t===BOOST){if(!s.boostUntil){stat("boosts");playSfx("boost");}
  s.boostUntil=performance.now()+BOOST_MS;}
 if(t===UPDR){stat("updrafts");const was=!s.up;s.up=true;gameFlew=true;
  if(was){s.flyStart=performance.now();stat("flights");}
  s.freeUntil=performance.now()+UPDR_MIN+rnd()*(UPDR_MAX-UPDR_MIN);
  msg(s.n+" est propulsé par un courant ascendant !");playSfx("updraft");}}
/* 11.7 */
function merge(){const g=G(),p=P();
 if(!g||!p||!g.alive||!p.alive)return false;
 if(g.b[0].x===p.b[0].x&&g.b[0].y===p.b[0].y&&opp(g.d,p.d)&&g.alt[0]===p.alt[0]){
  const nb=g.b.slice().reverse().concat(p.b.slice(1));
  const na=g.alt.slice().reverse().concat(p.alt.slice(1));
  const nc=g.curH.slice().reverse().concat(p.curH.slice(1));
  const d=nb.length>1?{x:nb[0].x-nb[1].x,y:nb[0].y-nb[1].y}:g.d;
  g.b=nb;g.alt=na;g.curH=nc;g.d={x:d.x,y:d.y};g.nd={x:d.x,y:d.y};
  g.ang=Math.atan2(d.y,d.x);g.pts=null;
  g.fuel=Math.min(FMAX,g.fuel+p.fuel);
  g.prevB=g.b.map(q=>({x:q.x,y:q.y}));g.lastMoveAt=performance.now();
  sn.splice(1,1);act=0;$("frP").classList.add("off");
  msg("Fusion ! Réserves cumulées.");playSfx("merge");score+=20;
  stat("merges");pushEvent("merge");checkScore();return true;}
 return false;}
function hit(){
 if(merge())return;
 const al=sn.filter(s=>s.alive);
 for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){
  const a=al[i],b=al[j];
  if(a.alt[0]!==b.alt[0])continue;
  if(a.b[0].x===b.b[0].x&&a.b[0].y===b.b[0].y){
   a.alive=false;b.alive=false;cause="Collision frontale";playSfx("crash");}}
 for(const s of sn){
  if(!s.alive)continue;
  const h=s.b[0],ha=s.alt[0];
  for(const o of sn){
   if(!o.alive)continue;
   for(let k=(s===o?1:0);k<o.b.length;k++){
    if(h.x===o.b[k].x&&h.y===o.b[k].y){
     if(o.alt[k]===ha){s.alive=false;cause=s.n+" s'est mordu";playSfx("crash");break;}
     else if(s===o){ha>o.alt[k]?unlock("passage-aerien"):unlock("passage-souterrain");
      if(k===o.b.length-1)unlock("ouroboros");}}}
   if(!s.alive)break;}}
 if(sn.every(s=>!s.alive))over=true;
 else if(sn[act]&&!sn[act].alive)over=true;}
/* 11.8 */
function tick(now){
 if(ntc&&now>ntcE){ntc="";$("ntc").textContent="";}
 for(const s of sn){
  if(!s.alive)continue;
  s.cd-=1;let g=0;
  while(s.cd<=0&&s.alive&&g++<4){
   move(s);
   if(s.alive){const c=cost(s);s.cd+=c;s.moveDur=Math.max(16,c*STEP);}
   else s.cd=1;}}
 hit();}
