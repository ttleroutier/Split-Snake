"use strict";
/* ═══ BLOC 8 — SUCCÈS & CLASSEMENT ═══
   8.1 stockage · 8.2 liste · 8.3 déblocage · 8.4 compteurs · 8.5 classement */

/* 8.1 */
const STK="splitSnake.stats",ACK="splitSnake.ach",BK2="splitSnake.board";
let stats={},unlocked=[];
try{stats=JSON.parse(localStorage.getItem(STK)||"{}");}catch(e){stats={};}
try{unlocked=JSON.parse(localStorage.getItem(ACK)||"[]");}catch(e){unlocked=[];}
const saveStats=()=>{try{localStorage.setItem(STK,JSON.stringify(stats));}catch(e){}};
const saveUnlocked=()=>{try{localStorage.setItem(ACK,JSON.stringify(unlocked));}catch(e){}};
const bGet2=()=>{try{return JSON.parse(localStorage.getItem(BK2))||{};}catch(e){return{};}};
const bSet2=o=>{try{localStorage.setItem(BK2,JSON.stringify(o));}catch(e){}};
/* 8.2 */
const ACHS=[
 {id:"premier-repas",n:"Premier repas",d:"Manger votre premier fruit."},
 {id:"dix-segments",n:"Ça grandit",d:"Atteindre 15 segments."},
 {id:"vingtcinq-segments",n:"Grand serpent",d:"Atteindre 35 segments."},
 {id:"cinquante-segments",n:"Serpent titan",d:"Atteindre 70 segments."},
 {id:"premier-split",n:"Division cellulaire",d:"Premier split."},
 {id:"cinq-splits",n:"Habitué de la scission",d:"8 splits cumulés."},
 {id:"premiere-fusion",n:"Retrouvailles",d:"Première fusion."},
 {id:"premier-decollage",n:"Envol",d:"Premier décollage."},
 {id:"vol-prolonge",n:"Sans les mains",d:"15 s de vol d'affilée."},
 {id:"fruit-aerien",n:"Chasseur du ciel",d:"Manger un fruit aérien."},
 {id:"cinq-fruits-aeriens",n:"Collectionneur céleste",d:"10 fruits aériens cumulés."},
 {id:"premier-boost",n:"Turbo !",d:"Utiliser un trampoline."},
 {id:"premier-courant",n:"Courant porteur",d:"Utiliser un courant ascendant."},
 {id:"patineur",n:"Patineur",d:"25 glissades sur glace."},
 {id:"poison-survecu",n:"Antidote",d:"Survivre au poison."},
 {id:"score-100",n:"Centurion",d:"200 points en une partie."},
 {id:"score-300",n:"Vétéran",d:"600 points en une partie."},
 {id:"score-500",n:"Légende",d:"1200 points en une partie."},
 {id:"cartographe",n:"Cartographe",d:"Jouer les 6 cartes."},
 {id:"survivant",n:"Survivant",d:"Finir les 2 min du volcan."},
 {id:"casse-cou",n:"Casse-cou",d:"Finir une partie en mode saturé."},
 {id:"increvable",n:"Increvable",d:"20 parties jouées."},
 {id:"marathonien",n:"Marathonien",d:"100 parties jouées."},
 {id:"passage-aerien",n:"Voltige",d:"Survoler son propre corps."},
 {id:"passage-souterrain",n:"Tunnelier",d:"Passer sous son corps en vol."},
 {id:"anguille",n:"L'Anguille",d:"???",h:1},
 {id:"chute-de-haut",n:"Chute libre",d:"???",h:1},
 {id:"danse-du-feu",n:"Danse avec le feu",d:"???",h:1},
 {id:"sans-ailes",n:"Sans les ailes",d:"???",h:1},
 {id:"ouroboros",n:"Ouroboros",d:"???",h:1}];
/* 8.3 */
function unlock(id){if(unlocked.includes(id))return;unlocked.push(id);saveUnlocked();
 const a=ACHS.find(x=>x.id===id);msg("🏅 Succès : "+(a?a.n:id),2600);playSfx("achievement");renderAch();}
