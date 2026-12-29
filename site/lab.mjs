import {SIZE,fromPreset,Editor,census} from './model.mjs';
const model=new Editor(),$=id=>document.getElementById(id),buttons=[];
for(let i=0;i<SIZE*SIZE;i++){const b=document.createElement('button');b.type='button';b.className='cell';b.setAttribute('aria-label','Row '+(Math.floor(i/SIZE)+1)+' column '+(i%SIZE+1));b.addEventListener('click',()=>{model.toggle(i);render();$('status').textContent='Cell changed.'});buttons.push(b);$('field').append(b);}
function render(){let r=census(model.cells,SIZE,model.connectivity);for(const k of ['objects','holes','euler','area','perimeter'])$(k).textContent=String(r[k]);$('connectivity').value=String(model.connectivity);$('receipt').textContent=model.connectivity+' foreground / '+(12-model.connectivity)+' background';$('undo').disabled=!model.history.length;$('history').textContent=String(model.history.length);
 for(let i=0;i<buttons.length;i++){let b=buttons[i],label=r.group[i];b.setAttribute('aria-pressed',String(Boolean(model.cells[i])));b.dataset.kind=label[0];b.dataset.label=label;b.textContent=label;let name='Row '+(Math.floor(i/SIZE)+1)+' column '+(i%SIZE+1)+': '+(label[0]==='O'?'Object '+label.slice(1):label[0]==='H'?'Hole '+label.slice(1):'Exterior');b.setAttribute('aria-label',name);}
}
$('connectivity').addEventListener('change',()=>{model.change(model.cells,Number($('connectivity').value));render();$('status').textContent='Connectivity changed.'});
$('load').addEventListener('click',()=>{let changed=model.change(fromPreset($('preset').value));render();$('status').textContent=changed?'Preset loaded.':'Field unchanged.'});
$('undo').addEventListener('click',()=>{if(model.undo()){render();$('status').textContent='Previous field restored.'}});
$('reset').addEventListener('click',()=>{model.reset();$('preset').value='ring';render();$('status').textContent='Opening ring restored.'});render();
