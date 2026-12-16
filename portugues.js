const nomes={
'Workbench':'Ferramentas','Overview':'Visão geral','Configuration':'Configuração','Data':'Dados','Code':'Código','Libraries':'Bibliotecas','Maintenance':'Manutenção','Console':'Console','Links':'Vínculos','Tasks':'Tarefas','Top tags':'Principais etiquetas','Runtime':'Ambiente','Version':'Versão','Scripts':'Scripts','Styles':'Estilos','links and mentions':'vínculos e menções','No edits yet':'Nenhuma edição','Show':'Exibir','Expand':'Expandir','Show the filters and the selected object':'Exibir filtros e seleção','Name each relation on the canvas':'Nomear as relações','Show objects with no visible relation':'Mostrar itens sem relações visíveis','Focus: reset to the selected object and its direct relations':'Focar no item e nas relações diretas','Follow every shown relation outward until nothing is left to add':'Expandir todas as relações visíveis',

'Go to the index page':'Página inicial','Run command':'Executar comando','Toggle the Workbench':'Alternar ferramentas','Content':'Conteúdo','Library':'Biblioteca','All':'Tudo','Collapse Linked Mentions':'Recolher referências','Expand Linked Mentions':'Expandir referências','Widget actions':'Ações do painel','Line actions':'Ações da linha','Shown as: Bottom of page. Change placement':'Rodapé da página · Mudar posição','Shown as: Left sidebar. Change placement':'Barra esquerda · Mudar posição','Shown as: Right sidebar. Change placement':'Barra direita · Mudar posição',

'Page or document':'Página ou arquivo','Page Picker':'Buscar notas','Page picker':'Buscar notas','Open page':'Abrir página','New page':'Nova página','New Page':'Nova página','Search':'Pesquisar','Search...':'Pesquisar…','Filter':'Filtrar','Filter...':'Filtrar…','Filters':'Filtros','Tree':'Arquivos','Expand all':'Expandir tudo','Collapse all':'Recolher tudo','Close':'Fechar','Cancel':'Cancelar','OK':'OK','Delete':'Excluir','Rename':'Renomear','Save':'Salvar','Edit':'Editar','Upload':'Enviar','Home':'Início','Go home':'Ir ao início','Navigate: Home':'Início','Open Command Palette':'Abrir comandos','Command Palette':'Comandos','Command':'Comando','Commands':'Comandos','Page':'Página','Pages':'Páginas','Documents':'Documentos','Linked Mentions':'Referências vinculadas','Unlinked Mentions':'Menções sem vínculo','Backlinks':'Referências','Tags':'Etiquetas','Tag Picker':'Buscar etiquetas','No results':'Nenhum resultado','No matches':'Sem correspondências','Loading...':'Carregando…','Graph':'Grafo','Orphans':'Isoladas','Edge labels':'Nomes das conexões','Focus':'Foco','Reset':'Restaurar','Fit':'Ajustar','Settings':'Configurações','Relations':'Relações','Objects':'Objetos','Labels':'Rótulos','Depth':'Profundidade','Zoom in':'Ampliar','Zoom out':'Reduzir','File name for uploaded document':'Nome do arquivo enviado','Image':'Imagem','Link':'Vínculo','Copy':'Copiar','Find':'Localizar','Replace':'Substituir','Replace all':'Substituir tudo','Next':'Próximo','Previous':'Anterior','History':'Histórico','Today':'Hoje','Yesterday':'Ontem','Back':'Voltar','Forward':'Avançar','Create':'Criar','Open':'Abrir','Toggle sidebar':'Alternar barra lateral','Toggle dark mode':'Alternar tema escuro','Go to page':'Ir para a página','Page name':'Nome da página','More':'Mais','More options':'Mais opções','Read only':'Somente leitura'
};
import {comandos} from './comandos.js';
import {painel} from './painel.js';
Object.assign(nomes,painel,comandos);
const lookup=s=>Object.hasOwn(nomes,s)?nomes[s]:s;

