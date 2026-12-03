# Portal DEST

Aplicação web estática da Diretoria de Estratégia e Tecnologia (DEST/SESP-PR), com acesso a ferramentas de trabalho, documentos e materiais das unidades de segurança pública.

O projeto usa HTML, CSS e JavaScript nativos. Não requer etapa de build nem instalação de dependências para publicação.

## Aplicações

| Página | Caminho | Descrição |
|---|---|---|
| Links Úteis | `index.html` | Acesso rápido a recursos e páginas institucionais. |
| Ferramentas | `ferramentas/` | Planilhas, modelos e edição de documentos, máscaras, cálculos de vigência, calendário de feriados e consulta de CNPJ. |
| Unidades-fsp | `fsppr/` | Materiais de trabalho organizados por unidade, incluindo PMPR, CBMPR, PCPR, PCIPR e DEPPEN. |

## Funcionalidades

- **Ferramentas de documentos:** acesso a planilhas e modelos; recursos para preencher e exportar documentos.
- **Máscaras:** aplicação e remoção de formatos para CPF, CNPJ, eProtocolo e número GMS.
- **Vigência contratual:** cálculos por dias, meses ou anos, com convenção de contagem configurável.
- **Calendário SESP:** consulta, importação e edição de feriados por ano.
- **Consulta de CNPJ:** busca de dados públicos pela BrasilAPI.
- **Preferências de interface:** tema, tamanho de fonte e configurações salvas no navegador.
- **Instalação como PWA:** acesso em modo independente nos navegadores compatíveis.

## Tecnologias

- HTML5 e CSS3.
- JavaScript com ES Modules nativos e Web Components.
- Service Worker e Web App Manifest para recursos de PWA.
- Bootstrap Icons e bibliotecas de documentos carregadas por CDN.
- BrasilAPI para consulta pública de CNPJ.

Não há framework, bundler ou processo de compilação. As páginas são servidas diretamente como arquivos estáticos.

## Executar localmente

Sirva a pasta do projeto por HTTP local. Por exemplo, com Python:

```bash
git clone https://github.com/setordecontratos-sesp/app-ccc.git
cd app-ccc
python -m http.server 8000
```

Abra `http://localhost:8000/`. Também é possível usar a extensão Live Server do VS Code.

O servidor local é necessário para que os módulos JavaScript e o Service Worker funcionem corretamente. Abrir os arquivos diretamente por `file://` não oferece suporte confiável a esses recursos. O Service Worker requer HTTPS em produção ou `localhost` durante o desenvolvimento.

## PWA e funcionamento offline

O projeto usa um manifesto compartilhado em `manifest.json` e um Service Worker em `sw.js`.

- A instalação abre por padrão em `ferramentas/`.
- O escopo do PWA cobre a raiz publicada do projeto e inclui Links Úteis, Ferramentas e Unidades-fsp.
- O Service Worker armazena em cache páginas e recursos essenciais e oferece fallback para navegação offline quando há uma cópia em cache.
- Consultas à BrasilAPI, documentos externos e outros recursos que dependem de serviços externos requerem conexão.

O comportamento de instalação e cache depende de um navegador compatível e de uma origem segura, como HTTPS.

## Publicação no GitHub Pages

O repositório está preparado para publicação como site de projeto, na base `/app-ccc/`.

1. No GitHub, abra **Settings > Pages**.
2. Selecione **Deploy from a branch**, a branch `main` e a pasta `/(root)`.
3. Após a publicação, o endereço padrão será `https://setordecontratos-sesp.github.io/app-ccc/`.

Rotas esperadas:

| Página | Caminho publicado |
|---|---|
| Links Úteis | `/app-ccc/` |
| Ferramentas | `/app-ccc/ferramentas/` |
| Unidades-fsp | `/app-ccc/fsppr/` |

Os links internos usam caminhos relativos para funcionar sob o prefixo do repositório. Em particular, a navegação da página inicial para Unidades-fsp aponta para `./fsppr/`. Ao adicionar rotas ou recursos locais, preserve o prefixo do projeto; evite caminhos absolutos iniciados por `/`.

## Testes

Os testes de contrato usam o test runner nativo do Node.js:

```bash
node --test tests/fsppr-contract.test.mjs
```

## Estrutura principal

```text
.
├── index.html                 # Links Úteis
├── ferramentas/
│   └── index.html             # Ferramentas
├── fsppr/
│   └── index.html             # Unidades-fsp
├── manifest.json              # Configuração compartilhada do PWA
├── sw.js                      # Cache e suporte offline
├── src/
│   ├── images/                # Logos e ícones
│   ├── js/                    # Entradas, módulos, componentes e serviços
│   └── styles/                # Estilos compartilhados e por página
├── tests/                     # Testes de contrato
└── .nojekyll                  # Publicação estática no GitHub Pages
```
