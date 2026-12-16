import {notebook,plain,tracking} from './caderno.js';
import {acceptFiles} from '/paje-ui/js/core/WorkspaceMedia.js';
import {globalEventBus as bus} from '/paje-ui/js/core/EventBus.js';
import {read,save} from './servico.js';
export function registrar(ui,editor,t){
  const docs=new Map();
  let page='',active=null, sequence=0, revision='';
  const error=e=>{ui.status.textContent=e.message;console.error('Texto',e.message)};
  const dirty=doc=>doc.model.getAlternativeVersionId()!==doc.saved;
  function update(){
    ui.status.textContent=dirty(active)?t[6]:'';
    ui.save.disabled=!dirty(active)||active.saving;
    active.tab.textContent=(dirty(active)?'● ':'')+active.path.split('/').pop();
  }
  function select(doc){
    if(active)active.tab.setAttribute('aria-current','false');
    active=doc;
    ui.empty.hidden=true;ui.find.disabled=false;
    doc.tab.setAttribute('aria-current','true');
    ui.path.textContent=doc.path;
    editor.setModel(doc.model);editor.focus();
    update();
  }
  async function open(path,remote=false){
    const ticket=++sequence;
    if(await notebook(path)){
      page=path;
      if(!remote){revision=crypto.randomUUID();bus.emit('texto:documento')}
      return
    }
    page='';plain();
    let doc=docs.get(path);
    if(!doc||!dirty(doc)){
      ui.status.textContent=t[7];
      const {meta,content}=await read(path);
      if(ticket!==sequence)return;
      if(!doc){
        const model=monaco.editor.createModel(content,'plaintext');
        const tab=document.createElement('button');
        tab.title=path;tab.onclick=()=>open(path).catch(error);
        ui.tabs.append(tab);
        doc={path,tab,model,meta,saved:model.getAlternativeVersionId()};
        docs.set(path,doc);
      }else if(!dirty(doc)){
        doc.meta=meta;
        if(content!==doc.model.getValue())doc.model.setValue(content);
        doc.saved=doc.model.getAlternativeVersionId();
      }
    }
    select(doc);
    if(!remote){revision=crypto.randomUUID();bus.emit('texto:documento')}
  }
  async function persist(){
    const doc=active;
    if(!doc||!dirty(doc)||doc.saving)return;
    doc.saving=true;update();
    const version=doc.model.getAlternativeVersionId();
    try{
      doc.meta=await save(doc,doc.model.getValue());
      doc.saved=version;revision=crypto.randomUUID();
      bus.emit('texto:documento');
      if(active===doc){update();if(!dirty(doc))ui.status.textContent=t[5]}
    }catch(e){error(e)}
    finally{doc.saving=false;if(active===doc)ui.save.disabled=!dirty(doc)}
  }
  editor.onDidChangeModelContent(()=>{if(active)update()});
  editor.onDidChangeCursorPosition(({position:p})=>ui.position.textContent=p.lineNumber+':'+p.column);
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS,persist);
  ui.save.onclick=persist;
  ui.find.onclick=()=>editor.getAction('actions.find').run();
  ui.wrap.onclick=()=>{
    const wrap=ui.wrap.getAttribute('aria-pressed')!=='true';
    ui.wrap.setAttribute('aria-pressed',String(wrap));editor.updateOptions({wordWrap:wrap?'on':'off'});
  };
  ui.pick.onclick=ui.open.onclick=async()=>{
    try{
      const [path]=await window.TriboFiles.pick({accept:'.txt,.md,.csv,.markdown',pathsOnly:true});
      if(path)await open(path);
    }catch(e){error(e)}
  };
  bus.shareView({changed:'texto:documento',read:()=>({path:page||active?.path||'',revision}),apply:async view=>{
    if(view.path&&view.revision!==revision){revision=view.revision;await open(view.path,true)}
  }});
  tracking(path=>{if(page===path)return;page=path;revision=crypto.randomUUID();bus.emit('texto:documento')});
  document.querySelector('#book').onclick=()=>notebook('').then(ok=>{if(!ok)error(Error('Serviço SilverBullet indisponível.'))});
  setTimeout(()=>{if(!sequence)notebook('').catch(error)},450);
  acceptFiles(['text/plain','text/markdown','text/csv'],path=>open(path),error);
}
