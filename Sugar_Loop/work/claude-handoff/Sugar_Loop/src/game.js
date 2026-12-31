'use strict';
const N=7,C=100,W=N*C,TYPES=6,GOAL=2500,MAX_MOVES=24;
const palette=[
{light:'#ffb3cf',base:'#ff5d9b',dark:'#c62b67',glow:'#ffedf6',shape:'berry'},
{light:'#ffe7a0',base:'#ffbd43',dark:'#df801e',glow:'#fff9d9',shape:'diamond'},
{light:'#baffdf',base:'#52dcb6',dark:'#169d84',glow:'#ecfff4',shape:'ring'},
{light:'#c5dcff',base:'#5e95ff',dark:'#355acd',glow:'#f2f6ff',shape:'capsule'},
{light:'#e3c8ff',base:'#aa76f5',dark:'#773ac6',glow:'#faf1ff',shape:'flower'},
{light:'#ffc3a0',base:'#ff8961',dark:'#cf4b3d',glow:'#fff0df',shape:'star'}];
const mod=(x,n=N)=>(x%n+n)%n;
const randomType=()=>Math.floor(Math.random()*TYPES);
const POWER={NONE:0,H:1,V:2,ALL:3,CROSS:4};
const color=t=>t<0?-1:t%TYPES;
const power=t=>t<0?0:Math.floor(t/TYPES);
const makeSpecial=(t,p)=>color(t)+p*TYPES;
const namePower=p=>({1:'Nổ ngang',2:'Nổ dọc',3:'Cầu vồng',4:'Nổ chữ thập'}[p]||'');
function matchRuns(b){
 const runs=[];
 for(let r=0;r<N;r++)for(let c=0;c<N;){
  let t=color(b[r][c]),j=c+1;while(j<N&&color(b[r][j])===t)j++;
  if(t>=0&&j-c>=3)runs.push({axis:'x',cells:Array.from({length:j-c},(_,k)=>r*N+c+k)});c=j;
 }
 for(let c=0;c<N;c++)for(let r=0;r<N;){
  let t=color(b[r][c]),j=r+1;while(j<N&&color(b[j][c])===t)j++;
  if(t>=0&&j-r>=3)runs.push({axis:'y',cells:Array.from({length:j-r},(_,k)=>(r+k)*N+c)});r=j;
 }
 return runs;
}
function matches(b){return new Set(matchRuns(b).flatMap(r=>r.cells))}
function expandBlast(b,initial,protectedCells=new Set()){
 const hits=new Set([...initial].filter(i=>!protectedCells.has(i))),queue=[...hits],effects=[],activated=new Set();
 for(let q=0;q<queue.length;q++){
  let i=queue[q],r=Math.floor(i/N),c=i%N,p=power(b[r][c]);if(!p||activated.has(i))continue;
  activated.add(i);effects.push({i,r,c,p});let blast=[];
  if(p===POWER.H||p===POWER.CROSS)for(let x=0;x<N;x++)blast.push(r*N+x);
  if(p===POWER.V||p===POWER.CROSS)for(let y=0;y<N;y++)blast.push(y*N+c);
  if(p===POWER.ALL)for(let k=0;k<N*N;k++)blast.push(k);
  for(let k of blast)if(!hits.has(k)&&!protectedCells.has(k)){hits.add(k);queue.push(k)}
 }
 return {hits,effects,creations:new Map()};
}
function planMatches(b,preferred=-1){
 const runs=matchRuns(b),groups=[];
 for(const run of runs){
  let group={runs:[run],cells:new Set(run.cells)};
  for(let i=groups.length-1;i>=0;i--)if([...groups[i].cells].some(k=>group.cells.has(k))){
   group.runs.push(...groups[i].runs);for(let k of groups[i].cells)group.cells.add(k);groups.splice(i,1);
  }
  groups.push(group);
 }
 const all=new Set(runs.flatMap(r=>r.cells)),creations=new Map();
 for(let g of groups){
  let longest=g.runs.reduce((a,b)=>a.cells.length>=b.cells.length?a:b);
  let p=longest.cells.length>=5?POWER.ALL:g.runs.length>1?POWER.CROSS:longest.cells.length===4?(longest.axis==='x'?POWER.H:POWER.V):POWER.NONE;
  if(!p)continue;
  let eligible=[...g.cells].filter(i=>!power(b[Math.floor(i/N)][i%N]));
  if(!eligible.length)continue;
  let intersection=g.runs.length>1?eligible.find(i=>g.runs.filter(r=>r.cells.includes(i)).length>=2):undefined;
  let anchor=eligible.includes(preferred)?preferred:intersection??eligible[Math.floor(eligible.length/2)];
  creations.set(anchor,makeSpecial(b[Math.floor(anchor/N)][anchor%N],p));
 }
 let plan=expandBlast(b,all,new Set(creations.keys()));plan.creations=creations;return plan;
}
function specialPlan(b,i){return expandBlast(b,new Set([i]))}
function specialIndex(b){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(power(b[r][c]))return r*N+c;return -1}
function rotated(b,axis,index,shift){
 const out=b.map(r=>r.slice());
 if(axis==='x') for(let c=0;c<N;c++) out[index][mod(c+shift)]=b[index][c];
 else for(let r=0;r<N;r++) out[mod(r+shift)][index]=b[r][index];
 return out;
}
function findMove(b){
 let best=null,bestRank=0;
 for(let s of [1,-1,2,-2,3,-3])for(let axis of ['x','y'])for(let index=0;index<N;index++){
  const runs=matchRuns(rotated(b,axis,index,s));if(!runs.length)continue;
  const hits=new Set(runs.flatMap(r=>r.cells)),largest=Math.max(...runs.map(r=>r.cells.length));
  let rank=largest*100+hits.size*2-Math.abs(s);if(rank>bestRank){bestRank=rank;best={axis,index,shift:s,hits,largest}}
 }
 return best;
}
const EASY_MOVES=8;
const EASY_LAYOUT=[
 [2,4,4,2,3,5,3],
 [0,2,1,3,3,5,0],
 [1,4,4,5,4,0,1],
 [2,2,1,3,1,1,2],
 [2,1,2,1,1,2,5],
 [5,4,2,2,3,2,4],
 [4,2,3,1,5,4,0]
];
const RAINBOW_LAYOUT=[
 [2,4,3,4,1,1,0],
 [0,4,0,1,4,2,3],
 [5,2,4,1,2,3,3],
 [0,2,1,0,1,1,2],
 [3,4,4,1,0,1,4],
 [3,4,0,1,5,5,0],
 [5,1,0,2,1,2,3]
];
function makeEasyBoard(){return EASY_LAYOUT.map(row=>row.slice())}
function makeRainbowBoard(){return RAINBOW_LAYOUT.map(row=>row.slice())}
function findPowerMove(b,wanted){
 for(let shift of [1,-1,2,-2,3,-3])for(let axis of ['x','y'])for(let index=0;index<N;index++){
  const next=rotated(b,axis,index,shift),plan=planMatches(next);
  if([...plan.creations.values()].some(t=>power(t)===wanted))return {axis,index,shift,largest:wanted===POWER.ALL?5:3,targetPower:wanted};
 }
 return null;
}
// First slide of the shortest route (one or two slides) to a wanted special. Only follows first slides
// that match nothing, because a match refills the board with random candies.
function findPowerRoute(b,wanted){
 const direct=findPowerMove(b,wanted);if(direct)return {...direct,steps:1};
 for(let shift of [1,-1,2,-2,3,-3])for(let axis of ['x','y'])for(let index=0;index<N;index++){
  const next=rotated(b,axis,index,shift);
  if(!matchRuns(next).length&&findPowerMove(next,wanted))return {axis,index,shift,largest:0,steps:2};
 }
 return null;
}
// Unmatched slides since the tutorial layout, so a wrong slide can be guided back. Opposite slides cancel out.
function pushSlide(list,axis,index,shift){
 const last=list[list.length-1];
 if(!last||last.axis!==axis||last.index!==index)return [...list,{axis,index,shift:mod(shift)}];
 const total=mod(last.shift+shift);return total?[...list.slice(0,-1),{axis,index,shift:total}]:list.slice(0,-1);
}
function undoSlide(list){
 const last=list[list.length-1];if(!last)return null;
 return {axis:last.axis,index:last.index,shift:last.shift>N/2?N-last.shift:-last.shift,largest:0,undo:true};
}
function findCrossMove(b){return findPowerMove(b,POWER.CROSS)}
function findRainbowMove(b){return findPowerMove(b,POWER.ALL)}
function powerIndex(b,wanted){return b.flat().findIndex(t=>power(t)===wanted)}
function crossIndex(b){return powerIndex(b,POWER.CROSS)}
function makeBoard(){
 let b;
 do{
 b=Array.from({length:N},()=>Array(N).fill(-1));
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){
  let t;do{t=randomType()}while((c>=2&&b[r][c-1]===t&&b[r][c-2]===t)||(r>=2&&b[r-1][c]===t&&b[r-2][c]===t));
  b[r][c]=t;
 }
 }while(!findMove(b));
 return b;
}
function collapse(b){
 const out=Array.from({length:N},()=>Array(N).fill(-1)),moves=[];
 for(let c=0;c<N;c++){
  let dest=N-1;
  for(let r=N-1;r>=0;r--)if(b[r][c]>=0){out[dest][c]=b[r][c];moves.push({r:dest,c,t:b[r][c],from:r});dest--}
  let k=0;while(dest>=0){const t=randomType();out[dest][c]=t;moves.push({r:dest,c,t,from:-(++k)});dest--}
 }
 return {board:out,moves};
}
if(typeof module!=='undefined') module.exports={N,POWER,color,power,makeSpecial,matches,matchRuns,planMatches,specialPlan,specialIndex,rotated,findMove,makeBoard,collapse,makeEasyBoard,findCrossMove,crossIndex,makeRainbowBoard,findRainbowMove,powerIndex,findPowerMove,findPowerRoute,pushSlide,undoSlide};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d'),wrap=document.querySelector('.board-wrap');
let gameMode='rainbow',trainingMade=false,trainingBlasted=false;
let board=makeRainbowBoard(),score=0,movesLeft=EASY_MOVES,shuffles=1,busy=false,ended=false,drag=null,guide={axis:'x',index:3,shift:1,targetPower:POWER.ALL},sel=null,audioOn=false,audio,comboTimer,run=0;
let slides=[]; // null once a match has changed the tutorial board
const isTraining=()=>gameMode!=='classic';
const isRainbow=()=>gameMode==='rainbow';
const wantedPower=()=>isRainbow()?POWER.ALL:POWER.CROSS;
const trainingBoard=()=>isRainbow()?makeRainbowBoard():makeEasyBoard();
const trainingLayout=()=>isRainbow()?RAINBOW_LAYOUT:EASY_LAYOUT;
let canvasScale=Math.min(2,window.devicePixelRatio||1);canvas.width=W*canvasScale;canvas.height=W*canvasScale;ctx.scale(canvasScale,canvasScale);
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function fillRound(x,y,w,h,r,col){rr(x,y,w,h,r);ctx.fillStyle=col;ctx.fill()}
function shape(kind){
 ctx.beginPath();
 if(kind==='berry'){ctx.roundRect(-32,-32,64,64,20)}
 else if(kind==='diamond'){ctx.moveTo(0,-40);ctx.quadraticCurveTo(7,-41,13,-31);ctx.lineTo(34,-10);ctx.quadraticCurveTo(43,0,34,10);ctx.lineTo(12,34);ctx.quadraticCurveTo(0,44,-12,34);ctx.lineTo(-35,11);ctx.quadraticCurveTo(-44,0,-35,-11);ctx.lineTo(-12,-34);ctx.quadraticCurveTo(-5,-41,0,-40);ctx.closePath()}
 else if(kind==='ring'){ctx.arc(0,0,35,0,Math.PI*2)}
 else if(kind==='capsule'){ctx.roundRect(-35,-25,70,50,25)}
 else if(kind==='flower'){
   for(let i=0;i<=90;i++){let a=Math.PI*2*i/90-Math.PI/2;let rad=31+5*Math.cos(6*(a+Math.PI/2));const x=rad*Math.cos(a),y=rad*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath()
 }else{
   for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,rad=i%2===0?39:25;let x=rad*Math.cos(a),y=rad*Math.sin(a);let a2=a+Math.PI/5,rad2=i%2===0?25:39;let nx=rad2*Math.cos(a2),ny=rad2*Math.sin(a2);if(i===0)ctx.moveTo((x+nx)/2,(y+ny)/2);else ctx.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)}ctx.closePath()
 }
}
// Candy art from candy-art.js: sprites[power][color], pre-composed once with stripes and shadow. Vector art is the fallback until loaded.
const sprites={};
let rainbowSprite=null;
function composeSprites(images,overlays){
 const make=()=>{const k=document.createElement('canvas');k.width=k.height=200;return k};
 for(const p of [POWER.NONE,POWER.H,POWER.V,POWER.CROSS])sprites[p]=images.map(im=>{
  const k=make(),c=k.getContext('2d');c.drawImage(im,0,0);
  if(p){c.shadowColor='#1a0d3a99';c.shadowBlur=7;c.shadowOffsetY=4;const size=p===POWER.CROSS?150:160,o=(200-size)/2;c.drawImage(overlays[p===POWER.H?0:p===POWER.V?1:2],o,o-3,size,size)}
  const out=make(),o=out.getContext('2d');o.shadowColor='#09091fba';o.shadowBlur=10;o.shadowOffsetY=6;o.drawImage(k,0,0);return out;
 });
 rainbowSprite=make();const c=rainbowSprite.getContext('2d');c.shadowColor='#09091fba';c.shadowBlur=10;c.shadowOffsetY=6;c.drawImage(overlays[3],0,0);
 // Side panel icons use the same art as the board.
 for(const [cls,art] of [['horizontal',sprites[POWER.H][0]],['vertical',sprites[POWER.V][2]],['cross',sprites[POWER.CROSS][4]],['rainbow',rainbowSprite]]){
  const el=document.querySelector('.bonus-candy.'+cls);el.textContent='';el.style.cssText='background:url('+art.toDataURL()+') center/38px no-repeat;box-shadow:none;border-radius:0';
 }
}
Promise.all([...CANDY_ART,...POWER_ART].map(src=>{const im=new Image();im.src=src;return im.decode().then(()=>im)})).then(images=>{composeSprites(images.slice(0,TYPES),images.slice(TYPES));if(!busy&&!drag)render()}).catch(e=>console.error('Candy art failed to load',e));
function candy(x,y,t,scale=1,alpha=1){
 if(t<0)return;let p=palette[color(t)],bonus=power(t);ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 if(bonus===POWER.ALL){
  if(rainbowSprite){ctx.drawImage(rainbowSprite,-50,-50,100,100);ctx.restore();return}
  ctx.shadowColor='#d7b9ff';ctx.shadowBlur=13;ctx.beginPath();ctx.arc(0,3,36,0,Math.PI*2);ctx.fillStyle='#241c55';ctx.fill();ctx.shadowBlur=0;
  for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,35,j*Math.PI/3,(j+1)*Math.PI/3);ctx.closePath();ctx.fillStyle=palette[j].base;ctx.fill()}
  let g=ctx.createRadialGradient(-10,-14,4,0,0,36);g.addColorStop(0,'#ffffffad');g.addColorStop(.5,'#ffffff10');g.addColorStop(1,'#1e124d60');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,35,0,7);ctx.fill();ctx.strokeStyle='#fff6d9';ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.fillStyle='#fff8df';ctx.fill();ctx.fillStyle='#48306c';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,0);ctx.restore();return
 }

 if(sprites[bonus])ctx.drawImage(sprites[bonus][color(t)],-50,-50,100,100);else{
 // The dark lower edge gives each crystal candy a solid, rounded profile.
 ctx.save();ctx.translate(0,7);ctx.shadowColor='#09091fba';ctx.shadowBlur=6;ctx.shadowOffsetY=4;shape(p.shape);ctx.fillStyle=p.dark;ctx.fill();ctx.restore();
 shape(p.shape);const g=ctx.createLinearGradient(-18,-35,22,36);g.addColorStop(0,p.light);g.addColorStop(.45,p.base);g.addColorStop(1,p.dark);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle=p.light+'d0';ctx.stroke();
 ctx.save();shape(p.shape);ctx.clip();const sh=ctx.createRadialGradient(-19,-24,1,-12,-20,48);sh.addColorStop(0,'#ffffffaa');sh.addColorStop(.42,'#ffffff38');sh.addColorStop(1,'#ffffff00');ctx.fillStyle=sh;ctx.fillRect(-45,-45,90,90);
 ctx.beginPath();ctx.ellipse(-12,-19,17,6,-.33,0,Math.PI*2);ctx.fillStyle=p.glow+'ac';ctx.fill();ctx.beginPath();ctx.ellipse(-23,-12,4,3,-.7,0,Math.PI*2);ctx.fillStyle='#ffffffb5';ctx.fill();
 if(p.shape==='ring'){const ring=ctx.createRadialGradient(0,0,2,0,0,24);ring.addColorStop(0,p.dark);ring.addColorStop(.63,p.dark);ring.addColorStop(.8,p.base);ring.addColorStop(1,p.light);ctx.fillStyle=ring;ctx.beginPath();ctx.arc(0,1,21,0,Math.PI*2);ctx.fill();ctx.fillStyle='#287c72';ctx.beginPath();ctx.arc(0,1,10,0,Math.PI*2);ctx.fill()}
 if(p.shape==='berry'){ctx.fillStyle='#fff3f42e';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-12+i*12,7,4,0,7);ctx.fill()}}
 if(p.shape==='capsule'){ctx.strokeStyle='#cce7ff7a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-17);ctx.lineTo(-6,17);ctx.stroke();ctx.strokeStyle='#2854b83e';ctx.beginPath();ctx.moveTo(2,-16);ctx.lineTo(2,16);ctx.stroke()}
 if(p.shape==='flower'){ctx.fillStyle='#f7d9ff8a';ctx.beginPath();ctx.arc(0,1,9,0,7);ctx.fill();ctx.fillStyle='#8349c8';ctx.beginPath();ctx.arc(0,1,5,0,7);ctx.fill()}
 if(p.shape==='diamond'){ctx.strokeStyle='#fff3ad6b';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(24,0);ctx.lineTo(0,24);ctx.lineTo(-24,0);ctx.closePath();ctx.stroke()}
 if(p.shape==='star'){ctx.fillStyle='#ffdfaa64';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill()}
 if(bonus){
  ctx.save();ctx.strokeStyle='#fff8e7';ctx.lineWidth=9;ctx.lineCap='round';ctx.shadowColor='#fff5d8';ctx.shadowBlur=7;
  if(bonus===POWER.H||bonus===POWER.CROSS){ctx.beginPath();ctx.moveTo(-36,0);ctx.lineTo(36,0);ctx.stroke()}
  if(bonus===POWER.V||bonus===POWER.CROSS){ctx.beginPath();ctx.moveTo(0,-36);ctx.lineTo(0,36);ctx.stroke()}
  ctx.restore();
 }
 ctx.restore();
 }
 if(bonus&&!sprites[bonus]){ctx.beginPath();ctx.arc(29,-29,11,0,7);ctx.fillStyle='#fff0a3';ctx.fill();ctx.strokeStyle='#8d5d31';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#63426b';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bonus===POWER.H?'↔':bonus===POWER.V?'↕':'+',29,-29)}
 ctx.restore();
}
function base(){
 ctx.clearRect(0,0,W,W);ctx.fillStyle='#191739';ctx.fillRect(0,0,W,W);
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){let col=(r+c)%2?'#282449':'#302b53';fillRound(c*C+3,r*C+3,C-6,C-6,13,col)}
}
function lineHighlight(axis,idx,col='#8df6d3'){
 ctx.save();ctx.fillStyle=col+'24';ctx.strokeStyle=col+'cc';ctx.lineWidth=3;
 let x=axis==='x'?2:idx*C+2,y=axis==='x'?idx*C+2:2,w=axis==='x'?W-4:C-4,h=axis==='x'?C-4:W-4;
 rr(x,y,w,h,14);ctx.fill();ctx.stroke();ctx.restore()
}
function render(opts={}){
 base();const active=opts.slide||drag;
 if(active?.axis)lineHighlight(active.axis,active.index);
 else if(guide?.axis)lineHighlight(guide.axis,guide.index,'#ffd77b');
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,W);ctx.clip();
 if(opts.falls){
  for(let f of opts.falls)candy(f.c*C+C/2,(f.from+(f.r-f.from)*opts.p)*C+C/2,f.t)
 }else{
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
   let t=board[r][c],x=c*C+C/2,y=r*C+C/2;
   if(active?.axis==='x'&&r===active.index){let u=mod(x+active.delta,W);for(let k=-1;k<=1;k++)candy(u+k*W,y,t)}
   else if(active?.axis==='y'&&c===active.index){let u=mod(y+active.delta,W);for(let k=-1;k<=1;k++)candy(x,u+k*W,t)}
   else if(opts.clear?.has(r*N+c))candy(x,y,t,1-opts.p*.76,1-opts.p);
   else candy(x,y,t)
  }
 }
 if(opts.effects?.length){
  const f=1-opts.p,flash=Math.sin(Math.PI*opts.p)*.75;
  for(const e of opts.effects){
   const x=e.c*C+C/2,y=e.r*C+C/2;
   const beam=(ax)=>{let grad=ax==='x'?ctx.createLinearGradient(0,y-40,0,y+40):ctx.createLinearGradient(x-40,0,x+40,0);grad.addColorStop(0,'#fff4a400');grad.addColorStop(.5,'#fff7c9');grad.addColorStop(1,'#fff4a400');ctx.globalAlpha=flash;ctx.fillStyle=grad;if(ax==='x')ctx.fillRect(0,y-40,W,80);else ctx.fillRect(x-40,0,80,W)};
   if(e.p===POWER.H||e.p===POWER.CROSS)beam('x');
   if(e.p===POWER.V||e.p===POWER.CROSS)beam('y');
   if(e.p===POWER.ALL){
    ctx.globalAlpha=flash*.8;const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(W/2,opts.p*W*1.5));g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#ffc8f3');g.addColorStop(.7,'#b8ffeb');g.addColorStop(1,'#8c9bff00');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
   }
  }
  ctx.globalAlpha=1;
 }
 if(opts.clear&&opts.p>0){
  for(let i of opts.clear){
   const x=(i%N)*C+C/2,y=(Math.floor(i/N))*C+C/2,t=board[Math.floor(i/N)][i%N],p=palette[color(t)]||palette[0];
   for(let j=0;j<6;j++){let a=j*Math.PI/3+(i%7)*.23;let d=opts.p*(26+j*2);ctx.globalAlpha=(1-opts.p)*.9;ctx.fillStyle=j%2?'#fff5d5':p.light;ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(1,5*(1-opts.p)),0,7);ctx.fill()}
  }
  ctx.globalAlpha=1;
 }
 if(sel&&!active&&!opts.falls){ctx.strokeStyle='#e1fcee';ctx.lineWidth=3;rr(sel.c*C+4,sel.r*C+4,C-8,C-8,12);ctx.stroke()}
 ctx.restore()
}
function showStatus(s){$('status').textContent=s}
function update(){
 const easy=isTraining(),rainbow=isRainbow(),step=trainingBlasted?2:trainingMade?1:0;
 $('score').textContent=score.toLocaleString('vi-VN');$('moves').textContent=movesLeft;$('moves').parentElement.classList.toggle('low',movesLeft<=2);
 $('targetLabel').textContent=easy?'NHIỆM VỤ':'MỤC TIÊU';$('targetValue').textContent=easy?(rainbow?'5 KẸO':'T / L'):'2.500';
 $('levelName').textContent=easy?(rainbow?'Màn dễ · Cầu vồng':'Màn dễ · Chữ T / L'):'Màn thường · Vườn kẹo';
 $('resetName').textContent=easy?(rainbow?'Ghép 5':'T / L'):'Màn thường';
 $('stepCreateText').textContent=rainbow?'Ghép 5 viên':'Tạo T / L';$('stepBlastText').textContent=rainbow?'Nổ toàn bàn':'Kích hoạt nổ';
 $('mission').hidden=!easy;
 $('stepCreate').classList.toggle('done',trainingMade);$('stepBlast').classList.toggle('done',trainingBlasted);
 $('stepCreate').setAttribute('aria-checked',String(trainingMade));$('stepBlast').setAttribute('aria-checked',String(trainingBlasted));
 $('modeEasy').setAttribute('aria-pressed',String(gameMode==='easy'));$('modeRainbow').setAttribute('aria-pressed',String(rainbow));$('modeClassic').setAttribute('aria-pressed',String(!easy));
 $('modeEasy').disabled=busy;$('modeRainbow').disabled=busy;$('modeClassic').disabled=busy;
 let p=easy?step*50:Math.min(100,Math.round(score/GOAL*100));$('bar').style.width=p+'%';$('percent').textContent=easy?step+'/2':p+'%';
 $('progress').setAttribute('aria-label',easy?'Tiến độ nhiệm vụ':'Tiến độ điểm');$('progress').setAttribute('aria-valuemax',easy?2:GOAL);$('progress').setAttribute('aria-valuenow',easy?step:Math.min(score,GOAL));$('shuffleCount').textContent=shuffles+' lần';
 $('hint').disabled=busy||ended;$('shuffle').disabled=busy||ended||!shuffles;$('reset').disabled=busy;
}
function beep(freq=440,duration=.08){
 if(!audioOn)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 let osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(freq*1.25,audio.currentTime+duration);gain.gain.setValueAtTime(.085,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch(e){}
}
function combo(s){clearTimeout(comboTimer);$('combo').textContent=s;$('combo').classList.add('show');comboTimer=setTimeout(()=>$('combo').classList.remove('show'),700)}
function tween(ms,fn){return new Promise(resolve=>{const start=performance.now();function step(t){let p=Math.min(1,(t-start)/ms);fn(p);if(p<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)})}
function rail(axis){wrap.classList.toggle('horiz',axis==='x');wrap.classList.toggle('vert',axis==='y')}
function openModal(title,text,mark,action,close='Đóng'){$('modalClose').textContent=close;$('modalTitle').textContent=title;$('modalText').textContent=text;$('modalMark').textContent=mark;$('modalAction').textContent=action.label;$('modalAction').onclick=()=>{$('modal').close();action.fn?.()};if(!$('modal').open)$('modal').showModal()}
function endGame(won){
 ended=true;update();
 let message;
 if(isRainbow())message=won?'Bạn đã ghép 5 viên cùng màu và kích hoạt kẹo cầu vồng, phá hủy toàn bộ 49 ô!':'Chưa hoàn thành nhiệm vụ. Kéo hàng 4 sang phải 1 ô để ghép 5 viên vàng, sau đó chạm vào kẹo cầu vồng.';
 else if(isTraining())message=won?'Bạn đã tạo và kích hoạt kẹo chữ T/L thành công! Thử lại để ghép hình còn lại.':'Bạn chưa hoàn thành nhiệm vụ. Kéo hàng 4 sang phải 1 ô để tạo L hoặc 2 ô để tạo T.';
 else message=won?'Bạn đã đạt mục tiêu '+score.toLocaleString('vi-VN')+' điểm.':'Bạn đạt '+score.toLocaleString('vi-VN')+' / '+GOAL.toLocaleString('vi-VN')+' điểm. Thử thêm lần nữa nhé!';
 openModal(won?'Tuyệt vời!':'Hết lượt rồi!',message,won?'★':'↻',{label:'Chơi lại',fn:reset})
}
async function resolveMatches(preferred=-1,initialPlan=null){
 let chain=0,plan=initialPlan||planMatches(board,preferred);
 while(plan.hits.size){
  chain++;let {hits,effects,creations}=plan,earned=hits.size*50*chain;score+=earned;
  if(isTraining()){
   if([...creations.values()].some(t=>power(t)===wantedPower()))trainingMade=true;
   if(effects.some(e=>e.p===wantedPower())){trainingMade=true;trainingBlasted=true}
  }
  update();
  let names=[...new Set([...creations.values()].map(t=>namePower(power(t))))];
  let all=effects.some(e=>e.p===POWER.ALL),multi=effects.length>1;
  combo(all?'RAINBOW BLAST!':multi?'SUPER COMBO!':effects.length?namePower(effects[0].p).toUpperCase()+'!':names.length?'KẸO ĐẶC BIỆT!':chain>1?'COMBO ×'+chain:'+'+earned);
  showStatus(all?'Nổ tất cả màu! +'+earned:multi?'Nổ liên hoàn '+effects.length+' kẹo đặc biệt! +'+earned:effects.length?namePower(effects[0].p)+'! +'+earned:names.length?'Nhận '+names.join(' + ')+' · chạm để nổ!':'Ghép '+hits.size+' viên · +'+earned+' điểm');
  beep(effects.length?750:420+chain*110,effects.length?.24:.15);
  await tween(effects.length?480:220,p=>render({clear:hits,effects,p}));
  hits.forEach(i=>board[Math.floor(i/N)][i%N]=-1);
  for(let [i,t] of creations)board[Math.floor(i/N)][i%N]=t;
  if(creations.size){render();await new Promise(r=>setTimeout(r,180))}
  let next=collapse(board);
  await tween(295,p=>render({falls:next.moves,p:1-Math.pow(1-p,3)}));board=next.board;render();plan=planMatches(board);
 }
 if(!chain)showStatus('Chưa có chuỗi 3 viên. Hãy thử cách khác!');
 return chain;
}
function finishTurn(matched){
 const easy=isTraining();
 if(easy?trainingMade&&trainingBlasted:score>=GOAL){busy=false;endGame(true);return}
 if(movesLeft===0){busy=false;endGame(false);return}
 if(easy&&trainingMade&&!trainingBlasted){
  const i=powerIndex(board,wantedPower());
  if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus(isRainbow()?'Đã tạo kẹo cầu vồng! Chạm vào kẹo sáng viền để nổ toàn bàn.':'Đã tạo kẹo chữ thập! Chạm vào kẹo sáng viền để nổ.');render()}
 }else if(!findMove(board)&&specialIndex(board)<0){
  board=easy?trainingBoard():makeBoard();slides=[];showStatus('Không còn nước đi — tự động làm mới bàn!');render()
 }else if(easy)trainingGuide(matched?'Chưa đúng nhiệm vụ. ':'Chưa ghép được. ');
 busy=false;update();
}
async function activateSpecial(r,c){
 if(busy||ended||!power(board[r][c]))return;
 guide=null;sel=null;drag=null;canvas.classList.remove('dragging');rail(null);busy=true;movesLeft--;update();render();
 slides=null;await resolveMatches(-1,specialPlan(board,r*N+c));finishTurn(true);
}
async function commitSlide(axis,index,delta,origin=sel){
 if(busy||ended)return;
 let shift=Math.round(delta/C);guide=null;sel=null;busy=true;update();drag=null;canvas.classList.remove('dragging');
 if(!axis||!shift||mod(shift)===0){
  if(axis)await tween(120,p=>render({slide:{axis,index,delta:delta*(1-p)}}));rail(null);busy=false;render();update();return
 }
 rail(axis);
 await tween(120,p=>render({slide:{axis,index,delta:delta+(shift*C-delta)*(1-Math.pow(1-p,3))}}));
 board=rotated(board,axis,index,shift);movesLeft--;rail(null);beep(300);render();update();
 let preferred=origin?(axis==='x'?origin.r*N+mod(origin.c+shift):mod(origin.r+shift)*N+origin.c):-1;
 const matched=await resolveMatches(preferred)>0;slides=matched||!slides?null:pushSlide(slides,axis,index,shift);finishTurn(matched);
}
function pointerPos(e){let rect=canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*W/rect.height}}
canvas.addEventListener('pointerdown',e=>{
 if(busy||ended||drag||e.button!==0)return;e.preventDefault();clearTimeout(comboTimer);$('combo').classList.remove('show');
 const p=pointerPos(e);guide=null;sel=null;drag={id:e.pointerId,x:p.x,y:p.y,r:Math.max(0,Math.min(N-1,Math.floor(p.y/C))),c:Math.max(0,Math.min(N-1,Math.floor(p.x/C))),axis:null,index:0,delta:0};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');render()
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const p=pointerPos(e),dx=p.x-drag.x,dy=p.y-drag.y;
 if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>13){drag.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';drag.index=drag.axis==='x'?drag.r:drag.c;rail(drag.axis)}
 if(drag.axis){drag.delta=drag.axis==='x'?dx:dy;render();let count=Math.abs(Math.round(drag.delta/C)),dir=drag.axis==='x'?(drag.delta>=0?'phải':'trái'):(drag.delta>=0?'xuống':'lên');showStatus(count?'Trượt '+count+' ô sang '+dir+' · thả để ghép':'Tiếp tục kéo…')}
});
canvas.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.axis&&power(board[d.r][d.c]))activateSpecial(d.r,d.c);else commitSlide(d.axis,d.index,d.delta,d)
});
function cancel(e){if(drag&&e.pointerId===drag.id){drag=null;canvas.classList.remove('dragging');rail(null);render();showStatus('Kéo ngang hoặc dọc để tạo chuỗi kẹo!')}}
canvas.addEventListener('pointercancel',cancel);
canvas.addEventListener('lostpointercapture',cancel);
canvas.addEventListener('keydown',e=>{
 if(busy||ended)return;if((e.key==='Enter'||e.key===' ')&&sel&&power(board[sel.r][sel.c])){e.preventDefault();activateSpecial(sel.r,sel.c);return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();sel??={r:3,c:3};
 let axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?'x':'y';let s=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
 if(e.shiftKey){commitSlide(axis,axis==='x'?sel.r:sel.c,s*C);return}
 if(axis==='x')sel.c=mod(sel.c+s);else sel.r=mod(sel.r+s);guide=null;render();showStatus('Dùng Shift + phím mũi tên để trượt.')
});
function easyStartHint(){
 guide={axis:'x',index:3,shift:1,targetPower:wantedPower()};
 showStatus(isRainbow()?'Kéo hàng 4 sang phải 1 ô để ghép 5 viên vàng ở cột 4.':'Kéo hàng 4 sang phải 1 ô để ghép L, hoặc 2 ô để ghép T.');
 render()
}
const moveText=g=>(g.axis==='x'?'hàng ':'cột ')+(g.index+1)+' '+(g.axis==='x'?(g.shift>0?'sang phải':'sang trái'):(g.shift>0?'xuống':'lên'))+' '+Math.abs(g.shift)+' ô';
// Tutorial help always leads back to the mission: tap the special, finish it, undo a wrong slide, or restore the sample board.
function trainingGuide(prefix=''){
 sel=null;guide=null;
 const i=powerIndex(board,wantedPower());
 if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus(isRainbow()?'Chạm kẹo cầu vồng đang sáng viền để nổ toàn bàn!':'Chạm kẹo chữ thập đang sáng viền để kích hoạt!');render();return}
 if(JSON.stringify(board)===JSON.stringify(trainingLayout())){easyStartHint();return}
 const goal=isRainbow()?'tạo kẹo cầu vồng':'tạo kẹo chữ T/L';
 guide=slides?.length===1?undoSlide(slides):findPowerRoute(board,wantedPower())||undoSlide(slides||[]);
 if(guide)showStatus(prefix+'Kéo '+moveText(guide)+(guide.undo?' để về chỗ cũ.':guide.steps===2?' (bước 1/2) để '+goal+'.':' để '+goal+'!'));
 else if(shuffles)showStatus(prefix+'Bấm Xáo bảng để về bàn mẫu.');
 else{guide=findMove(board);if(guide)showStatus(prefix+'Kéo '+moveText(guide)+' để ghép và đổi kẹo mới.')}
 render();
}
$('hint').onclick=()=>{
 if(isTraining()){trainingGuide();if(guide){rail(guide.axis);setTimeout(()=>{if(!drag&&!busy)rail(null)},1200)}return}
 sel=null;guide=null;
 guide=findMove(board);
 if(guide){
  showStatus('Gợi ý: kéo '+moveText(guide)+(guide.largest>=4?' · tạo kẹo đặc biệt!':'.'));
  render();rail(guide.axis);setTimeout(()=>{if(!drag&&!busy)rail(null)},1200)
 }else{let i=specialIndex(board);if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus('Chạm kẹo đặc biệt được đánh dấu để kích hoạt!');render()}}
};
$('shuffle').onclick=()=>{
 if(busy||!shuffles||ended)return;shuffles--;guide=null;sel=null;slides=[];
 if(isTraining()){board=trainingBoard();trainingMade=false;trainingBlasted=false;easyStartHint()}
 else{board=makeBoard();render();showStatus('Đã xáo bảng kẹo!')}
 update();beep(500)
};
function reset(){
 if(busy)return;run++;score=0;movesLeft=isTraining()?EASY_MOVES:MAX_MOVES;shuffles=1;ended=false;slides=[];drag=null;guide=null;sel=null;trainingMade=false;trainingBlasted=false;
 board=isTraining()?trainingBoard():makeBoard();rail(null);clearTimeout(comboTimer);$('combo').classList.remove('show');
 if(isTraining())easyStartHint();else{render();showStatus('Kéo ngang hoặc dọc để tạo chuỗi kẹo!')}
 update()
}
function changeMode(mode){
 if(busy||gameMode===mode)return;
 const go=()=>{gameMode=mode;reset()},started=!ended&&movesLeft<(isTraining()?EASY_MOVES:MAX_MOVES);
 if(!started){go();return}
 openModal('Đổi màn chơi?','Ván đang chơi sẽ kết thúc và không được lưu lại.','⇄',{label:'Đổi màn',fn:go},'Ở lại');
}
$('modeEasy').onclick=()=>changeMode('easy');
$('modeRainbow').onclick=()=>changeMode('rainbow');
$('modeClassic').onclick=()=>changeMode('classic');
$('reset').onclick=()=>openModal(isTraining()?'Chơi lại màn dễ?':'Chơi lại màn thường?','Tiến độ hiện tại sẽ được đặt lại.','↻',{label:'Chơi lại',fn:reset});
$('help').onclick=()=>openModal('Cách chơi',isRainbow()?'Nhiệm vụ: ghép 5 viên cùng màu, sau đó kích hoạt kẹo cầu vồng.\n\nKéo hàng 4 sang phải một ô để hoàn thiện cột 4 gồm 5 viên vàng liên tiếp. Chạm kẹo cầu vồng để nổ tất cả 49 viên trên bàn.':isTraining()?'Nhiệm vụ: tạo rồi kích hoạt 1 kẹo chữ T/L.\n\nKéo hàng 4 sang phải 1 ô để ghép L, hoặc 2 ô để ghép T. Kẹo ở mép phải sẽ quay về mép trái.\n\nKhi kẹo chữ thập xuất hiện, chạm viên đó để nổ hàng và cột.':'Giữ một viên kẹo, kéo ngang hoặc dọc để di chuyển cả hàng/cột. Kẹo vượt biên sẽ quay lại mép đối diện.\n\nGhép 4 viên ngang/dọc để tạo kẹo nổ hàng/cột; ghép 5 viên thẳng hàng để tạo cầu vồng; ghép chữ T/L tạo nổ chữ thập.\n\nChạm kẹo đặc biệt để nổ (1 lượt). Đạt 2.500 điểm trong 24 lượt!','∞',{label:'Hiểu rồi'});
$('modalClose').onclick=()=>$('modal').close();
$('sound').setAttribute('aria-pressed','false');$('sound').onclick=()=>{audioOn=!audioOn;$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').setAttribute('aria-label',audioOn?'Tắt âm thanh':'Bật âm thanh');if(audioOn)beep(500)};
easyStartHint();update();
}
