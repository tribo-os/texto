# Texto

Editor de documentos UTF-8 para o Tribo OS. Abre arquivos do Workspace por associação MIME ou pelo seletor do sistema. O Monaco é servido pelo Tribo. Ctrl+S salva o documento existente com verificação de tamanho e data de modificação. Documentos com edições pendentes permanecem em abas separadas durante o uso. Limite de 3 MiB por documento.

## Caderno do Tribo

A integração usa o servidor SilverBullet 3.0.1 em loopback e a rota autenticada /api/caderno/ do Tribo. O serviço de sistema precisa ser provisionado por conta. Nenhuma senha integra o pacote. Somente as notas .md sob a pasta configurada são encaminhadas ao caderno. Sem o serviço ou fora da pasta, o editor usa o Monaco. O botão TXT retorna ao editor simples. Para criar uma nota em uma pasta, digite Pasta/Título.

O editor nativo permite abrir a árvore, navegar pelas referências e alternar entre o grafo local e o global. A inserção de imagens usa o seletor do Workspace. O acesso remoto depende da sessão ativa do desktop.
