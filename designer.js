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
let editorPromise;
function createEditor() {
  if (editorPromise) return editorPromise;
  editorPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/vs/loader.js';
    script.onerror = () => {
      script.remove();
      reject(new Error('O editor de texto do Tribo está indisponível.'));
    };
    script.onload = () => {
      window.require.config({paths:{vs:'/vendor/vs'}});
      window.require(['vs/editor/editor.main'], () => {
        const theme = () => document.documentElement.dataset.theme === 'light' ? 'vs' : 'vs-dark';
        const editor = monaco.editor.create(ui.host, {theme:theme(), model:null, automaticLayout:true,
          wordWrap:'on', minimap:{enabled:false}, scrollBeyondLastLine:false});
        new MutationObserver(() => monaco.editor.setTheme(theme())).observe(document.documentElement,
          {attributes:true, attributeFilter:['data-theme']});
        resolve(editor);
      }, () => reject(new Error('Não foi possível carregar o editor de texto.')));
    };
    document.head.append(script);
  }).catch(error => {
    editorPromise = undefined;
    throw error;
  });
  return editorPromise;
}

registrar(ui, createEditor, t);
