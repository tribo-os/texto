import {pickWorkspace} from './seletor.js';
import {sidebar,hierarchy} from './etiquetas.js';
import {notebookTree} from './arvore.js';
import {localizar,paleta} from './portugues.js';
import {globalEventBus as bus} from '/paje-ui/js/core/EventBus.js';

const base='/api/caderno/';
const toolbar=document.querySelector('#tools');
const frame=document.querySelector('#notebook-frame');
const status=document.querySelector('#notice');
const files=document.querySelector('#notebook-files');
const filePanel=document.querySelector('#notebook-sidebar');
const tags=document.querySelector('#notebook-tags');
const tree=notebookTree(document.querySelector('#notebook-tree'),path=>notebook(path).catch(issue));
let side, profile, ready=false, last='', requestedNote='', frameLoad=0;
let configRequest, settingsRequest, settingsTimer;
let settings={font:16,files:true};

function issue(error){
 status.textContent=error.message;
 status.hidden=false;
}
const client=()=>frame.contentWindow.client;
const publicPath=path=>typeof path==='string'&&path.length>0&&path.length<=2048&&path.split('/').every(
 part=>part&&!/^[.@]|[\\\u0000-\u001f]/.test(part)
);
function configuration(){
 if(profile)return Promise.resolve(profile);
 if(configRequest)return configRequest;
 configRequest=fetch(base+'.tribo',{cache:'no-store',signal:AbortSignal.timeout(8000)})
  .then(async response=>{
   if(response.status===401||response.status===403)throw Error('Entre novamente no Tribo OS para abrir o caderno.');
   if(!response.ok)throw Error('O serviço SilverBullet não está configurado para esta conta.');
   const data=await response.json();
   if(!publicPath(data.folder))throw Error('A pasta do caderno não está configurada no Workspace.');
   return profile=data;
  }).finally(()=>{configRequest=null});
 return configRequest;
}
function showFiles(open){
 filePanel.hidden=!open;
 files.setAttribute('aria-expanded',String(open));
}
async function loadSettings(){
 if(settingsRequest)return settingsRequest;
 settingsRequest=fetch(base+'.tribo/preferencias',{cache:'no-store'}).then(async response=>{
  if(!response.ok)return;
  settings=await response.json();
  showFiles(settings.files);
  if(ready)applyFont();
 }).catch(()=>{});
 return settingsRequest;
}
function saveSettings(){
 clearTimeout(settingsTimer);
 settingsTimer=setTimeout(async()=>{
  try{
   const response=await fetch(base+'.tribo/preferencias',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(settings)
   });
   if(!response.ok)throw Error('Não foi possível salvar as preferências do caderno.');
  }catch(error){issue(error)}
 },200);
}
showFiles(settings.files);
files.onclick=()=>{
 settings.files=filePanel.hidden;
 showFiles(settings.files);
 saveSettings();
};
document.querySelector('#notebook-refresh').onclick=()=>{tree.refresh();side?.refresh()};
const icons={
 tree:'M3 5h6l2 3h10v12H3z M3 12h18',
 link:'M9 15l6-6 M10 6l2-2a6 6 0 0 1 8 8l-2 2 M14 18l-2 2a6 6 0 0 1-8-8l2-2',
 photo:'M3 3h18v18H3z M3 17l5-5 4 4 5-6 4 5 M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 graph:'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 7l6 4 M9 17l6-4',
 plus:'M12 4v16 M4 12h16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6'
};
const tools=[
 ['plus','Nova nota',newNote],['search','Buscar notas','Navigate: Page Picker'],
 ['H1','Título','Text: Heading 1'],['H2','Subtítulo','Text: Heading 2'],['B','Negrito','Text: Bold'],['I','Itálico','Text: Italic'],
 ['≡','Lista','Text: Listify Selection'],['☑','Tarefa','Text: Taskify Line'],['link','Vincular nota','Text: Wiki Link'],
 ['photo','Inserir imagem','File: Upload'],['↩','Referências','Navigate: Linked Mentions'],['graph','Grafo local','Graph: Explore'],
 ['◎','Grafo global','Graph: Global Page Map'],['#','Etiquetas',etiquetas],['⌗','Marcadores Markdown','Navigate: Tag Picker'],['A−','Diminuir fonte',()=>scale(-1)],['A+','Aumentar fonte',()=>scale(1)],['◐','Tema','Theme: Toggle Light/Dark'],['⌘','Comandos','Open Command Palette']
];
for(const [symbol,title,action] of tools){
 const b=document.createElement('button');
 b.title=title;b.setAttribute('aria-label',title);
 if(icons[symbol])b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[symbol]+'"/></svg>';
 else b.textContent=symbol;
 if(['graph','#'].includes(symbol))b.append(title);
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
 settings.font=Math.min(32,Math.max(12,settings.font+delta));
 saveSettings();
 applyFont();
}
function applyFont(){
 const doc=frame.contentDocument;
 const css=doc.getElementById('tribo-type')||doc.createElement('style');
 css.id='tribo-type';css.textContent='.cm-editor .cm-content {font-size:'+settings.font+'px !important}';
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
async function show(name,isCurrent=()=>true){
 const url=base+name.split('/').map(encodeURIComponent).join('/');
 if(ready&&frame.contentWindow.location.pathname!==url&&client()?.ui?.viewState?.unsavedChanges){
  await client().save(true);
 }
 if(!isCurrent())return false;
 requestedNote=name+'.md';
 tree.highlight(profile.folder+'/'+requestedNote);
 document.body.dataset.mode='notebook';
 if(ready&&frame.contentWindow.location.pathname===url)return true;
 if(ready&&client()?.navigate){
  await client().navigate({path:requestedNote});
  return true;
 }
 toolbar.inert=true;
 if(frame.getAttribute('src')!==url||frame.dataset.failed==='true'){
  delete frame.dataset.failed;
  frame.src=url;
 }
 return true;
}
function workspacePicker(w){
 const pick=async input=>{
   try{
     const files=await pickWorkspace({accept:input.accept||'image/*',start:'Pictures'});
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
 const ticket=++frameLoad;
 ready=false;
 toolbar.inert=true;
 try{
  const w=frame.contentWindow,doc=w.document;
  if(!w.location.pathname.startsWith(base)||!doc.body)throw Error('O caderno não carregou. Confira o serviço SilverBullet.');
  workspacePicker(w);
  localizar(doc);
  for(let i=0;i<150;i++){
   if(ticket!==frameLoad||w.document!==doc)return;
   const instance=w.client;
   if(instance?.editorView&&typeof instance.runCommandByName==='function'){
    ready=true;
    toolbar.inert=false;
    status.hidden=true;
    try{paleta(instance);applyFont()}catch(error){issue(error)}
    return;
   }
   await new Promise(resolve=>setTimeout(resolve,100));
  }
  throw Error('O SilverBullet não iniciou. Abra Caderno para tentar novamente.');
 }catch(error){
  if(ticket!==frameLoad)return;
  frame.dataset.failed='true';
  issue(error);
 }
};

export async function notebook(path,isCurrent=()=>true){
 if(path&&(!publicPath(path)||!path.endsWith('.md')))return false;
 let cfg;
 try {
  cfg=await configuration();
 }catch(error){
  if(path&&!path.startsWith('Documents/'))return false;
  if(!isCurrent())return false;
  document.body.dataset.mode='notebook';
  issue(error);
  throw error;
 }
 if(!isCurrent())return false;
 if(path&&!path.startsWith(cfg.folder+'/'))return false;
 tree.show(cfg.folder);
 loadSettings();
 if(!side)side=sidebar(tags,cfg.folder,()=>client()?.currentPath?.()||requestedNote,
  note=>notebook(note),()=>etiquetas().catch(issue));
 status.hidden=true;
 const name=path?path.slice(cfg.folder.length+1,-3):requestedNote.slice(0,-3)||'index';
 return show(name,isCurrent);
}

export function plain(){document.body.dataset.mode='text'}
export function tracking(changed){
 setInterval(()=>{
  if(!ready||document.body.dataset.mode!=='notebook')return;
  const path=frame.contentWindow.location.pathname;
  if(!path.startsWith(base)||path===last)return;
  last=path;
  const name=client()?.currentPath?.();
  if(!publicPath(name)||!name.endsWith('.md'))return;
  requestedNote=name;
  tree.highlight(profile.folder+'/'+name);
  side?.highlight();
  changed(profile.folder+'/'+name);
 },450);
}

async function etiquetas(){
 const cfg=await configuration();
 if(!ready)throw Error('Aguarde o caderno carregar para editar etiquetas.');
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