// Localize the searchable rows. Resolve to the registered ID before recording or invoking.
export function paleta(client){
 const list=client.listPaletteCommands.bind(client), reverse=new Map();
 client.listPaletteCommands=async (...args)=>{
  const rows=await list(...args),ids=new Set(rows.map(row=>row.name));
  return rows.map(row=>{
   const label=Object.hasOwn(comandos,row.name)?comandos[row.name]:null;
   if(!label||ids.has(label))return row;
   reverse.set(label,row.name);
   return {...row,name:label};
  });
 };
 for(const key of ['registerCommandRun','runCommandByName']){
  const original=client[key].bind(client);
  client[key]=(name,...args)=>original(reverse.get(name)??name,...args);
 }
}
const calendar={Jan:'jan',Feb:'fev',Mar:'mar',Apr:'abr',May:'mai',Jun:'jun',Jul:'jul',Aug:'ago',Sep:'set',Oct:'out',Nov:'nov',Dec:'dez',Mon:'seg',Tue:'ter',Wed:'qua',Thu:'qui',Fri:'sex',Sat:'sáb',Sun:'dom'};
const prefixes={'Navigate to':'Ir para','Open tag page for':'Abrir página da etiqueta','Open':'Abrir','Unpin':'Desafixar','Pin':'Fixar','Kind of column':'Tipo da coluna','Column':'Coluna','Theme default':'Cor do tema','Indexing':'Indexando'};
const counts={options:'opções',modified:'alteradas',results:'resultados',problems:'problemas',edits:'edições',pages:'páginas',tasks:'tarefas',scripts:'scripts'};
function traduz(s){
 if(Object.hasOwn(nomes,s))return nomes[s];
 const hint=s.match(/^(.+?)( \((?:Ctrl|Alt|Shift|Cmd|Meta|⌘).+\))$/);
 if(hint)return lookup(hint[1])+hint[2];
 for(const [key,value] of Object.entries(prefixes))if(s.startsWith(key+' '))return value+s.slice(key.length);
 return s.replace(/^Requires (.+), which doesn't resolve against a library without a URI$/,'A dependência $1 exige uma biblioteca com URI.')
 .replace(/^(All|Loaded|Failed|Custom|Built-in|Quarantined|Boot|Errors|Warnings|Info) (\d+)$/,(_,k,n)=>lookup(k)+' '+n)
 .replace(/^(\d+) (options|modified|results|problems|edits|pages|tasks|scripts)$/,(_,n,k)=>n+' '+counts[k])
 .replace(/^(\+?\d+) this month$/,'$1 neste mês')
 .replace(/^(\d+) edits in the last 7 days$/,'$1 edições nos últimos 7 dias')
 .replace(/^(\d{4}-\d\d-\d\d: \d+) edits?$/,'$1 edições');
}
const ui='.sb-nav-root-native,.sb-nav-header,.sb-anchored-menu,[role=menu],.sb-page-widget-title,.sb-page-widget-bar,.sb-nav-title,.sb-segments,.sb-modal,button,label,option,summary,legend,[role=button],[role=tab],.sb-notification,.sb-toast,.sb-flash';
const protectedText='[contenteditable=true],pre,code,kbd,script,style,textarea,svg,.sb-page-title,.sb-page-prefix,.sb-nav-row,.sb-wb-lib-name,.sb-wb-lib-dep-name,.sb-wb-lib-card-title,.sb-wbo-name,.sb-wbo-pill,.sb-wb-log,.sb-wb-value,.sb-wb-key,td,.sb-anchored-menu-subtitle';
export function localizar(doc){
 doc.documentElement.lang='pt-BR';
 function update(el){
  if(!el||el.closest('.sb-wb-lib-name,.sb-wb-lib-card-title,.sb-wbo-name,.sb-wbo-pill,.sb-wb-lib-dep-name,svg,script,style,textarea,pre,code,.sb-wb-log'))return;
  if(el.closest('.cm-content')&&!el.closest('.sb-page-widget-bar,.sb-page-widget-title,button'))return;
  for(const a of ['placeholder','title','aria-label','data-tooltip']){
   const s=el.getAttribute(a);if(!s)continue;
   const t=traduz(s);if(t!==s)el.setAttribute(a,t);
  }
  if(el.closest(protectedText)&&!el.closest('.sb-page-widget-bar,.sb-page-widget-title,button[aria-label]'))return;
  if(!el.closest(ui))return;
  for(const n of el.childNodes){
   if(n.nodeType!==3)continue;
   const s=n.data.trim(),t=el.matches('.sb-wbo-heat-month,.sb-wbo-heat-day')&&Object.hasOwn(calendar,s)?calendar[s]:traduz(s);
   if(s!==t){
    if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.textContent;
    n.data=n.data.replace(s,()=>t);
   }
  }
 }
 function scan(n){
  if(n.nodeType!==1)return update(n.parentElement);
  if(n.closest('svg,script,style,.sb-wb-log,pre,code,textarea'))return;
  update(n);
  const walker=doc.createTreeWalker(n,1,{acceptNode:e=>e.matches('svg,script,style,textarea,pre,code,.sb-wb-log')?2:1});
  while(walker.nextNode())update(walker.currentNode);
 }
 scan(doc.body);
 new doc.defaultView.MutationObserver(ms=>{
  for(const m of ms){
   if(m.type==='childList')m.addedNodes.forEach(scan);
   else if(m.type==='characterData')update(m.target.parentElement);
   else update(m.target);
  }
 }).observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label','data-tooltip']});
}
