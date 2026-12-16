const endpoint='/api/caderno/.tribo/etiquetas';
const order=['Projetos','Áreas','Recursos','Arquivado'];
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function hierarchy(tags){
 const groups=new Map(),seen=new Set(),rows=[];
 for(const t of tags){
  if(!groups.has(t.parent))groups.set(t.parent,[]);
  groups.get(t.parent).push(t);
 }
 const roots=tags.filter(t=>!t.parent).sort((a,b)=>(order.indexOf(a.name)>>>0)-(order.indexOf(b.name)>>>0));
 function visit(t,parents){
  if(seen.has(t.name))return;
  seen.add(t.name);
  const children=groups.get(t.name)||[];
  rows.push({...t,parents,children:children.length});
  for(const child of children)visit(child,[...parents,t.name]);
 }
 for(const t of [...roots,...tags])visit(t,[]);
 return rows;
}
async function load(url){
 const r=await fetch(url,{cache:'no-store'});
 if(!r.ok)throw Error('Não foi possível consultar o Saci. Use Atualizar para tentar de novo.');
 return r.json();
}
export function sidebar(w,folder,open,edit){
 const doc=w.document,host=doc.createElement('div'),shadow=host.attachShadow({mode:'open'});
 host.style.cssText='display:flex;flex-direction:column;max-height:48%;min-height:0;flex:0 1 390px';
 host.className='sb-nav-native tribo-labels';
 shadow.innerHTML=`<style>
 *{box-sizing:border-box}section{display:flex;flex-direction:column;min-height:0;border-top:1px solid var(--ui-surface-border-color,#8884);padding:6px 9px 7px 8px;gap:4px;color:inherit;font:13px var(--ui-font,sans-serif)}
 header,.row,button{display:flex;align-items:center;gap:5px}button,input{font:inherit;color:inherit;border:none;background:none;border-radius:6px;padding:5px 6px}button{cursor:pointer;min-width:0;text-align:left}button:hover,.row:hover{background:var(--ui-accent-muted-soft-color,#8882)}button:focus-visible,input:focus-visible{outline:2px solid var(--ui-accent-color,#578ae3);outline-offset:-2px}
 header button:first-child{font-weight:600;flex:1}header button:not(:first-child){font-size:17px;padding:2px 5px}
 input{background:var(--root-background-color,#8881);border:1px solid var(--ui-surface-border-color,#8884);width:100%}
 [hidden]{display:none!important}#list{min-height:0;overflow:auto;scrollbar-width:thin}span,small{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}i{border-radius:50%;width:9px;height:9px;flex:none}small{opacity:.78;font-size:12px}
 .row{gap:0;border-radius:6px}.row button:first-child{width:22px;justify-content:center}.row button:last-child{flex:1;width:auto;gap:8px}.note{width:100%;display:grid;gap:2px;grid-template-columns:minmax(0,1fr)}.note[aria-current=true]{background:var(--ui-accent-muted-soft-color,#6389db35)}
 p{margin:6px;line-height:1.45;opacity:.8}#back{font-weight:600;width:100%}
 </style><section aria-label="Etiquetas do Saci"><header><button id="toggle" aria-expanded="true">▾ Etiquetas do Saci</button><button id="refresh" title="Atualizar etiquetas" aria-label="Atualizar etiquetas">↻</button><button id="edit" title="Etiquetar nota atual" aria-label="Etiquetar nota atual">+</button></header><button id="back" hidden></button><input type="search" placeholder="Filtrar etiquetas" aria-label="Filtrar etiquetas"><div id="list" aria-live="polite"></div></section>`;
 const $=q=>shadow.querySelector(q),list=$('#list'),search=$('input'),back=$('#back');
 const collapsed=new Set();
 let tags=[],notes=[],active='',seq=0,expanded=true,notice='',position=0,query='';
 const el=(type,text)=>{const node=doc.createElement(type);node.textContent=text;return node};
 function dot(tag){const d=el('i','');d.style.backgroundColor=tag.color;return d}
 function render(){
  list.replaceChildren();
  back.hidden=!active||!expanded;
  search.placeholder=active?'Filtrar notas':'Filtrar etiquetas';
  search.setAttribute('aria-label',search.placeholder);
  const term=fold(search.value.trim());
  if(active){
   back.replaceChildren('‹',dot(tags.find(t=>t.name===active)||{}),el('span',active),el('small',String(notes.length)));
   back.title='Voltar às etiquetas';
  }
  if(notice){list.append(el('p',notice));return}
  if(active){
   for(const name of notes){
    if(!fold(name).includes(term))continue;
    const b=el('button',''),parts=name.split('/');
    b.className='note';b.title=name;b.dataset.path=name;
    b.append(el('span',parts.pop().slice(0,-3)),el('small',parts.join('/')||'Documentos'));
    b.setAttribute('aria-current',String(name===w.client.currentPath()));
    b.onclick=async()=>{
     try{await open(folder+'/'+name);highlight()}
     catch(e){notice=e.message;render()}
    };
    list.append(b);
   }
  }else{
   const matches=new Set();
   if(term)for(const t of tags)if(fold(t.name).includes(term))for(const n of [...t.parents,t.name])matches.add(n);
   for(const t of tags){
    if(term?!matches.has(t.name):t.parents.some(x=>collapsed.has(x)))continue;
    const row=el('div',''),b=el('button',''),chev=el('button',collapsed.has(t.name)?'›':'⌄');
    row.className='row';row.style.paddingLeft=Math.min(6,t.parents.length)*14+'px';
    if(!t.children||term){chev.style.visibility='hidden';chev.disabled=true}
    chev.setAttribute('aria-label','Subetiquetas de '+t.name);chev.setAttribute('aria-expanded',String(!collapsed.has(t.name)));
    chev.onclick=()=>{const y=list.scrollTop,index=[...list.children].indexOf(row);if(!collapsed.delete(t.name))collapsed.add(t.name);render();list.scrollTop=y;list.querySelectorAll('.row button:first-child')[index]?.focus({preventScroll:true})};
    b.title=[...t.parents,t.name].join(' › ');b.append(dot(t),el('span',t.name));
    b.onclick=()=>{position=list.scrollTop;query=search.value;search.value='';active=t.name;refresh(false)};
    row.append(chev,b);list.append(row);
   }
  }
  if(!list.children.length)list.append(el('p',term?'Nenhum resultado.':active?'Nenhuma nota com esta etiqueta.':'Crie etiquetas no Saci.'));
 }
 function highlight(){for(const b of list.querySelectorAll('.note'))b.setAttribute('aria-current',String(b.dataset.path===w.client.currentPath()))}
 async function refresh(catalog=true){
  const ticket=++seq;
  notice='Consultando o Saci…';notes=[];render();
  try{
   if(catalog){
    const items=await load(endpoint);if(ticket!==seq)return;
    tags=hierarchy(items);
    if(active&&!tags.some(t=>t.name===active)){active='';search.value=''}
   }
   if(active){
    const paths=await load(endpoint+'/notas?all_of='+encodeURIComponent(active));if(ticket!==seq)return;
    notes=paths.filter(p=>p.startsWith(folder+'/')&&p.endsWith('.md')).map(p=>p.slice(folder.length+1));
   }
   notice='';
  }catch(e){if(ticket!==seq)return;notice=e.message}
  render();
 }
 back.onclick=()=>{seq++;active='';notice='';search.value=query;render();list.scrollTop=position};
 search.oninput=render;
 $('#toggle').onclick=e=>{
  expanded=!expanded;host.style.flexBasis=expanded?"390px":"auto";e.currentTarget.setAttribute('aria-expanded',String(expanded));
  e.currentTarget.textContent=(expanded?'▾':'▸')+' Etiquetas do Saci';
  list.hidden=search.hidden=!expanded;back.hidden=!expanded||!active;
  if(expanded)refresh();
 };
 $('#refresh').onclick=()=>refresh();
 $('#edit').onclick=edit;
 shadow.addEventListener('keydown',e=>e.stopPropagation());
 const main=doc.querySelector('#sb-main');
 function mount(){
  const panel=main.querySelector('.sb-nav-root-lhs');
  if(!panel?.querySelector('.sb-tree')){host.remove();return}
  if(host.parentElement!==panel){panel.append(host);refresh()}
 }
 const observer=new w.MutationObserver(()=>{if(!host.isConnected||!host.parentElement.querySelector('.sb-tree'))mount()});
 observer.observe(main,{childList:true,subtree:true});mount();
 return {refresh,highlight,stop:()=>observer.disconnect()};
}
