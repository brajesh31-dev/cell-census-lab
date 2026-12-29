import test from 'node:test';
import assert from 'node:assert/strict';
import {census,Editor,SIZE,fromPreset,presets} from '../site/model.mjs';
function oracle(bits,n,k){
 const parents=bits.map((_,i)=>i),root=i=>{while(parents[i]!==i)i=parents[i];return i};let area=0,edges=0;
 for(let i=0;i<bits.length;i++){if(bits[i])area++;for(let j=i+1;j<bits.length;j++){if(bits[i]!==bits[j])continue;let dx=Math.abs(i%n-j%n),dy=Math.abs(Math.floor(i/n)-Math.floor(j/n));if(bits[i]&&dx+dy===1)edges++;let neighbors=bits[i]?k:12-k;if(neighbors===4?dx+dy===1:Math.max(dx,dy)===1)parents[root(j)]=root(i);}}
 let fg=new Set(),bg=new Set(),outside=new Set();for(let i=0;i<bits.length;i++){if(bits[i]===1)fg.add(root(i));else{bg.add(root(i));if(i%n===0||i%n===n-1||i<n||i>=n*(n-1))outside.add(root(i));}}
 const holes=[...bg].filter(x=>!outside.has(x)).length;return {objects:fg.size,holes,euler:fg.size-holes,area,perimeter:4*area-2*edges,roots:bits.map((v,i)=>root(i)),outside};
}
test('all 65,536 four-by-four masks under both complementary connectivities',()=>{
 let cases=0;for(let b=0;b<65536;b++){let cells=Array.from({length:16},(_,i)=>(b>>>i)&1);for(let k of [4,8]){let {group,...actual}=census(cells,4,k),{roots,outside,...expected}=oracle(cells,4,k);assert.deepEqual(actual,expected);
 for(let i=0;i<16;i++){assert.equal(group[i][0],cells[i]?'O':outside.has(roots[i])?'E':'H');for(let j=i+1;j<16;j++)if(group[i]!=='E'&&group[j]!=='E')assert.equal(group[i]===group[j],roots[i]===roots[j]);}cases++;
 }}assert.equal(cases,131072);
});
test('ring and edge opening',()=>{let e=new Editor();let r=census(e.cells);assert.deepEqual([r.objects,r.holes,r.euler,r.area,r.perimeter,r.group[12]],[1,1,0,8,16,'H1']);e.toggle(17);r=census(e.cells);assert.deepEqual([r.objects,r.holes,r.euler,r.area,r.perimeter,r.group[12]],[1,0,1,7,16,'E']);e.undo();assert.equal(census(e.cells).group[12],'H1')});
test('diagonal seeds connect by corners only',()=>{let bits=fromPreset('diagonal');assert.equal(census(bits,5,4).objects,5);assert.equal(census(bits,5,8).objects,1);assert.equal(census(bits,5,4).perimeter,census(bits,5,8).perimeter)});
test('all presets, full and empty',()=>{for(let name of Object.keys(presets))assert.equal(fromPreset(name).length,25);let full=census(Array(25).fill(1));assert.deepEqual([full.objects,full.holes,full.area,full.perimeter],[1,0,25,20]);let empty=census(fromPreset('empty'));assert.deepEqual([empty.objects,empty.holes,empty.euler,empty.perimeter],[0,0,0,0])});
test('state snapshots, no-op, undo cap and reset',()=>{let e=new Editor();assert.equal(e.change(e.cells,4),false);for(let i=0;i<35;i++)e.toggle(0);assert.equal(e.history.length,32);let snapshot=e.cells.slice();e.change(snapshot,8);snapshot[0]=1-snapshot[0];assert.notEqual(e.cells[0],snapshot[0]);assert.ok(e.undo());assert.equal(e.connectivity,4);e.reset();assert.deepEqual(e.cells,fromPreset('ring'));assert.equal(e.history.length,0)});
test('invalid inputs',()=>{assert.throws(()=>census([],5,4));assert.throws(()=>census(Array(25).fill(2)));assert.throws(()=>census(Array(25).fill(1),5,6));assert.throws(()=>new Editor().toggle(-1));assert.throws(()=>fromPreset('bad'))});
