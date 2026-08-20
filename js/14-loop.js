"use strict";
/* ═══ BLOC 14 — HUD, BOUCLE, PRÉPARATION, PAUSE ═══
   14.1 jauges · 14.2 HUD · 14.3 boucle · 14.4 préparation · 14.5 pause */

/* 14.1 */
function bar(id,bid,vid,s){
 const pc=s?Math.max(0,Math.min(1,s.fuel/FMAX)):0;
 $(id).style.width=(pc*100).toFixed(1)+"%";
 $(bid).classList.toggle("low",!!s&&s.fuel<3000);
 $(vid).textContent=s?(s.fuel/1000).toFixed(1)+"s":"—";}
/* 14.2 */
function hud(now){
 $("uS").textContent=score;
 $("uC").textContent=fmt(phase==="play"?now-t0:0);
 $("uSD").textContent=seedS;
 const g=G(),p=P();
 $("uGS").textContent=g&&g.alive?((sn.length>1?(isAct(g)?"● ":"¼ "):"● ")+(g.alt[0]?"✈":"sol")):"💀";
 $("uGF").textContent=g&&g.alive?(g.alt[0]?"En vol":
  (TN[at(g.b[0].x,g.b[0].y)]+(g.boostUntil&&performance.now()<g.boostUntil?" ⚡":""))):"—";
 $("uPS").textContent=p?(p.alive?((isAct(p)?"● ":"¼ ")+(p.alt[0]?"✈":"sol")):"💀"):"—";
 $("uV").textContent=surv?(phase==="play"?fmt(Math.max(0,SURV-(now-t0)))+" · "+
  ((now-t0)/SURV<.25?"Grondement":(now-t0)/SURV<.5?"Éruption":
   (now-t0)/SURV<.75?"Colère":"Paroxysme"):"02:00"):"—";
 bar("fiG","fbG","fvG",g&&g.alive?g:null);
 bar("fiP","fbP","fvP",p&&p.alive?p:null);
 $("board").classList.toggle("danger",now<dangerUntil);}
/* 14.3 */
function finalizeGame(now){boardSave(now);
 if(wl===2)unlock("casse-cou");
 if(!gameFlew&&score>=80)unlock("sans-ailes");
 bShow();}
function loop(now){
 if(phase==="paused")return;
 if(phase==="ready"){draw(now);hud(now);raf=requestAnimationFrame(loop);return;}
 if(over){draw(now);hud(now);
  if(!announced){announced=true;playSfx(won?"victory":"gameover");}
  $("goT").textContent=won?"🌋 Éruption survécue !":"Game Over";
  $("goT").style.color=won?"#4ade80":"";
  $("goS").textContent="Score : "+score;
  $("goM").textContent=(surv?"Survie : ":"Temps : ")+fmt(Math.min(now-t0,surv?SURV:9e9));
  $("goC").textContent=cause;
  $("goOv").classList.add("show");phase="over";return;}
 const dt=Math.min(120,now-(lastF||now));lastF=now;
 fuel(dt);easeVisuals(dt);
 if(now>=nextSun){nextSun=now+SUN_EVERY;sunUntil=now+SUN_MS;}
 for(const s of sn)if(s.alive&&s.up&&s.flyStart&&now-s.flyStart>=15000)unlock("vol-prolonge");
 if(surv){volc(now);
  if(sn.some(s=>s.alive&&s.fuel<2000))fireDanceTimer+=dt;
  if(fireDanceTimer>=18000)unlock("danse-du-feu");
  if(now-t0>=SURV){won=true;over=true;score+=500;
   cause="Bonus de survie : +500";unlock("survivant");}}
 if(!lastTick)lastTick=now;
 if(now-lastTick>=STEP){tick(now);lastTick=now;if(over)finalizeGame(now);}
 draw(now);hud(now);raf=requestAnimationFrame(loop);}
