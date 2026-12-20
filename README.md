# Texto

Editor de documentos UTF-8 para o Tribo OS. Abre arquivos do Workspace por associação MIME ou pelo seletor do sistema. O Monaco é servido pelo Tribo. Ctrl+S salva o documento existente com verificação de tamanho e data de modificação. Documentos com edições pendentes permanecem em abas separadas durante o uso. Limite de 3 MiB por documento.

## Caderno do Tribo

A integração usa o servidor SilverBullet 3.0.1 em loopback e a rota autenticada /api/caderno/ do Tribo. O serviço de sistema precisa ser provisionado por conta. As notas .md sob a pasta configurada abrem no caderno. Se o serviço estiver indisponível, o modo Caderno mostra o erro e permite tentar novamente. Arquivos de texto comuns e Markdown fora do caderno usam Monaco. O botão Texto retorna a esse editor. Para criar uma nota em uma pasta, digite Pasta/Título.

A barra Arquivos usa a pasta configurada como raiz e lista as notas e as etiquetas do Saci. A fonte e o estado dessa barra são salvos pelo FastAPI no SQLite do Texto em /var/db/tribo-texto. O SilverBullet oferece referências e grafos local e global. A inserção de imagens usa o seletor do Workspace. O acesso remoto depende da sessão ativa do desktop.

## Documentos e etiquetas

O perfil padrão do Tribo usa Documents na raiz do Workspace. A barra acompanha o caminho configurado no serviço. As subpastas fazem parte do nome da nota. Use [[Pasta/Nota]] para referências. O botão Etiquetas consulta o Saci e altera somente o vínculo da nota salva, sem reescrever o Markdown. Marcadores Markdown continuam disponíveis à parte. Os comandos internos e o conteúdo dos documentos mantêm seus nomes originais.

## Português do Brasil

O painel Ferramentas (Workbench), os menus e a busca da paleta usam dicionários locais. Em comandos.js as chaves são identificadores do SilverBullet 3.0.1 e os valores são os nomes exibidos. Ao atualizar o servidor, confira se existem comandos novos e se os nomes traduzidos são únicos. A execução e o histórico usam os identificadores originais. Notas, caminhos, nomes de bibliotecas, expressões e registros técnicos conservam o texto de origem.

## Etiquetas do Saci na barra lateral

Abra Arquivos e use Etiquetas do Saci abaixo da árvore. A seta recolhe as subetiquetas. O nome lista as notas diretamente vinculadas à etiqueta, na raiz de Documentos e nas subpastas. Clique na nota para abrir ou no nome da etiqueta no topo para voltar. Use + para editar os vínculos da nota atual e ↻ para atualizar o catálogo. O filtro depende do GET autenticado /api/caderno/.tribo/etiquetas/notas?all_of= no Tribo. Não indexa hashtags do Markdown.
