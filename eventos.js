import {pickWorkspace} from './seletor.js';
import {notebook,plain,tracking} from './caderno.js';
import {acceptFiles} from '/paje-ui/js/core/WorkspaceMedia.js';
import {globalEventBus as bus} from '/paje-ui/js/core/EventBus.js';
import {read,save} from './servico.js';

export function registrar(ui,createEditor,t){
  const docs=new Map();
  let editor, pathShown='', active=null, sequence=0, revision='';
  const error=e=>{ui.status.textContent=e.message};
  const dirty=doc=>doc.model.getAlternativeVersionId()!==doc.saved;

  function update(){
    if(!active)return;
    ui.status.textContent=dirty(active)?t[6]:'';
    ui.save.disabled=!dirty(active)||active.saving;
    active.tab.textContent=(dirty(active)?'● ':'')+active.path.split('/').pop();
  }

  function select(doc,focus=true){
    if(active)active.tab.setAttribute('aria-current','false');
    active=doc;
    ui.empty.hidden=true;ui.find.disabled=false;
    doc.tab.setAttribute('aria-current','true');
    ui.path.textContent=doc.path;
    editor.setModel(doc.model);
    if(focus)editor.focus();
    update();
  }

  async function plainEditor(){
    const instance=await createEditor();
    if(editor)return editor;
    editor=instance;
    editor.onDidChangeModelContent(update);
    editor.onDidChangeCursorPosition(({position:p})=>ui.position.textContent=p.lineNumber+':'+p.column);
    editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS,persist);
    return editor;
  }

  function announce(path,remote){
    pathShown=path;
    if(!remote){revision=crypto.randomUUID();bus.emit('texto:documento')}
  }

  async function open(path,remote=false){
    const ticket=++sequence;
    const current=()=>ticket===sequence;
    if(path.endsWith('.md')&&await notebook(path,current)){
      if(current())announce(path,remote);
      return;
    }

    if(!current())return;
    plain();
    ui.status.textContent=t[7];
    let doc=docs.get(path);
    const result=!doc||!dirty(doc)?await read(path):null;
    await plainEditor();
    if(!current())return;
    if(!doc){
      const language=/\.(md|markdown)$/i.test(path)?'markdown':'plaintext';
      const model=monaco.editor.createModel(result.content,language);
      const tab=document.createElement('button');
      tab.title=path;tab.onclick=()=>open(path).catch(error);
      ui.tabs.append(tab);
      doc={path,tab,model,meta:result.meta,saved:model.getAlternativeVersionId()};
      docs.set(path,doc);
    }else if(result&&!dirty(doc)){
      doc.meta=result.meta;
      if(result.content!==doc.model.getValue())doc.model.setValue(result.content);
      doc.saved=doc.model.getAlternativeVersionId();
    }
    select(doc);
    announce(path,remote);
  }

  async function persist(){
    const doc=active;
    if(!doc||document.body.dataset.mode!=='text'||!dirty(doc)||doc.saving)return;
    doc.saving=true;update();
    const version=doc.model.getAlternativeVersionId();
    try{
      doc.meta=await save(doc,doc.model.getValue());
      doc.saved=version;
      if(active===doc&&document.body.dataset.mode==='text'){
        announce(doc.path,false);
        update();if(!dirty(doc))ui.status.textContent=t[5];
      }
    }catch(e){error(e)}
    finally{doc.saving=false;if(active===doc)ui.save.disabled=!dirty(doc)}
  }

  ui.save.onclick=persist;
  ui.find.onclick=()=>editor?.getAction('actions.find').run();
  ui.wrap.onclick=()=>{
    const wrap=ui.wrap.getAttribute('aria-pressed')!=='true';
    ui.wrap.setAttribute('aria-pressed',String(wrap));editor?.updateOptions({wordWrap:wrap?'on':'off'});
  };
  ui.pick.onclick=ui.open.onclick=async()=>{
    try{
      const [path]=await pickWorkspace({accept:'.txt,.md,.csv,.markdown',pathsOnly:true,start:'Documents'});
      if(path)await open(path);
    }catch(e){error(e)}
  };

  bus.shareView({changed:'texto:documento',read:()=>({path:pathShown,revision}),apply:async view=>{
    if(view.path&&view.revision!==revision){revision=view.revision;await open(view.path,true)}
  }});
  tracking(path=>{if(pathShown!==path)announce(path,false)});

  function openNotebook(){
    const ticket=++sequence;
    document.body.dataset.mode='notebook';
    notebook('',()=>ticket===sequence).catch(error);
  }

  document.querySelector('#book').onclick=openNotebook;
  document.querySelector('#plain').onclick=()=>{
    ++sequence;
    pathShown='';
    plain();
    if(active){select(active);announce(active.path,false)}
  };
  acceptFiles(['text/plain','text/markdown','text/csv'],path=>open(path),error);
  if(!sequence)openNotebook();
}
