'use strict';
const $=id=>document.getElementById(id);
const ic=(id,cls='')=>`<svg class="i ${cls}"><use href="#${id}"/></svg>`;
const NAMES=['fuoco','acqua','erba','fulmine','mercurio'];
let s, level=0, save=loadSave(), path=[], dragging=false, armed=-1, msg='', hint=[], fresh=[], prev=null, help={hint:3,undo:3}, ac=null;
function beep(f){try{ac=ac||new AudioContext();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.16)}catch(e){}}
const xy=i=>[i%6+.5,(i/6|0)+.5];
const INK=['#e9592e','#2b76ae','#48955f','#6c48a8','#8a8f99'];
const glyph=(t,fg,bg,x,w)=>`<use href="#s${t}" x="${x}" y="${x}" width="${w}" height="${w}" style="color:${fg};--k:${bg}"/>`;
const orb=(t,seal)=>seal
 ?`<svg class="orb" viewBox="0 0 40 40"><path d="M20 .5 37 10.200v19.600L20 39.500 3 29.800V10.200z" fill="#f0e7d6" stroke="#f0e7d6" stroke-linejoin="round"/><path d="M20 4.500 33.500 12.200v15.600L20 35.500 6.500 27.800V12.200z" fill="none" stroke="${INK[t]}" stroke-width="1.600"/>${glyph(t,INK[t],'#f0e7d6',9,22)}</svg>`
 :`<svg class="orb" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19.500" fill="${INK[t]}"/>${glyph(t,'#f0e7d6',INK[t],7,26)}</svg>`;
