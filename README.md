<p align="center">
  <img src="icons/icon128.png" alt="LockIn" width="96">
</p>

<h1 align="center">LockIn</h1>

<p align="center">
  Extensão para Chrome que te deixa em <b>modo foco</b> nos estudos:<br>
  libera apenas os sites que você escolher e trava todo o resto.
</p>

---

## ✨ Funcionalidades

- **Lista de sites liberados** — adicione quantos sites quiser colando o link completo (`https://www.youtube.com/watch?v=...`) ou só o domínio (`youtube.com`). Subdomínios são liberados automaticamente.
- **Lock In com um clique** — ao ativar, qualquer site fora da lista é redirecionado para uma tela de bloqueio.
- **Abas já abertas também são travadas** — não adianta deixar aquela aba aberta antes de ativar.
- **Tela de bloqueio com atalhos** — mostra botões para voltar direto aos sites liberados.
- **Bateria de foco** ⚡ — enquanto o Lock In está ativo, uma bateria vai carregando (aparece no popup e na tela de bloqueio):
  - cada célula enche a cada **20 minutos**;
  - 3 células = **1 bateria completa** (1 hora de foco);
  - as baterias completas ficam acumuladas abaixo da principal.
- **Sem servidor, sem conta** — tudo fica salvo localmente no navegador (`chrome.storage.local`).

## 📦 Instalação

A extensão ainda não está na Chrome Web Store, então a instalação é feita em modo desenvolvedor:

1. Baixe o projeto:
   ```bash
   git clone https://github.com/<daniloguirra>/LockIn.git
   ```
   ou clique em **Code → Download ZIP** e extraia a pasta.
2. Abra `chrome://extensions` no Chrome.
3. Ative o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e selecione a pasta `LockIn`.
5. (Opcional) Fixe o ícone do LockIn na barra de extensões.

> Funciona também em navegadores baseados em Chromium (Edge, Brave, Opera etc.).

## 🚀 Como usar

1. Clique no ícone do **LockIn**.
2. Cole o link de um site que você quer usar para estudar e clique em **+** (ou aperte Enter). Repita para quantos sites precisar.
3. Clique em **🔒 Lock In**.
4. Pronto: qualquer outro site vai cair na tela de bloqueio, e a bateria de foco começa a carregar.
5. Para sair do modo foco, abra o popup e clique em **🔓 Unlock**.

> Ao reiniciar o Chrome com o Lock In ativo, o bloqueio continua, mas a bateria de foco recomeça do zero.

## 🛠️ Como funciona

O bloqueio usa a API [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) do Manifest V3, com duas regras dinâmicas:

| Regra | Prioridade | Ação |
|---|---|---|
| Sites liberados (`requestDomains`) | 2 | `allow` |
| Qualquer página `http(s)://` | 1 | `redirect` para `blocked.html` |

Como a regra de liberação tem prioridade maior, só os domínios da lista passam. As regras se aplicam apenas à navegação principal (`main_frame`), então recursos externos dos sites liberados (imagens, scripts, vídeos de CDN) continuam carregando normalmente.

## 📁 Estrutura do projeto

```
LockIn/
├── manifest.json    # Configuração da extensão (Manifest V3)
├── background.js    # Service worker: estado, regras de bloqueio e mensagens
├── popup.html       # Interface do popup
├── popup.js         # Lógica do popup (lista de sites, Lock In / Unlock)
├── popup.css
├── blocked.html     # Página exibida quando um site é bloqueado
├── blocked.js       # Mostra os sites liberados e a bateria de foco
├── battery.js       # Componente da bateria de foco
├── battery.css
└── icons/           # Ícones 16, 32, 48 e 128 px
```

## 🔐 Permissões

| Permissão | Por quê |
|---|---|
| `declarativeNetRequest` | Criar as regras que liberam/bloqueiam sites |
| `storage` | Salvar a lista de sites e o estado do Lock In |
| `tabs` | Travar as abas que já estavam abertas ao ativar |
| `<all_urls>` (host) | Poder redirecionar qualquer site para a tela de bloqueio |

Nenhum dado sai do seu navegador.

## 🤝 Contribuindo

Sugestões e pull requests são bem-vindos! Abra uma *issue* para relatar bugs ou propor melhorias.
