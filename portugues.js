const nomes={
'Workbench':'Ferramentas','Overview':'Visão geral','Configuration':'Configuração','Data':'Dados','Code':'Código','Libraries':'Bibliotecas','Maintenance':'Manutenção','Console':'Console','Links':'Vínculos','Tasks':'Tarefas','Top tags':'Principais etiquetas','Runtime':'Ambiente','Version':'Versão','Scripts':'Scripts','Styles':'Estilos','links and mentions':'vínculos e menções','No edits yet':'Nenhuma edição','Show':'Exibir','Expand':'Expandir','Show the filters and the selected object':'Exibir filtros e seleção','Name each relation on the canvas':'Nomear as relações','Show objects with no visible relation':'Mostrar itens sem relações visíveis','Focus: reset to the selected object and its direct relations':'Focar no item e nas relações diretas','Follow every shown relation outward until nothing is left to add':'Expandir todas as relações visíveis',

'Go to the index page':'Página inicial','Run command':'Executar comando','Toggle the Workbench':'Alternar ferramentas','Content':'Conteúdo','Library':'Biblioteca','All':'Tudo','Collapse Linked Mentions':'Recolher referências','Expand Linked Mentions':'Expandir referências','Widget actions':'Ações do painel','Line actions':'Ações da linha','Shown as: Bottom of page. Change placement':'Rodapé da página · Mudar posição','Shown as: Left sidebar. Change placement':'Barra esquerda · Mudar posição','Shown as: Right sidebar. Change placement':'Barra direita · Mudar posição',

'Page or document':'Página ou arquivo','Page Picker':'Buscar notas','Page picker':'Buscar notas','Open page':'Abrir página','New page':'Nova página','New Page':'Nova página','Search':'Pesquisar','Search...':'Pesquisar…','Filter':'Filtrar','Filter...':'Filtrar…','Filters':'Filtros','Tree':'Arquivos','Expand all':'Expandir tudo','Collapse all':'Recolher tudo','Close':'Fechar','Cancel':'Cancelar','OK':'OK','Delete':'Excluir','Rename':'Renomear','Save':'Salvar','Edit':'Editar','Upload':'Enviar','Home':'Início','Go home':'Ir ao início','Navigate: Home':'Início','Open Command Palette':'Abrir comandos','Command Palette':'Comandos','Command':'Comando','Commands':'Comandos','Page':'Página','Pages':'Páginas','Documents':'Documentos','Linked Mentions':'Referências vinculadas','Unlinked Mentions':'Menções sem vínculo','Backlinks':'Referências','Tags':'Etiquetas','Tag Picker':'Buscar etiquetas','No results':'Nenhum resultado','No matches':'Sem correspondências','Loading...':'Carregando…','Graph':'Grafo','Orphans':'Isoladas','Edge labels':'Nomes das conexões','Focus':'Foco','Reset':'Restaurar','Fit':'Ajustar','Settings':'Configurações','Relations':'Relações','Objects':'Objetos','Labels':'Rótulos','Depth':'Profundidade','Zoom in':'Ampliar','Zoom out':'Reduzir','File name for uploaded document':'Nome do arquivo enviado','Image':'Imagem','Link':'Vínculo','Copy':'Copiar','Find':'Localizar','Replace':'Substituir','Replace all':'Substituir tudo','Next':'Próximo','Previous':'Anterior','History':'Histórico','Today':'Hoje','Yesterday':'Ontem','Back':'Voltar','Forward':'Avançar','Create':'Criar','Open':'Abrir','Toggle sidebar':'Alternar barra lateral','Toggle dark mode':'Alternar tema escuro','Go to page':'Ir para a página','Page name':'Nome da página','More':'Mais','More options':'Mais opções','Read only':'Somente leitura'
};
export function localizar(doc){
 doc.documentElement.lang='pt-BR';
 const traduz=s=>Object.hasOwn(nomes,s)?nomes[s]:s;
 const aplicar=el=>{
  if(!el)return;
  if(el.matches('.sb-page-widget-title,.sb-wbo-label,.sb-wbo-sub,.sb-wbo-kv dt,.sb-nav-title,.sb-nav-tab,[role=tab]')){for(const n of el.childNodes)if(n.nodeType===3){const t=n.data.trim();if(t!==traduz(t))n.data=n.data.replace(t,traduz(t))}return}
  if(el.closest('.cm-editor,[contenteditable=true],pre,code,script,style,textarea,svg,a[href],.sb-page-title'))return;
  for(const a of ['placeholder','title','aria-label','data-tooltip']){
   const s=el.getAttribute(a);if(!s)continue;if(s.startsWith('Navigate to ')){el.setAttribute(a,'Ir para '+s.slice(12));continue}const k=s.split(' (Ctrl')[0];if(traduz(k)!==k)el.setAttribute(a,traduz(k)+s.slice(k.length));
  }
  if(!el.closest('button,label,dialog,option,[role=button],.sb-modal,h2,h3,summary,legend'))return;
  if(el.closest('[data-view-id="std.tree"]')&&!el.closest('button'))return;
  for(const n of el.childNodes)if(n.nodeType===3){
   const s=n.data.trim();if(traduz(s)!==s)n.data=n.data.replace(s,traduz(s));
  }
 };
 function scan(n){
  if(n.nodeType!==1)return aplicar(n.parentElement);
  if(n.closest('svg'))return;
  aplicar(n);n.querySelectorAll('[title],[aria-label],[placeholder],[data-tooltip],button,label,summary,legend,option,h2,h3,[role=button],button span,.sb-page-widget-title,.sb-wbo-label,.sb-wbo-sub,.sb-wbo-kv dt,.sb-nav-title,.sb-nav-tab,[role=tab]').forEach(aplicar);
 }
 scan(doc.body);
 new doc.defaultView.MutationObserver(ms=>{for(const m of ms)if(m.type==='childList')m.addedNodes.forEach(scan);else aplicar(m.target)})
 .observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title','placeholder','aria-label','data-tooltip']});
}
