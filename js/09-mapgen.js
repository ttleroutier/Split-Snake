"use strict";
/* ═══ BLOC 9 — GÉNÉRATION DES CARTES ═══
   9.1 spawn générique · 9.2 spawn duo · 9.3 cavernes
   9.4 îles (+ analyse, spawn, secours) · 9.5 labyrinthe
   9.6 volcan · 9.7 terrains · 9.8 orchestrateur */

/* 9.1 */
function findSpawn(bodyLen){
 const dirs=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
 for(let t=0;t<400;t++){
  const x=1+(rnd()*(COLS-2)|0),y=1+(rnd()*(ROWS-2)|0),d=dirs[rnd()*4|0];
  let ok=true;
  for(let k=0;k<6;k++){const ax=x+d.x*k,ay=y+d.y*k;
   if(ax<0||ay<0||ax>=COLS||ay>=ROWS){ok=false;break;}
   if(HAZ.has(grid[ix(ax,ay)])){ok=false;break;}}
  if(ok)for(let k=1;k<bodyLen;k++){const bx=x-d.x*k,by=y-d.y*k;
   if(bx<0||by<0||bx>=COLS||by>=ROWS||grid[ix(bx,by)]===WALL||grid[ix(bx,by)]===WATER){ok=false;break;}}
  if(ok)return{x:x,y:y,d:d};}
 return null;}
/* 9.2 */
function duoSpawns(bodyLen){const m=Math.max(bodyLen+2,6);
 const y1=2+(rnd()*(ROWS-4)|0);let y2=2+(rnd()*(ROWS-4)|0);
 if(Math.abs(y2-y1)<3)y2=(y1+Math.floor(ROWS/2))%(ROWS-4)+2;
 return{a:{x:m,y:y1,d:{x:1,y:0}},b:{x:COLS-1-m,y:y2,d:{x:-1,y:0}}};}
/* 9.3 */
function mCave(d){for(let i=0;i<grid.length;i++)grid[i]=rnd()<d?WALL:NONE;
 for(let k=0;k<4;k++){const g=grid.slice();
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){let n=0;
   for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&at(x+a,y+b)===WALL)n++;
   g[ix(x,y)]=n>4?WALL:(n<3?NONE:grid[ix(x,y)]);}
  grid=g;}}
/* 9.4a — archipel, îles séparées par au moins une case d'eau */
function mIsl(){grid.fill(WATER);
 const count=2+(rnd()*4|0);let placed=0,guard=0;
 while(placed<count&&guard++<600){
  const rx=Math.max(2.5,COLS*.10+rnd()*COLS*.07),ry=Math.max(2.5,ROWS*.10+rnd()*ROWS*.07);
  const a=2+(rnd()*Math.max(1,COLS-4)|0),b=2+(rnd()*Math.max(1,ROWS-4)|0);
  const cells=[];let ok=true;
  for(let y=0;y<ROWS&&ok;y++)for(let x=0;x<COLS;x++){
   const dx=(x-a)/rx,dy=(y-b)/ry;
   if(dx*dx+dy*dy<=1){if(x<1||y<1||x>=COLS-1||y>=ROWS-1){ok=false;break;}cells.push(ix(x,y));}}
  if(!ok||cells.length<8)continue;
  let clash=false;
  for(const id of cells){const x=id%COLS,y=(id-x)/COLS;
   for(let j=-1;j<=1&&!clash;j++)for(let i=-1;i<=1;i++){
    const nx=x+i,ny=y+j;if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
    if(grid[ix(nx,ny)]===SAND){clash=true;break;}}
   if(clash)break;}
  if(clash)continue;
  cells.forEach(id=>{grid[id]=SAND;});placed++;}
 if(placed<2)bigIslands();}
/* 9.4b — composantes connexes de sable */
function sandIslands(){const seen=new Uint8Array(AR()),out=[];
 for(let i=0;i<grid.length;i++){
  if(grid[i]!==SAND||seen[i])continue;
  const st=[i],cells=[];seen[i]=1;
  while(st.length){const id=st.pop();cells.push(id);
   const x=id%COLS,y=(id-x)/COLS;
   const nb=[[1,0],[-1,0],[0,1],[0,-1]];
   for(const p of nb){const nx=x+p[0],ny=y+p[1];
    if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
    const j=ix(nx,ny);if(!seen[j]&&grid[j]===SAND){seen[j]=1;st.push(j);}}}
  out.push(cells);}
 return out.sort((a,b)=>b.length-a.length);}
/* 9.4c — spawn îles : tête ET corps sur le sable */
function islandSpawn(desired){
 const isles=sandIslands();
 if(!isles.length||isles[0].length<8)return null;
 const set=new Set(isles[0]);
 const onS=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS&&set.has(ix(x,y));
 const dirs=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
 let best=null;
 for(const id of isles[0]){const x=id%COLS,y=(id-x)/COLS;
  for(const d of dirs){
   let ahead=0;while(ahead<8&&onS(x+d.x*(ahead+1),y+d.y*(ahead+1)))ahead++;
   let back=0;while(back<desired-1&&onS(x-d.x*(back+1),y-d.y*(back+1)))back++;
   const len=back+1;
   if(len<3||ahead<2)continue;
   const sc=Math.min(ahead,6)*10+len;
   if(!best||sc>best.sc)best={x:x,y:y,d:d,len:Math.min(desired,len),sc:sc};}}
 return best;}
