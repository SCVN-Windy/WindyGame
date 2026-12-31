'use strict';
const assert = require('node:assert/strict');
const g = require('../src/game.js');
const { N, POWER, power, makeSpecial, matches, planMatches, rotated, specialPlan, collapse } = g;
const blank = () => Array.from({length:N}, () => Array(N).fill(-1));
const createdPower = p => power([...p.creations.values()][0]);
let b = Array.from({length:N}, (_,r)=>Array.from({length:N},(_,c)=>(r*2+c)%6));
let move=rotated(b,'x',2,1);
assert.equal(move[2][0],b[2][N-1]);
assert.deepEqual(rotated(move,'x',2,-1),b);
move=rotated(b,'y',0,-2);
assert.equal(move[N-2][0],b[0][0]);
assert.deepEqual(rotated(move,'y',0,2),b);
b=blank();for(let c=1;c<=4;c++) b[2][c]=1;
let p=planMatches(b,2*N+2);
assert.equal(createdPower(p),POWER.H);assert.equal(p.hits.size,3);
b=blank();for(let r=1;r<=4;r++)b[r][3]=2;
p=planMatches(b);assert.equal(createdPower(p),POWER.V);
b=blank();for(let c=0;c<5;c++)b[1][c]=3;
p=planMatches(b);assert.equal(createdPower(p),POWER.ALL);
b=blank();for(let c=1;c<4;c++)b[2][c]=4;for(let r=1;r<4;r++)b[r][2]=4;
p=planMatches(b);assert.equal(createdPower(p),POWER.CROSS);
b=Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>(r*2+c)%6));
b[2][3]=makeSpecial(1,POWER.H);b[2][5]=makeSpecial(3,POWER.V);
p=specialPlan(b,2*N+3);assert.equal(p.hits.size,13);assert.equal(p.effects.length,2);
b[4][5]=makeSpecial(2,POWER.ALL);
p=specialPlan(b,2*N+3);assert.equal(p.hits.size,49);assert.equal(p.effects.length,3);
for(let s of [1,2]){
 b=g.makeEasyBoard();assert.equal(matches(b).size,0);
 const a=rotated(b,'x',3,s);p=planMatches(a);assert.equal(createdPower(p),POWER.CROSS);
 assert.equal(p.hits.size,4);assert.equal(p.creations.size,1);
}
b=g.makeRainbowBoard();assert.equal(matches(b).size,0);
let a=rotated(b,'x',3,1);p=planMatches(a,24);assert.equal(createdPower(p),POWER.ALL);assert.equal(p.hits.size,4);
p.hits.forEach(i=>a[Math.floor(i/N)][i%N]=-1);for(let[i,t]of p.creations)a[Math.floor(i/N)][i%N]=t;
let c=collapse(a).board;let idx=g.powerIndex(c,POWER.ALL);
assert(idx>=0);assert.equal(specialPlan(c,idx).hits.size,N*N);
for(let i=0;i<50;i++){b=g.makeBoard();assert.equal(matches(b).size,0);const h=g.findMove(b);assert(h);assert(matches(rotated(b,h.axis,h.index,h.shift)).size>=3);}
console.log('All Sugar Loop gameplay tests passed.');
