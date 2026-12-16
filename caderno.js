import {sidebar,hierarchy} from './etiquetas.js';
let side;
import {localizar,paleta} from './portugues.js';
import {globalEventBus as bus} from '/paje-ui/js/core/EventBus.js';
const base='/api/caderno/';
const toolbar=document.querySelector('#tools'),frame=document.querySelector('iframe');
const status=document.querySelector('#notice');
const config=fetch(base+'.tribo',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
let last='',ready=false;
const issue=e=>{status.textContent=e.message;status.hidden=false};
const client=()=>frame.contentWindow.client;
const icons={
 tree:'M3 5h6l2 3h10v12H3z M3 12h18',
 link:'M9 15l6-6 M10 6l2-2a6 6 0 0 1 8 8l-2 2 M14 18l-2 2a6 6 0 0 1-8-8l2-2',
 photo:'M3 3h18v18H3z M3 17l5-5 4 4 5-6 4 5 M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 graph:'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 7l6 4 M9 17l6-4',
 plus:'M12 4v16 M4 12h16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6'
};
const tools=[
 ['tree','Arquivos','Navigate: Tree'],['plus','Nova nota',newNote],['search','Buscar notas','Navigate: Page Picker'],
 ['H1','Título','Text: Heading 1'],['H2','Subtítulo','Text: Heading 2'],['B','Negrito','Text: Bold'],['I','Itálico','Text: Italic'],
 ['≡','Lista','Text: Listify Selection'],['☑','Tarefa','Text: Taskify Line'],['link','Vincular nota','Text: Wiki Link'],
 ['photo','Inserir imagem','File: Upload'],['↩','Referências','Navigate: Linked Mentions'],['graph','Grafo local','Graph: Explore'],
 ['◎','Grafo global','Graph: Global Page Map'],['#','Etiquetas',etiquetas],['⌗','Marcadores Markdown','Navigate: Tag Picker'],['A−','Diminuir fonte',()=>scale(-1)],['A+','Aumentar fonte',()=>scale(1)],['◐','Tema','Theme: Toggle Light/Dark'],['⌘','Comandos','Open Command Palette'],['TXT','Arquivos de texto',plain]
];
for(const [symbol,title,action] of tools){
 const b=document.createElement('button');
 b.title=title;b.setAttribute('aria-label',title);
 if(icons[symbol])b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[symbol]+'"/></svg>';
 else b.textContent=symbol;
 if(['tree','graph','#'].includes(symbol))b.append(title);
 b.onmousedown=e=>e.preventDefault();
 b.onclick=async()=>{
   status.hidden=true;
   try{
     if(typeof action==='function')return await action();
     await client().runCommandByName(action, symbol==='photo'?['image/*']:undefined);
   }catch(e){issue(e)}
 };
 toolbar.append(b);
}
function scale(delta){
 const size=Math.min(32,Math.max(12,Number(localStorage.getItem('texto.font')||16)+delta));
 localStorage.setItem('texto.font',String(size));
 const doc=frame.contentDocument;
 const css=doc.getElementById('tribo-type')||doc.createElement('style');
 css.id='tribo-type';css.textContent='.cm-editor .cm-content {font-size:'+size+'px !important}';
 doc.head.append(css);
 client().editorView.requestMeasure();
}
function newNote(){
 const dialog=document.querySelector('dialog'),input=dialog.querySelector('input');
 input.value='';dialog.showModal();input.focus();
}
document.querySelector('dialog form').onsubmit=e=>{
 e.preventDefault();
 const name=e.target.elements.note.value.trim().replace(/\.md$/i,'');
 if(!name||name.split('/').some(x=>!x||/^[.@]|[\\?#\[\]]/.test(x)))return;
 e.target.closest('dialog').close();
 show(name).catch(issue);
};
document.querySelector('#cancel').onclick=()=>document.querySelector('dialog').close();
async function show(name){
 const url=base+name.split('/').map(encodeURIComponent).join('/');
 document.body.classList.add('book');
 if(ready&&frame.contentWindow.location.pathname===url)return;
 if(ready&&client()?.navigate){
   if(client().ui.viewState.unsavedChanges)await client().save(true);
   await client().navigate({path:name+'.md'});
   return;
 }
 if(frame.getAttribute('src')!==url||frame.contentWindow.location.pathname!==url){
  if(ready&&client()?.ui.viewState.unsavedChanges)await client().save(true);
  ready=false;toolbar.inert=true;frame.src=url;
 }
}
function workspacePicker(w){
 const pick=async input=>{
   try{
     const files=await window.TriboFiles.pick({accept:input.accept||'image/*'});
     if(!files?.length){input.oncancel?.();return}
     const transfer=new w.DataTransfer();transfer.items.add(files[0]);
     input.files=transfer.files;input.dispatchEvent(new w.Event('change'));
   }catch(e){issue(e)}
 };
 for(const method of ['click','showPicker']){
  const old=w.HTMLInputElement.prototype[method];
  w.HTMLInputElement.prototype[method]=function(...args){
   if(this.type==='file')return void pick(this);
   return old?.apply(this,args);
  };
 }
}
frame.onload=async()=>{
 if(!frame.hasAttribute('src'))return;
 const w=frame.contentWindow,doc=w.document;
 const dock=doc.createElement('style');
 dock.id='tribo-sidebar';
 dock.textContent=`@media (min-width: 601px) {
  #sb-main > .sb-nav-root-lhs {
    margin-top: calc(-1 * (var(--sb-top-height) + var(--sb-standalone-top-offset, 0px)));
    height: auto;
    align-self: stretch;
    position: relative;
    z-index: 21;
  }
}
`;
 doc.head.append(dock);
 workspacePicker(w);localizar(doc);
 for(let i=0;i<300;i++){
   if(w.document!==doc)return;
   if(w.client?.editorView&&w.client?.clientSystem?.commandHook?.buildAllCommands().has('Graph: Explore')){
     paleta(w.client);ready=true;toolbar.inert=false;status.hidden=true;scale(0);
     side?.stop();side=sidebar(w,(await config).folder,notebook,()=>etiquetas().catch(issue));
     if(w.innerWidth>680&&!doc.querySelector('[data-view-id="std.tree"]')){
       try{await w.client.runCommandByName('Navigate: Tree')}catch(e){issue(e)}
     }
     return;
   }
   await new Promise(resolve=>setTimeout(resolve,100));
 }
 issue(Error('O caderno não iniciou. Confira a sessão do Tribo e o serviço SilverBullet.'));
};
export async function notebook(path){
 const cfg=await config;
 if(!cfg)return false;
 const root=cfg.folder+'/';
 if(path&&(!path.startsWith(root)||!path.endsWith('.md')||path.split('/').some(x=>!x||x.startsWith('.'))))return false;
 const name=path?path.slice(root.length,-3):'index';
 await show(name);return true;
}
export function plain(){document.body.classList.remove('book')}
export function tracking(changed){
 setInterval(async()=>{
  if(!ready||!document.body.classList.contains('book'))return;
  const path=frame.contentWindow.location.pathname;
  if(!path.startsWith(base)||path===last)return;
  last=path;side?.highlight();
  const name=client().currentPath();
  if(name?.endsWith('.md')&&!name.startsWith('.'))changed((await config).folder+'/'+name);
 },450);
}

async function etiquetas(){
 const cfg=await config;
 if(client().ui.viewState.unsavedChanges)await client().save(true);
 const note=client().currentPath();
 if(!note?.endsWith('.md'))throw Error('Abra uma nota Markdown para gerenciar etiquetas.');
 const path=cfg.folder+'/'+note;
 const api=base+'.tribo/etiquetas';
 const item=api+'?path='+encodeURIComponent(path);
 async function get(url,init={}){
  const r=await fetch(url,{cache:'no-store',...init});
  if(!r.ok)throw Error(r.status===404?'Salve a nota antes de etiquetar.':'Falha ao consultar as etiquetas do Saci ('+r.status+').');
  return r.json();
 }
 const dlg=document.createElement('dialog');dlg.id='labels';
 dlg.innerHTML='<button style="float:right" aria-label="Fechar">×</button><strong>Etiquetas do Saci</strong><small></small><input type="search" placeholder="Filtrar etiquetas" aria-label="Filtrar etiquetas"><div></div><p role="status">Consultando o Saci…</p>';
 document.body.append(dlg);dlg.querySelector('small').textContent=path;
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.onclose=()=>dlg.remove();dlg.showModal();
 const msg=dlg.querySelector('p'),list=dlg.querySelector('div'),search=dlg.querySelector('input');
 search.oninput=()=>{for(const row of list.children)row.hidden=!row.textContent.toLowerCase().includes(search.value.toLowerCase())};
 try{
  const [all,file]=await Promise.all([get(api),get(item)]);
  msg.textContent=all.length?'As alterações são salvas no Saci.':'Crie etiquetas no Saci para usá-las aqui.';
  for(const t of hierarchy(all)){
   const row=document.createElement('label'),box=document.createElement('input'),dot=document.createElement('i');
   dot.style.backgroundColor=t.color;box.type='checkbox';box.checked=file.tags.includes(t.name);
   row.style.paddingLeft=(6+14*t.parents.length)+'px';row.append(box,dot,t.name);list.append(row);
   box.onchange=async()=>{
    box.disabled=true;
    try{
     await get(item,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({paths:[path],tags:[t.name],mode:box.checked?'add':'remove'})});
     msg.textContent='Alteração salva no Saci.';side?.refresh();bus.emit('tribo:tags-changed',{source:'texto'});
    }catch(e){box.checked=!box.checked;msg.textContent=e.message}
    finally{box.disabled=false}
   };
  }
 }catch(e){msg.textContent=e.message}
}
bus.on('tribo:tags-changed',event=>{if(event?.source!=='texto')side?.refresh()});
