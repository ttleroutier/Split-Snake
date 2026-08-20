"use strict";
/* ═══ BLOC 15 — INTERFACE DU MENU ═══
   15.1 tuiles · 15.2 sélecteurs · 15.3 vitesse
   15.4 synchronisation · 15.5 onglets · 15.6 logo */

/* 15.1 */
function buildMapTiles(){
 $("mapGrid").innerHTML=MAPS.map(m=>
  '<button type="button" class="mapTile'+(m.id===cfg.map?" on":"")+'" data-map="'+m.id+
  '" style="--tc:'+m.c+'"><div class="ic">'+m.ic+'</div><div class="nm">'+m.nm+
  '</div><div class="ds">'+m.ds+'</div><span class="bar"></span></button>').join("");}
function selectMap(id){
 cfg.map=id;
 const tiles=$("mapGrid").querySelectorAll(".mapTile");
 tiles.forEach(t=>t.classList.toggle("on",t.dataset.map===id));
 updateMapUI();}
/* 15.2 */
function selectSeg(seg,btn){
 const key=seg.dataset.key;
 cfg[key]=+btn.dataset.v;
 seg.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===btn));
 updateMapUI();}
/* 15.3 */
function buildSpeedTicks(){
 $("spdTicks").innerHTML=new Array(10).fill("<i></i>").join("");
 syncSpeed();}
function syncSpeed(){
 const v=+$("spd").value;cfg.speed=v;
 $("spdL").textContent=SPDL[v];
 const t=$("spdTicks").children;
 for(let i=0;i<t.length;i++)t[i].classList.toggle("on",i<v);
 updateMapUI();}
/* 15.4 */
function updateMapUI(){
 const dis=cfg.map==="open"||cfg.map==="islands"||cfg.map==="volcano";
 $("wlRow").style.opacity=dis?".35":"1";
 $("wlRow").style.pointerEvents=dis?"none":"";
 $("gridL").textContent=cfg.grid+" × "+cfg.grid;
 const d=diffInfo(cfg.map,cfg.walls,cfg.traps);
 $("diffL").textContent="Difficulté "+d.label+" · ×"+d.mult;
 const m=MAPS.find(x=>x.id===cfg.map);
 $("footHint").textContent=(m?m.nm:"—")+" · "+cfg.grid+"×"+cfg.grid+
  " · "+SPDL[cfg.speed]+" · "+d.label;}
/* 15.5 */
function showTab(id){
 document.querySelectorAll(".navBtn").forEach(b=>b.classList.toggle("on",b.dataset.tab===id));
 document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.id==="tab-"+id));
 if(id==="ach")renderAch();
 if(id==="board")renderBoard();
 if(id==="custom")renderPreview();}
/* 15.6 */
function scheduleFlicker(){
 const h=$("logoTitle");if(!h)return;
 setTimeout(()=>{h.classList.add("flicker");
  setTimeout(()=>{h.classList.remove("flicker");scheduleFlicker();},60+Math.random()*140);
 },2200+Math.random()*5200);}
function refreshSeedPlaceholder(){$("seed").placeholder="ex. "+nseed();}
