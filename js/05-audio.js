"use strict";
/* ═══ BLOC 5 — AUDIO ═══
   5.1 sources · 5.2 lecture · 5.3 préférences */

/* 5.1 — renseignez ici vos fichiers : eat:"sons/eat.mp3", ... */
const SOUNDS={musicMenu:null,musicGame:null,musicVolcano:null,buttonClick:null,achievement:null,
 eat:null,eatAerial:null,split:null,merge:null,takeoff:null,land:null,updraft:null,boost:null,poison:null,
 crash:null,crush:null,gameover:null,victory:null,quake:null,eruption:null,lavaFlow:null,gust:null};
const audioCache={};let volMusic=.6,volSfx=.8,muted=false,curMusic=null,curMusicKey=null;
/* 5.2 */
function loadSounds(){Object.entries(SOUNDS).forEach(([k,src])=>{
 if(!src)return;const a=new Audio(src);a.preload="auto";audioCache[k]=a;});}
function playSfx(k){if(muted)return;const s=audioCache[k];if(!s)return;
 const a=s.cloneNode();a.volume=volSfx;a.play().catch(()=>{});}
function playMusic(k){if(curMusicKey===k)return;if(curMusic)curMusic.pause();curMusicKey=k;
 const s=audioCache[k];if(!s){curMusic=null;return;}
 curMusic=s.cloneNode();curMusic.loop=true;curMusic.volume=muted?0:volMusic;curMusic.play().catch(()=>{});}
/* 5.3 */
function applyVolume(){volMusic=+$("volMusic").value/100;volSfx=+$("volSfx").value/100;
 muted=$("volMute").checked;if(curMusic)curMusic.volume=muted?0:volMusic;}
function loadAudioPrefs(){
 try{const p=JSON.parse(localStorage.getItem("splitSnake.audio")||"{}");
  if(p.music!=null)$("volMusic").value=p.music;
  if(p.sfx!=null)$("volSfx").value=p.sfx;
  if(p.mute!=null)$("volMute").checked=p.mute;}catch(e){}
 $("volMusicL").textContent=$("volMusic").value+"%";
 $("volSfxL").textContent=$("volSfx").value+"%";applyVolume();}
function saveAudioPrefs(){try{localStorage.setItem("splitSnake.audio",
 JSON.stringify({music:+$("volMusic").value,sfx:+$("volSfx").value,mute:$("volMute").checked}));}catch(e){}}
