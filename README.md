# Lua · Nossa viagem

Aplicativo responsivo para organizar a viagem de fim de ano de 2026/2027.

## Estrutura do projeto

```text
lua-de-mel/
├── .github/
│   └── workflows/       # Automação de publicação no GitHub Pages
├── assets/              # Ícones e recursos visuais
├── css/                 # Folhas de estilo
├── js/                  # Código JavaScript da aplicação
├── index.html           # Ponto de entrada do site
├── manifest.webmanifest # Configuração de instalação (PWA)
├── sw.js                # Service worker e cache offline
└── README.md            # Documentação do projeto
```

## Funcionalidades

- Painel inicial com contagem regressiva para a viagem.
- Roteiro personalizável com sugestões para Maceió, Porto de Galinhas e Recife.
- Controle financeiro com entradas, despesas e previsões.
- Área de reservas com links e anexos.

## Executar localmente

Abra `index.html` em um navegador ou sirva a pasta com um servidor estático.

## Publicação

O workflow em `.github/workflows/deploy.yml` publica o conteúdo na branch `main` no GitHub Pages. Acompanhe o resultado na aba **Actions**.

## Dados e sincronização

Na versão atual, os dados do roteiro, financeiro e reservas ficam no armazenamento local do navegador (`localStorage`); anexos ficam no IndexedDB. Portanto, ainda não há sincronização entre dispositivos. Para compartilhar o app entre o casal, a próxima etapa será implementar autenticação e banco de dados em nuvem, preservando e migrando os dados existentes com segurança.

**Importante:** não limpe os dados do navegador nem o armazenamento do site antes da migração. Os dados locais ainda são a única cópia de alguns registros.
