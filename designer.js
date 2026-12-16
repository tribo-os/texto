import {Controles} from './propriedades.js';
import {registrar} from './eventos.js';
const ui=new Controles();
const language=(document.documentElement.lang||navigator.language).slice(0,2);
const t=({
  pt:'Abrir|Buscar|Quebra de linha|Salvar|Abrir do Workspace|Salvo|Modificado|Carregando…',
  en:'Open|Find|Word wrap|Save|Open from Workspace|Saved|Modified|Loading…',
  es:'Abrir|Buscar|Ajuste de línea|Guardar|Abrir desde Workspace|Guardado|Modificado|Cargando…'
}[language]||'Abrir|Buscar|Quebra de linha|Salvar|Abrir do Workspace|Salvo|Modificado|Carregando…').split('|');
[ui.open,ui.find,ui.wrap,ui.save,ui.pick].forEach((el,i)=>el.textContent=t[i]);
require.config({paths:{vs:'/vendor/vs'}});
require(['vs/editor/editor.main'],()=>{
  const theme=()=>document.documentElement.dataset.theme==='light'?'vs':'vs-dark';
  const editor=monaco.editor.create(ui.host,{theme:theme(),model:null,automaticLayout:true,wordWrap:'on',minimap:{enabled:false},scrollBeyondLastLine:false});
  new MutationObserver(()=>monaco.editor.setTheme(theme())).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  registrar(ui,editor,t);
});