const LIQ={V:['#2b76ae','#2b76ae'],L:['#48955f','#48955f'],F:['#6c48a8','#6c48a8']};
const flask=k=>`<svg class="orb" viewBox="0 0 40 40"><path d="M14.500 2h11a1.800 1.800 0 0 1 0 3.600H25V14l10.500 18.500c2 3.500 0 6.500-3.500 6.500H8c-3.500 0-5.500-3-3.500-6.500L15 14V5.600h-.5a1.800 1.800 0 0 1 0-3.600z" fill="#f0e7d6"/><path d="M12.500 23c3-2.500 6 1.500 9 .5s4.500-1.500 6-.5l5 9.500c.8 1.600 0 3-1.800 3H9.300c-1.800 0-2.600-1.400-1.800-3z" fill="${LIQ[k][0]}"/><circle cx="20" cy="17.500" r="2" fill="${LIQ[k][0]}"/><circle cx="18.500" cy="10.500" r="1.300" fill="${LIQ[k][0]}"/><circle cx="17" cy="29" r="1.600" fill="#f0e7d6"/></svg>`;
const FLAME='<svg class="fire" viewBox="0 0 40 42"><path d="M21 0c-1 7 4 9 6 14 2-2 2.500-4 2-6 6 5 10 12 10 19 0 9-8 15-19 15S1 36 1 27c0-6 3-11 7-15 0 4 1 6 3 7-1-8 6-13 10-19z" fill="#e9592e"/><path d="M21 17c0 5 8 8 8 15a9 8.500 0 0 1-18 0c0-4 2-7 4-9 0 3 1 4 3 4 2-3 0-6 3-10z" fill="#f0e7d6"/><path d="M20 30c3 3 4 4.500 4 6.500a4 3.500 0 0 1-8 0c0-2 2-4 4-6.500z" fill="#e9592e"/></svg>';
const ICE='';
const COLORS=INK.map((c,i)=>i===4?'#f3e9d2':c);
function burst(list){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const w=$('wrap'),u=w.clientWidth/6;
 for(const [i,col] of list)for(let k=0;k<9;k++){
  const b=document.createElement('div'),[x,y]=xy(i),a=Math.random()*7,d=u*(.4+Math.random()*.6);
  b.className='bit';b.style.cssText=`left:${x*u-4}px;top:${y*u-4}px;background:${col};box-shadow:0 0 9px ${col}`;w.appendChild(b);
  b.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:450+Math.random()*250,easing:'ease-out'}).onfinish=()=>b.remove();
 }
}
function draw(){
 record();
 const rec=path.length?matchRecipe(s,path):null, complete=rec&&path.length===3;
 const view=complete?consume(s,path,rec):s.cells;
 const ev=s.over?[]:react(view,s.turn).ev;
 const zone=armed>=0?area(s,armed):[];
 let can=null;
 if(dragging&&path.length<3){
  const last=path[path.length-1];
  const ok=recipesOf(s).filter(r=>path.every((i,k)=>fits(s.cells[i],r.seq[k])));
  can=s.cells.map((c,i)=>path.includes(i)||adj(i,last)&&ok.some(r=>fits(c,r.seq[path.length])));
 }
 const el=$('board');
 if(!el.children.length)el.innerHTML='<div></div>'.repeat(36);
 s.cells.forEach((c,i)=>{
  const d=el.children[i];
  d.className=['cell',c.p?'potion':'',c.burn?'burn':'',path.includes(i)?'sel':'',s.seals.includes(i)?'seal':'',zone.includes(i)?'area':'',can&&!can[i]?'dim':'',hint.includes(i)?'hint':'',fresh.includes(i)?'new':''].join(' ');
  d.dataset.i=i;d.setAttribute('aria-label',c.p?RECIPES.find(r=>r.key===c.p).name:NAMES[c.t]+(c.burn?' in fiamme':''));
  const html=(c.burn?FLAME:'')+(c.p?flask(c.p):orb(c.t,s.seals.includes(i))+(s.seals.filter(j=>j===i).length>1?'<span class="layer">2</span>':''))+`<span class="next">${orb(s.next[i])}</span>`+(s.spark&&s.spark.i===i?`<span class="spark">${s.spark.in}</span>`:'');
  if(d._h!==html){d.innerHTML=d._h=html;}
 });
 fresh=[];
 let svg=ev.map(e=>{
  const [a,b]=xy(e.from),[c,d]=xy(e.to),col=e.k==='out'?'#9fe0ff':'#ffd23f';
  const x1=a+(c-a)*.3,y1=b+(d-b)*.3,x2=a+(c-a)*.72,y2=b+(d-b)*.72,ang=Math.atan2(d-b,c-a)*180/Math.PI;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#14243c" stroke-width=".17" stroke-linecap="round"/><line class="flow" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width=".09"/><path d="M-.08-.13 .14 0-.08.13z" transform="translate(${x2} ${y2}) rotate(${ang})" fill="${col}" stroke="#14243c" stroke-width=".03"/>`;
 }).join('');
 if(path.length>1){const pts=path.map(i=>xy(i).join(',')).join(' ');svg+=['#14243c" stroke-width=".17','#f3e9d2" stroke-width=".09'].map(a=>`<polyline points="${pts}" fill="none" stroke="${a}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');}
 $('lines').innerHTML=svg;
 $('nseal').textContent=s.seals.length;$('nturn').textContent=s.turn;
 $('needle').style.transform=`rotate(${s.press*2.2-20}deg)`;$('pnum').textContent=s.press+' / 100';
 $('head').className=s.press>=70?'hot':'';
 const n=k=>ev.filter(e=>e.k===k).length, fires=view.filter(x=>x&&x.burn).length;
 $('forecast').textContent=s.over?'':`${complete?'Se rilasci':'Prossimo turno'}: pressione +${s.rise[0]+s.rise[1]*(fires-n('out')+n('burn'))}`;
 $('recipes').innerHTML=recipesOf(s).map(r=>`<button class="rec ${rec===r?'on':''}" data-k="${r.key}" title="${r.text}"><b>${r.name}</b><span>${r.seq.map(t=>orb(t)).join('')}</span></button>`).join('');
 $('msg').textContent=s.over==='win'?`Hai vinto: sigilli spezzati in ${s.turn} turn${s.turn===1?"o":"i"}.`:s.over==='lose'?`Il crogiolo è esploso al turno ${s.turn}. Sigilli rimasti: ${s.seals.length}.`:msg;
 const end=$('end');end.hidden=!s.over;
 if(s.over){
  const linfe=s.cells.filter(c=>c.p==='L').length, L=LEVELS[level];
  const undo=prev&&help.undo?`<button data-a="undo">Annulla l'ultima mossa</button>`:'';
  if(s.over==='win'){
   const n=stars(s.turn,L.par), last=level===LEVELS.length-1;
   end.innerHTML=`<b>${last?'Campagna completata!':'Vittoria!'}</b><div class="big">${'★'.repeat(n)}${'☆'.repeat(3-n)}</div><p>Turni: ${s.turn}. Per tre stelle: ${L.par} o meno.</p>`
    +(last?'':'<button data-a="next">Livello successivo</button>')+'<button data-a="new">Rigioca</button><button data-a="tomap">Mappa</button>';
  }else end.innerHTML=`<b>Il crogiolo è esploso</b><p>Sigilli rimasti: ${s.seals.length}.</p>${linfe?'<p>Le Linfe sul tavolo abbassano la pressione: toccale due volte prima che sia tardi.</p>':''}<button data-a="new">Riprova</button>${undo}<button data-a="tomap">Mappa</button>`;
 }
 $('hint').lastChild.textContent=`Consiglio · ${help.hint}`;$('hint').disabled=!!s.over||!help.hint;
 $('undo').lastChild.textContent=`Annulla · ${help.undo}`;$('undo').disabled=!prev||!help.undo||s.over==='win';
 $('stir').disabled=!!s.over;
}
const snap=()=>JSON.stringify(s);
function cellAt(e,strict){
 const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*6,y=(e.clientY-b.top)/b.height*6;
 if(x<0||y<0||x>=6||y>=6)return -1;
 if(strict&&Math.hypot(x%1-.5,y%1-.5)>.42)return -1;
 return (y|0)*6+(x|0);
}
const mixedNote=m=>m.length?' Il crogiolo ha cambiato alcune caselle per lasciarti una formula.':'';
function after(res){
 fresh=[...res.filled||[],...res.mixed];
 msg=`${res.rec?res.rec.name+' pronta. ':''}Pressione +${res.rise}.${res.out>=2?' Hai creato Mercurio, il jolly.':''}${res.lit!==null?' Nuovo incendio.':''}${mixedNote(res.mixed)}`;
}
$('end').addEventListener('pointerdown',e=>e.stopPropagation());
$('end').onclick=e=>{const a=e.target.dataset.a;if(a==='next')openLevel(level+1);else if(a)$(a).click()};
$('wrap').addEventListener('pointerdown',e=>{
 const i=cellAt(e);if(i<0||s.over)return;e.preventDefault();hint=[];
 if(s.cells[i].p){
  if(armed===i){prev=snap();const zone=area(s,i),kind=s.cells[i].p;const r=use(s,i);burst(zone.map(j=>[j,LIQ[kind][0]]));armed=-1;fresh=[i,...r.mixed];beep(880);
   msg=(r.rec.key==='V'?`Vapore: ${r.out} incendi spenti.`:r.rec.key==='L'?'Linfa: pressione -22.':`Folgore: ${r.broke} sigilli spezzati.`)+mixedNote(r.mixed);}
  else{armed=i;const r=RECIPES.find(x=>x.key===s.cells[i].p);msg=`${r.name}: ${r.text}. Tocca ancora per usarla.`;}
  return draw();
 }
 armed=-1;dragging=true;path=[i];beep(440);draw();
});
addEventListener('pointermove',e=>{
 if(!dragging)return;const i=cellAt(e,true);if(i<0)return;
 const last=path[path.length-1];
 if(i===last)return;
 if(i===path[path.length-2])path.pop();
 else if(adj(i,last)&&!path.includes(i)&&path.length<3&&!s.cells[i].p)path.push(i);
 else return;
 beep(440+path.length*110);draw();
});
addEventListener('pointerup',()=>{
 if(!dragging)return;dragging=false;
 const before=snap(),bits=path.map(i=>[i,COLORS[s.cells[i].t]]),res=play(s,path);
 if(res){prev=before;burst(bits);after(res)}else msg=path.length>1?'Non è una formula. Tocca una formula in alto per vederla sulla griglia.':'';
 path=[];draw();
});
addEventListener('pointercancel',()=>{dragging=false;path=[];draw()});
$('recipes').onclick=e=>{
 const b=e.target.closest('[data-k]');if(!b||s.over)return;
 const r=RECIPES.find(x=>x.key===b.dataset.k);hint=findPath(s,r.seq)||[];armed=-1;
 msg=hint.length?`${r.name}: traccia ${r.seq.map(t=>NAMES[t]).join(', ')} sulle caselle evidenziate.`:'Ora non c\'è spazio: usa una pozione.';draw();
};
$('hint').onclick=()=>{
 const a=advise(s);if(!a){msg='Nessuna mossa: usa Mescola.';return draw()}help.hint--;armed=-1;
 hint=a.path||[a.use];
 msg=a.why+(a.path?' Traccia: '+a.path.map(i=>NAMES[s.cells[i].t]).join(', ')+'.':'');draw();
};
$('undo').onclick=()=>{if(!prev||!help.undo)return;s=JSON.parse(prev);prev=null;help.undo--;armed=-1;hint=[];msg='Mossa annullata.';draw()};
$('stir').onclick=()=>{
 prev=snap();hint=[];armed=-1;
 s.cells=s.cells.map(c=>c.p||c.burn?c:{t:rnd(s.w)});ensure(s);after(endTurn(s,s.cells));draw();
};
/* ---- campagna ---- */
function loadSave(){try{const d=JSON.parse(localStorage.getItem('crogiolo_v1'));if(d&&d.stars)return d}catch(e){}return {stars:{}}}
function storeSave(){try{localStorage.setItem('crogiolo_v1',JSON.stringify(save))}catch(e){}}
const unlocked=i=>i===0||!!save.stars[LEVELS[i-1].id]||!!save.stars[LEVELS[i].id];
function record(){
 if(s.over!=='win')return;
 const L=LEVELS[level];save.stars[L.id]=Math.max(save.stars[L.id]||0,stars(s.turn,L.par));storeSave();
}
function reset(){
 const L=LEVELS[level];s=newGame(L);path=[];armed=-1;hint=[];prev=null;help={hint:3,undo:3};msg=L.tip;
 $('lname').textContent=`${level+1}. ${L.name}`;
}
function show(view){$('game').hidden=view!=='game';$('map').hidden=view!=='map';if(view==='map')drawMap();window.scrollTo(0,0)}
function openLevel(i){level=i;reset();show('game');draw()}
function drawMap(){
 const total=Object.values(save.stars).reduce((a,b)=>a+b,0);
 $('total').textContent=`★ ${total} / ${LEVELS.length*3}`;
 $('chapters').innerHTML=CHAPTERS.map((c,k)=>`<section><h2>${c.name}</h2><p>${c.text}</p><div class="levels">${LEVELS.map((L,i)=>L.ch!==k?'':
  `<button data-l="${i}" ${unlocked(i)?'':'disabled'} aria-label="Livello ${i+1}: ${L.name}"><b>${i+1}</b><small>${unlocked(i)?'★'.repeat(save.stars[L.id]||0)+'☆'.repeat(3-(save.stars[L.id]||0)):'chiuso'}</small></button>`).join('')}</div></section>`).join('');
}
$('chapters').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled)openLevel(+b.dataset.l)};
$('new').onclick=()=>{reset();draw()};
$('tomap').onclick=()=>show('map');
if(/[?&]hub\b/.test(location.search))$('hub').hidden=false;
window.claude?.hot?.snapshot(()=>({s,help,level,game:!$('game').hidden,save}));
function start(d){
 if(d&&d.save){save=d.save;storeSave()}
 if(d&&d.game&&d.s){level=d.level;reset();s=d.s;help=d.help;show('game');draw()}else show('map');
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