/* 14.4 */
function prepare(){
 const m=$("seed").value.trim().toUpperCase();
 seedS=m||nseed();rnd=mb32(hsh(seedS));
 score=0;over=false;won=false;cause="";act=0;lastTick=0;lastF=0;
 dangerUntil=0;announced=false;
 dyn.clear();dDirty=true;warns=[];emb=[];ash=[];wind=null;shkT=0;
 surv=kind==="volcano";volcDiff=surv?Math.max(1,COLS/21):1;
 gameFlew=false;fireDanceTimer=0;sessionEvents=[];
 nextSun=performance.now()+SUN_EVERY;sunUntil=0;
 genMap();
 const len=Math.max(4,COLS*.18|0),cg=shades(COL.green),cp=shades(COL.pink);
 if(kind==="duo"){
  const ds=duoSpawns(len);
  sn=[mk({x:ds.a.x,y:ds.a.y,d:ds.a.d,cA:cg.cA,cB:cg.cB,cC:cg.cC,n:"Vert",key:"green",len:len}),
      mk({x:ds.b.x,y:ds.b.y,d:ds.b.d,cA:cp.cA,cB:cp.cB,cC:cp.cC,n:"Rose",key:"pink",len:len})];
  $("frP").classList.remove("off");}
 else{
  sn=[mk({x:lastSpawn.x,y:lastSpawn.y,d:lastSpawn.d,cA:cg.cA,cB:cg.cB,cC:cg.cC,
   n:"Vert",key:"green",len:lastSpawn.len||len})];
  $("frP").classList.add("off");}
 newFood();$("goOv").classList.remove("show");
 stats.maps=stats.maps||[];
 if(!stats.maps.includes(kind))stats.maps.push(kind);
 saveStats();
 if(stats.maps.length>=6)unlock("cartographe");
 stat("gamesPlayed");renderAch();
 phase="ready";t0=performance.now();bShow();
 $("stT").textContent=surv?"🌋 Le volcan gronde":"Reconnaissance";
 $("stI").textContent="Carte "+MN[kind]+" · grille "+COLS+"×"+ROWS+" · graine "+seedS;
 $("stG").textContent=surv?"Le cratère central crache bombes et coulées. Survivez 2 minutes."
  :kind==="duo"?"Deux serpents séparés. Fusionnez-les tête contre tête pour cumuler les points."
  :kind==="islands"?"Récoltez les noix de coco sans tomber à l'eau !"
  :"Objectif : le meilleur score possible.";
 $("startOv").classList.add("show");
 fit();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function launch(){
 $("startOv").classList.remove("show");phase="play";
 t0=performance.now();lastTick=0;lastF=0;
 nB=t0+2500;nF=t0+9000;nL=t0+4000;nG=t0+13000;nQ=t0+18000;nW=t0+26000;nS=0;}
/* 14.5 */
function pauseGame(){
 if(phase!=="play"&&phase!=="ready")return;
 pausedFrom=phase;phase="paused";pauseAt=performance.now();
 cancelAnimationFrame(raf);
 $("resumeBtn").style.display="";$("menu").classList.add("show");}
function resumeGame(){
 if(phase!=="paused")return;
 const d=performance.now()-pauseAt;
 t0+=d;lastTick+=d;lastF=0;ntcE+=d;
 nB+=d;nF+=d;nL+=d;nG+=d;nQ+=d;nW+=d;nS+=d;nextSun+=d;sunUntil+=d;dangerUntil+=d;
 for(const s of sn){s.lastMoveAt+=d;
  if(s.boostUntil)s.boostUntil+=d;
  if(s.freeUntil)s.freeUntil+=d;
  if(s.flyStart)s.flyStart+=d;}
 for(const w of warns)w.at+=d;
 dyn.forEach(v=>{v.u+=d;});
 phase=pausedFrom;
 $("resumeBtn").style.display="none";$("menu").classList.remove("show");
 raf=requestAnimationFrame(loop);}