function renderAch(){
 const pc=Math.round(unlocked.length/ACHS.length*100);
 $("achCount2").textContent=unlocked.length;
 $("chipAch").textContent=unlocked.length+"/"+ACHS.length;
 $("achBar").style.width=pc+"%";
 $("chipGames").textContent=stats.gamesPlayed||0;
 $("achGrid").innerHTML=ACHS.map(a=>{const o=unlocked.includes(a.id),hid=a.h&&!o;
  return '<div class="achCard '+(o?"on":"locked")+'"><div class="an">'+(o?"🏅":"🔒")+" "+
   (hid?"???":a.n)+"</div><div>"+(hid?"Succès caché à découvrir.":a.d)+"</div></div>";}).join("");}
/* 8.4 */
function stat(key){stats[key]=(stats[key]||0)+1;saveStats();
 if(key==="fruits")unlock("premier-repas");
 if(key==="aerialFruits"){unlock("fruit-aerien");if(stats.aerialFruits>=10)unlock("cinq-fruits-aeriens");}
 if(key==="splits"){unlock("premier-split");if(stats.splits>=8)unlock("cinq-splits");}
 if(key==="merges")unlock("premiere-fusion");
 if(key==="flights")unlock("premier-decollage");
 if(key==="boosts")unlock("premier-boost");
 if(key==="updrafts")unlock("premier-courant");
 if(key==="iceSlides"&&stats.iceSlides>=25)unlock("patineur");
 if(key==="poisonSurvived")unlock("poison-survecu");
 if(key==="gamesPlayed"){if(stats.gamesPlayed>=20)unlock("increvable");
  if(stats.gamesPlayed>=100)unlock("marathonien");}}
function pushEvent(e){sessionEvents.push(e);if(sessionEvents.length>8)sessionEvents.shift();
 if(sessionEvents.slice(-4).join(",")==="split,merge,split,merge")unlock("anguille");}
function checkScore(){if(score>=200)unlock("score-100");
 if(score>=600)unlock("score-300");if(score>=1200)unlock("score-500");}
function trackLen(s){stats.maxLen=Math.max(stats.maxLen||0,s.b.length);saveStats();
 if(s.b.length>=15)unlock("dix-segments");
 if(s.b.length>=35)unlock("vingtcinq-segments");
 if(s.b.length>=70)unlock("cinquante-segments");checkScore();}
function deathCheck(s){if(s.forcedLandAt&&performance.now()-s.forcedLandAt<1000)unlock("chute-de-haut");}
/* 8.5 */
function diffInfo(k=kind,w=wl,t=tl){
 if(k==="volcano")return{tier:5,label:"Volcanique",mult:1};
 if(k==="duo"||k==="open")return{tier:1,label:"Vide",mult:1};
 let n=2;if(k==="maze"||k==="islands")n++;n+=w;if(t>=2)n++;
 n=Math.max(1,Math.min(5,n));
 return{tier:n,label:["","Vide","Légère","Modérée","Difficile","Extrême"][n],mult:+(1+(n-1)*.35).toFixed(2)};}
function boardSave(now){const info=diffInfo(),b=bGet2(),key=kind+"_T"+info.tier;
 if(surv){const ts=Math.min(SURV,now-t0);
  if(!b[key]||ts>b[key].raw)b[key]={raw:ts,weighted:Math.round(ts),label:info.label,
   tier:info.tier,kind:kind,mode:"survie",date:Date.now()};}
 else{const w=Math.round(score*info.mult);
  if(!b[key]||w>b[key].weighted)b[key]={raw:score,weighted:w,label:info.label,
   tier:info.tier,kind:kind,mode:"score",date:Date.now()};}
 bSet2(b);}
function bShow(){const info=diffInfo(),e=bGet2()[kind+"_T"+info.tier];
 const v=e?(e.mode==="survie"?fmt(e.raw):e.weighted):"—";
 $("uB").textContent=v;$("chipBest").textContent=v;}
function renderBoard(){const b=bGet2(),sel=$("boardMapSel").value;
 let rows=Object.values(b);
 if(sel!=="all")rows=rows.filter(r=>r.kind===sel);
 rows=rows.sort((x,y)=>y.weighted-x.weighted).slice(0,3);
 $("boardBody").innerHTML=rows.length?rows.map(r=>"<tr><td>"+(MN[r.kind]||r.kind)+"</td><td>"+
  r.label+" (T"+r.tier+")</td><td>"+(r.mode==="survie"?fmt(r.raw):r.weighted+" pts")+"</td></tr>").join("")
  :'<tr><td colspan="3" style="color:var(--muted)">Aucun record pour l\'instant.</td></tr>';}
