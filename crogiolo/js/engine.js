'use strict';
const N=6, ICON=['🔥','💧','🌿','⚡','✨'];
const RECIPES=[
 {key:'V',name:'Vapore',icon:'♨️',seq:[0,0,1],drop:8,text:'spegne gli incendi nel raggio di 2, pressione -8'},
 {key:'L',name:'Linfa',icon:'🧉',seq:[2,1,2],drop:22,text:'abbassa la pressione di 22'},
 {key:'F',name:'Folgore',icon:'🌩️',seq:[3,1,3],drop:4,text:'rompe sigilli vicini e lungo l\'acqua collegata'}];
const ORTHO=[[-1,0],[0,1],[1,0],[0,-1]];
/* pesi = probabilità di fuoco, acqua, erba, fulmine */
const rnd=(w=[25,27,25,23])=>{let x=Math.random()*(w[0]+w[1]+w[2]+w[3]);for(let t=0;t<3;t++){if((x-=w[t])<0)return t;}return 3;};
const recipesOf=s=>RECIPES.filter(r=>s.book.includes(r.key));
const near=i=>ORTHO.map(([a,b])=>[(i/N|0)+a,i%N+b]).filter(([r,c])=>r>=0&&r<N&&c>=0&&c<N).map(([r,c])=>r*N+c);
const adj=(a,b)=>a!==b&&Math.abs((a/N|0)-(b/N|0))<=1&&Math.abs(a%N-b%N)<=1;
const fits=(cell,t)=>cell&&!cell.p&&(cell.t===t||cell.t===4);
function newGame(L){
 const s={cells:[],next:[],seals:[...L.seals],press:L.press||10,turn:0,book:L.book,w:L.w,every:L.every||0,rise:L.rise,spark:null,over:null};
 for(let i=0;i<36;i++){s.cells.push({t:rnd(s.w)});s.next.push(rnd(s.w));}
 (L.fires||[]).forEach(i=>s.cells[i]={t:0,burn:true});
 if(s.every)s.spark={i:freeSpot(s.cells,-1),in:s.every};
 ensure(s);return s;
}
const freeSpot=(cells,not)=>{const f=[...Array(36).keys()].filter(j=>j!==not&&!(cells[j]&&(cells[j].p||cells[j].burn)));return f[Math.random()*f.length|0];};
function findPath(s,seq){
 const path=[];
 const dfs=i=>{
  if(!fits(s.cells[i],seq[path.length]))return false;
  path.push(i);
  if(path.length===seq.length)return true;
  for(let j=0;j<36;j++)if(adj(i,j)&&!path.includes(j)&&dfs(j))return true;
  path.pop();return false;
 };
 for(let i=0;i<36;i++)if(dfs(i))return path;
 return null;
}
const matchRecipe=(s,path)=>recipesOf(s).find(r=>path.length<=r.seq.length&&path.every((i,k)=>fits(s.cells[i],r.seq[k])));
/* Garanzia: le tre formule sono sempre tracciabili. Restituisce le caselle cambiate. */
function ensure(s){
 const changed=new Set(), locked=new Set(), free=i=>!s.cells[i].p&&!s.cells[i].burn&&!locked.has(i);
 for(const rec of recipesOf(s)){
  let p=findPath(s,rec.seq);
  for(let n=0;!p&&n<2000;n++){
   const c=[Math.random()*36|0];
   while(c.length<3){const o=[...Array(36).keys()].filter(j=>adj(c[c.length-1],j)&&!c.includes(j));c.push(o[Math.random()*o.length|0]);}
   if(c.every((i,k)=>free(i)||fits(s.cells[i],rec.seq[k]))){c.forEach((i,k)=>{if(s.cells[i].t!==rec.seq[k]){s.cells[i]={t:rec.seq[k]};changed.add(i);}});p=c;}
  }
  if(p)p.forEach(i=>locked.add(i));
 }
 return [...changed];
}
/* Reazioni: funzione pura, usata sia per l'anteprima sia per il turno */
function react(cells,turn){
 const c=cells.map(x=>x&&{...x}), ev=[];
 const fires=c.map((x,i)=>x&&x.burn?i:-1).filter(i=>i>=0);
 const left=[];
 for(const f of fires){
  const w=near(f).find(j=>c[j]&&!c[j].p&&c[j].t===1);
  if(w===undefined)left.push(f);
  else{ev.push({k:'out',from:w,to:f});c[w]=c[f]=null;}
 }
 for(const f of left){
  const h=near(f).find(j=>c[j]&&!c[j].p&&c[j].t===2);
  if(h!==undefined){ev.push({k:'burn',from:f,to:h});c[h]={t:0,burn:true,fresh:true};}
 }
 c.forEach(x=>x&&delete x.fresh);
 return {cells:c,ev};
}
function consume(s,path,rec){
 const c=s.cells.slice();
 path.forEach(i=>c[i]=null);
 const old=c.map((x,i)=>x&&x.p?i:-1).filter(i=>i>=0).sort((x,y)=>c[x].b-c[y].b);
 while(old.length>2)c[old.shift()]=null;
 c[path[path.length-1]]={p:rec.key,b:s.turn};
 return c;
}
function endTurn(s,cells){
 const {cells:c,ev}=react(cells,s.turn);
 s.turn++;
 let lit=null;
 if(s.spark&&--s.spark.in<=0){
  let i=s.spark.i;
  if(c[i]&&c[i].p)i=c.findIndex(x=>!x||!x.p);
  c[i]={t:0,burn:true};lit=i;
  s.spark={i:freeSpot(c,i),in:s.every};
 }
 const out=ev.filter(e=>e.k==='out').length;
 let mercury=out>=2;
 const filled=[];
 s.cells=c.map((x,i)=>{
  if(x)return x;
  filled.push(i);
  const t=mercury?(mercury=false,4):s.next[i];
  s.next[i]=rnd(s.w);return {t};
 });
 const fires=s.cells.filter(x=>x.burn).length;
 const rise=s.rise[0]+s.rise[1]*fires;
 s.press=Math.min(100,s.press+rise);
 const mixed=ensure(s);
 if(s.press>=100)s.over='lose';
 return {ev,lit,rise,out,filled,mixed};
}
function play(s,path){
 const rec=matchRecipe(s,path);
 if(s.over||!rec||path.length!==rec.seq.length)return null;
 return {rec,...endTurn(s,consume(s,path,rec))};
}
function area(s,i){
 const key=s.cells[i].p, r=i/N|0, col=i%N;
 const within=d=>[...Array(36).keys()].filter(j=>Math.abs((j/N|0)-r)<=d&&Math.abs(j%N-col)<=d);
 if(key==='V')return within(2);
 if(key==='L')return [i];
 const set=new Set(within(1)), seen=new Set([i]), q=[i];
 while(q.length){
  for(const j of near(q.shift())){
   const x=s.cells[j];
   if(!seen.has(j)&&!x.p&&x.t===1){seen.add(j);q.push(j);set.add(j);near(j).forEach(k=>set.add(k));}
  }
 }
 return [...set];
}
function use(s,i){
 if(s.over||!s.cells[i].p)return null;
 const rec=RECIPES.find(r=>r.key===s.cells[i].p), zone=area(s,i);
 let out=0,broke=0;
 if(rec.key==='V')zone.forEach(j=>{if(s.cells[j].burn){delete s.cells[j].burn;s.cells[j].t=1;out++;}});
 if(rec.key==='F'){zone.forEach(j=>{const k=s.seals.indexOf(j);if(k>=0){s.seals.splice(k,1);broke++;}});}
 s.press=Math.max(0,s.press-rec.drop);
 s.cells[i]={t:s.next[i]};s.next[i]=rnd(s.w);
 let mixed=[];
 if(!s.seals.length)s.over='win';else mixed=ensure(s);
 return {rec,out,broke,mixed};
}
/* Consigliere: la mossa migliore secondo una previsione di un turno */
function advise(s){
 for(let i=0;i<36;i++){
  const c=s.cells[i];if(!c.p)continue;
  const z=area(s,i), f=z.filter(j=>s.cells[j].burn).length, h=z.filter(j=>s.seals.includes(j)).length;
  if(c.p==='F'&&h)return {use:i,why:`Usa la Folgore: spezza ${h} sigill${h>1?'i':'o'}.`};
  if(c.p==='L'&&s.press>=25)return {use:i,why:'Usa la Linfa: abbassa la pressione.'};
  if(c.p==='V'&&(f>=2||f&&s.press>55))return {use:i,why:`Usa il Vapore: spegne ${f} incend${f>1?'i':'io'}.`};
 }
 let best=null,bs=-1e9;
 for(const r of recipesOf(s)){
  const have=s.cells.filter(x=>x.p===r.key).length;
  const dfs=p=>{
   if(p.length<3){for(let j=0;j<36;j++)if((!p.length||adj(p[p.length-1],j))&&!p.includes(j)&&fits(s.cells[j],r.seq[p.length]))dfs([...p,j]);return;}
   const t=react(consume(s,p,r),s.turn).cells, f=t.filter(x=>x&&x.burn).length;
   let v=-10*f+Math.random(), why;
   if(r.key==='F'){const h=area({...s,cells:t.map(x=>x||{t:9})},p[2]).filter(j=>s.seals.includes(j)).length;v+=h?40*h:-20;why=h?`Prepara una Folgore che raggiunge ${h} sigill${h>1?'i':'o'}.`:'Prepara una Folgore.';}
   else if(r.key==='L'){v+=have?-15:12;why='Prepara una Linfa di scorta.';}
   else{v+=have?-15:f?8:2;why='Prepara un Vapore.';}
   if(v>bs){bs=v;best={path:p,why};}
  };
  dfs([]);
 }
 return best;
}

function stars(turns,par){return turns<=par?3:turns<=Math.ceil(par*1.5)?2:1;}
if(typeof module!=='undefined')module.exports={RECIPES,newGame,findPath,recipesOf,matchRecipe,react,consume,endTurn,play,area,use,advise,ensure,stars,adj,fits};
