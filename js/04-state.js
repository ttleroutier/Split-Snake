"use strict";
/* ═══ BLOC 4 — UTILITAIRES & ÉTAT ═══
   4.1 helpers DOM · 4.2 maths & aléatoire · 4.3 état · 4.4 accès grille */

/* 4.1 */
const $=i=>document.getElementById(i);
const on=(t,ev,fn)=>{const e=typeof t==="string"?$(t):t;if(e)e.addEventListener(ev,fn);};
const cv=$("cv"),cx=cv.getContext("2d");
/* 4.2 */
const mb32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hsh=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const WORDS=["NOVA","ECLAT","ORAGE","LUEUR","BRUME","CORAIL","SAPHIR","AZUR","VOLTA","ONYX","AMBRE","ZEPHYR","CENDRE","TITAN","MIRAGE","QUARTZ"];
const nseed=()=>WORDS[Math.random()*WORDS.length|0]+(Math.random()*90+10|0);
const cr=(x,y,i)=>{let h=(x*374761393+y*668265263+i*2654435761)>>>0;
 h=Math.imul(h^h>>>13,1274126177)>>>0;return((h^h>>>16)>>>0)%1000/1000;};
const fmt=m=>{const s=Math.max(0,m/1000|0);return String(s/60|0).padStart(2,"0")+":"+String(s%60).padStart(2,"0");};
const lerpAng=(a,b,k)=>{let d=b-a;while(d>Math.PI)d-=6.283185;while(d<-Math.PI)d+=6.283185;return a+d*k;};
const opp=(a,b)=>a.x==-b.x&&a.y==-b.y;
/* 4.3 */
const cfg={speed:5,grid:21,map:"duo",walls:1,traps:2};
let COLS=21,ROWS=21,T=30,VIEW=600,DPR=1,STEP=265,kind="duo",wl=1,tl=2,volcDiff=1,lastSpawn=null;
let grid,lava=[],sn=[],food=null,score=0,over=false,won=false,phase="menu",cause="";
let t0=0,lastTick=0,lastF=0,act=0,seedS="",rnd=Math.random,surv=false;
let ntc="",ntcE=0,raf=0,crater={x:0,y:0,r:3},dangerUntil=0,announced=false;
let pausedFrom="",pauseAt=0;
const dyn=new Map();let dDirty=true;
let warns=[],emb=[],ash=[],wind=null,shkT=0,shkM=0,shkD=1;
let nB=0,nF=0,nL=0,nG=0,nQ=0,nW=0,nS=0,nextSun=0,sunUntil=0;
let gameFlew=false,fireDanceTimer=0,sessionEvents=[];
const COL={green:"#34d399",pink:"#f472b6"};
/* 4.4 */
const ix=(x,y)=>y*COLS+x, AR=()=>COLS*ROWS, srow=()=>ROWS>>1;
const at=(x,y)=>{if(x<0||y<0||x>=COLS||y>=ROWS)return WALL;
 const d=dyn.get(y*COLS+x);return d?d.t:grid[y*COLS+x];};
const setD=(x,y,t,d,crush)=>{if(x<0||y<0||x>=COLS||y>=ROWS)return;
 dyn.set(y*COLS+x,{t,u:performance.now()+d,crush:!!crush});dDirty=true;};
const shake=(n,m,d)=>{shkT=n+d;shkM=m;shkD=d;};
const rc=()=>({x:rnd()*COLS|0,y:rnd()*ROWS|0});
const warn=(c,w,k,crush)=>{if(c.x>=0&&c.y>=0&&c.x<COLS&&c.y<ROWS)warns.push({x:c.x,y:c.y,at:w,k,crush:!!crush});};
const HAZ=new Set([WALL,LAVA,ICE,POIS,WATER]);
function msg(t,ms=1800){ntc=t;ntcE=performance.now()+ms;const e=$("ntc");if(e)e.textContent=t;}
