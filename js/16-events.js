"use strict";
/* ═══ BLOC 16 — CÂBLAGE DES ÉVÉNEMENTS ═══
   16.1 navigation · 16.2 configuration · 16.3 studio
   16.4 parties · 16.5 fenêtre · 16.6 clavier */

function wire(){
 /* 16.1 — onglets (délégation) */
 on("nav","click",e=>{const b=e.target.closest(".navBtn");if(b)showTab(b.dataset.tab);});
 /* 16.2 — cartes, sélecteurs, vitesse, graine (délégation) */
 on("mapGrid","click",e=>{const t=e.target.closest(".mapTile");if(t)selectMap(t.dataset.map);});
 document.querySelectorAll(".seg").forEach(seg=>{
  seg.addEventListener("click",e=>{const b=e.target.closest("button");if(b)selectSeg(seg,b);});});
 on("spd","input",syncSpeed);
 on("diceBtn","click",()=>{$("seed").value=nseed();});
 /* 16.3 — studio : couleurs, skins, audio */
 on("cG","input",applyColors);
 on("cP","input",applyColors);
 on("skG","change",applySkin);
 on("skP","change",applySkin);
 on("upBtnG","click",()=>$("skinUploadG").click());
 on("upBtnP","click",()=>$("skinUploadP").click());
 on("skinUploadG","change",e=>{if(e.target.files[0])uploadSkin(e.target.files[0],"green");});
 on("skinUploadP","change",e=>{if(e.target.files[0])uploadSkin(e.target.files[0],"pink");});
 on("tplBtn","click",dlTpl);
 on("volMusic","input",e=>{$("volMusicL").textContent=e.target.value+"%";applyVolume();saveAudioPrefs();});
 on("volSfx","input",e=>{$("volSfxL").textContent=e.target.value+"%";applyVolume();saveAudioPrefs();});
 on("volMute","change",()=>{applyVolume();saveAudioPrefs();});
 on("boardMapSel","change",renderBoard);
 /* 16.4 — parties */
 on("play","click",()=>{
  COLS=cfg.grid;ROWS=cfg.grid;STEP=SPD[cfg.speed];
  kind=cfg.map;wl=cfg.walls;tl=cfg.traps;
  $("resumeBtn").style.display="none";
  $("menu").classList.remove("show");
  $("game").classList.add("show");
  playMusic(kind==="volcano"?"musicVolcano":"musicGame");
  setTimeout(()=>{prepare();relay();},240);});
 on("resumeBtn","click",resumeGame);
 on("again","click",prepare);
 on("back","click",()=>{
  phase="menu";cancelAnimationFrame(raf);
  $("game").classList.remove("show");
  playMusic("musicMenu");refreshSeedPlaceholder();renderAch();bShow();
  setTimeout(()=>$("menu").classList.add("show"),200);});
 on("menuBtn","click",()=>{
  if(phase==="play"||phase==="ready")pauseGame();
  else if(phase==="paused")resumeGame();
  else{$("menu").classList.toggle("show");showTab("custom");}});
 document.addEventListener("click",e=>{if(e.target.closest("button"))playSfx("buttonClick");});
 /* 16.5 — fenêtre */
 addEventListener("resize",()=>{bgResize();relay();});
 addEventListener("orientationchange",relay);
 if(window.visualViewport)visualViewport.addEventListener("resize",relay);
 /* 16.6 — clavier */
 addEventListener("keydown",e=>{
  const k=e.key;
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].indexOf(k)>=0)e.preventDefault();
  if(k==="Escape"){phase==="paused"?resumeGame():pauseGame();return;}
  if(phase==="paused")return;
  if(phase==="ready"){if(k===" ")launch();else if(k==="r"||k==="R")prepare();return;}
  if(phase==="over"){if(k==="r"||k==="R")prepare();return;}
  if(phase!=="play")return;
  const g=G(),p=P();
  const go=(i,s,x,y)=>{if(!s||!s.alive)return;if(sn.length>1)act=i;steer(s,x,y);};
  switch(k){
   case"ArrowUp":go(0,g,0,-1);break;
   case"ArrowDown":go(0,g,0,1);break;
   case"ArrowLeft":go(0,g,-1,0);break;
   case"ArrowRight":go(0,g,1,0);break;
   case"w":case"W":go(1,p,0,-1);break;
   case"s":case"S":go(1,p,0,1);break;
   case"a":case"A":go(1,p,-1,0);break;
   case"d":case"D":go(1,p,1,0);break;
   case" ":split();break;
   case"q":case"Q":fly(g);break;
   case"e":case"E":fly(p);break;
   case"r":case"R":prepare();break;}});}