/* 9.4d — secours */
function bigIslands(){grid.fill(WATER);
 const r=Math.max(3,Math.min(COLS,ROWS)*.18|0),y=ROWS>>1;
 const a1=Math.max(r+1,COLS*.27|0),a2=Math.min(COLS-r-2,COLS*.73|0);
 [[a1,y],[a2,y]].forEach(p=>{
  for(let yy=0;yy<ROWS;yy++)for(let xx=0;xx<COLS;xx++)
   if(Math.hypot(xx-p[0],yy-p[1])<=r)grid[ix(xx,yy)]=SAND;});
 for(let yy=0;yy<ROWS;yy++)grid[ix((a1+a2)>>1,yy)]=WATER;}
/* 9.5 */
function mMaze(){grid.fill(WALL);
 const sy=srow()%2?srow():Math.max(1,srow()-1);
 const st=[{x:1,y:sy}];grid[ix(1,sy)]=NONE;
 while(st.length){const c=st[st.length-1];
  const D=[[2,0],[-2,0],[0,2],[0,-2]].sort(()=>rnd()-.5);let m=false;
  for(const p of D){const x=c.x+p[0],y=c.y+p[1];
   if(x>0&&y>0&&x<COLS-1&&y<ROWS-1&&grid[ix(x,y)]===WALL){
    grid[ix(c.x+p[0]/2,c.y+p[1]/2)]=NONE;grid[ix(x,y)]=NONE;st.push({x:x,y:y});m=true;break;}}
  if(!m)st.pop();}
 const h=AR()*.05*(3-Math.max(0,wl))|0;
 for(let i=0;i<h;i++)grid[ix(1+(rnd()*(COLS-2)|0),1+(rnd()*(ROWS-2)|0))]=NONE;}
/* 9.6 */
function mVolc(){grid.fill(NONE);
 const a=COLS>>1,b=ROWS>>1,R=Math.max(3,COLS*.14|0);crater={x:a,y:b,r:R};
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const d=Math.hypot(x-a,y-b);
  if(d<=R*.5)grid[ix(x,y)]=LAVA;else if(d<=R)grid[ix(x,y)]=WALL;}
 for(let k=0;k<4;k++){const an=rnd()*6.28;
  for(let r=R*.45;r<=R+1;r+=.5){
   const x=Math.round(a+Math.cos(an)*r),y=Math.round(b+Math.sin(an)*r);
   if(x>0&&y>0&&x<COLS-1&&y<ROWS-1&&grid[ix(x,y)]===WALL)grid[ix(x,y)]=NONE;}}
 const n=AR()*.015*(Math.max(0,wl)+1)|0;
 for(let i=0;i<n;i++){const c=rc();if(grid[ix(c.x,c.y)]===NONE)grid[ix(c.x,c.y)]=WALL;}
 for(let i=0;i<6;i++)blob(SAND,10+(rnd()*12|0));
 for(let i=0;i<3;i++)blob(ICE,6+(rnd()*8|0));
 for(let i=0;i<2;i++)blob(BOOST,4);
 for(let i=0;i<2;i++)blob(UPDR,3);}
/* 9.7 */
function blob(t,s){let x,y,g=0;
 do{x=rnd()*COLS|0;y=rnd()*ROWS|0;g++;}while(grid[ix(x,y)]!==NONE&&g<250);
 if(g>=250)return;
 for(let i=0;i<s;i++){if(grid[ix(x,y)]===NONE)grid[ix(x,y)]=t;
  const d=[[1,0],[-1,0],[0,1],[0,-1]][rnd()*4|0];
  x=Math.min(COLS-1,Math.max(0,x+d[0]));y=Math.min(ROWS-1,Math.max(0,y+d[1]));}}
function terrains(){if(!tl)return;
 const s=[0,.5,1,1.7][tl],a=AR();
 [[SAND,a*.010*s|0,14],[ICE,a*.007*s|0,12],[LAVA,a*.006*s|0,7],
  [BOOST,a*.004*s|0,4],[POIS,a*.004*s|0,6],[UPDR,a*.003*s|0,3]]
 .forEach(p=>{for(let i=0;i<p[1];i++)blob(p[0],p[2]+(rnd()*p[2]|0));});}
/* 9.8 */
function genMap(){
 const d=wl>=0?[.30,.40,.48][wl]:0,len=Math.max(4,COLS*.18|0);
 let spawn=null;
 for(let n=0;n<40;n++){
  grid=new Uint8Array(AR());
  if(kind==="duo"||kind==="open")grid.fill(NONE);
  else if(kind==="volcano")mVolc();
  else if(kind==="islands")mIsl();
  else if(wl<0)grid.fill(NONE);
  else if(kind==="cave")mCave(d);
  else if(kind==="maze")mMaze();
  if(kind!=="volcano"&&kind!=="duo"&&kind!=="islands"&&kind!=="open")terrains();
  if(kind==="duo"){spawn=true;break;}
  if(kind==="islands"){spawn=islandSpawn(len);if(spawn)break;continue;}
  spawn=findSpawn(len);if(spawn)break;}
 if(!spawn&&kind==="islands"){bigIslands();spawn=islandSpawn(len);}
 if(!spawn&&kind!=="islands"){const sy=1+(rnd()*(ROWS-2)|0);
  for(let x=0;x<Math.max(8,COLS*.3|0);x++)grid[ix(x,sy)]=NONE;
  spawn={x:len,y:sy,d:{x:1,y:0}};}
 lastSpawn=spawn===true?null:spawn;
 lava=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(grid[ix(x,y)]===LAVA)lava.push({x:x,y:y});}
