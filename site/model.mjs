export const SIZE=5;
export const presets=Object.freeze({ring:'00000/01110/01010/01110/00000',cross:'00100/00100/11111/00100/00100',diagonal:'00000/01010/00100/01010/00000',gap:'00000/01110/01010/01010/00000',empty:'00000/00000/00000/00000/00000'});
export function fromPreset(name){if(!Object.hasOwn(presets,name))throw Error('Unknown preset');return Array.from(presets[name].replaceAll('/',''),Number);}
const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
const offsets=n=>n===4?dirs:[...dirs,[1,1],[-1,1],[-1,-1],[1,-1]];
export function census(cells,side=SIZE,connectivity=4){
 if(!Number.isInteger(side)||side<1||side>10||!Array.isArray(cells)||cells.length!==side*side||cells.some(v=>v!==0&&v!==1)||![4,8].includes(connectivity))throw Error('Invalid pixel field');
 const group=Array(cells.length).fill(null);let objects=0,holes=0,area=0,perimeter=0;
 function flood(start,value,neighbors){let stack=[start],points=[],boundary=false;group[start]='visited';while(stack.length){let i=stack.pop(),x=i%side,y=Math.floor(i/side);points.push(i);if(x===0||y===0||x===side-1||y===side-1)boundary=true;for(const [dx,dy] of offsets(neighbors)){let a=x+dx,b=y+dy;if(a<0||a>=side||b<0||b>=side)continue;let j=b*side+a;if(group[j]===null&&cells[j]===value){group[j]='visited';stack.push(j);}}}return {points,boundary};}
 for(let i=0;i<cells.length;i++){if(cells[i]===1){area++;let x=i%side,y=Math.floor(i/side);for(const [dx,dy] of dirs){let a=x+dx,b=y+dy;if(a<0||a>=side||b<0||b>=side||cells[b*side+a]===0)perimeter++;}}
 if(group[i]!==null)continue;let value=cells[i],component=flood(i,value,value?connectivity:12-connectivity),label=value?'O'+(++objects):component.boundary?'E':'H'+(++holes);for(const p of component.points)group[p]=label;}
 return {objects,holes,euler:objects-holes,area,perimeter,group};
}
export class Editor{constructor(){this.reset()}reset(){this.cells=fromPreset('ring');this.connectivity=4;this.history=[]}change(cells,connectivity=this.connectivity){census(cells,SIZE,connectivity);if(connectivity===this.connectivity&&cells.every((x,i)=>x===this.cells[i]))return false;this.history.push({cells:this.cells.slice(),connectivity:this.connectivity});if(this.history.length>32)this.history.shift();this.cells=cells.slice();this.connectivity=connectivity;return true}toggle(i){if(!Number.isInteger(i)||i<0||i>=SIZE*SIZE)throw Error('Invalid cell');let cells=this.cells.slice();cells[i]=1-cells[i];return this.change(cells)}undo(){if(!this.history.length)return false;let prior=this.history.pop();this.cells=prior.cells;this.connectivity=prior.connectivity;return true}}
