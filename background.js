// IDs fixos das regras dinâmicas
const ALLOW_RULE_ID = 1;
const BLOCK_RULE_ID = 2;

// Converte o que o usuário digitou (link completo ou só domínio) em um domínio limpo.
// Ex.: "https://www.youtube.com/watch?v=123" -> "youtube.com"
function normalizeDomain(input) {
  let text = (input || "").trim();
  if (!text) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = "https://" + text;
  try {
    const url = new URL(text);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    let host = url.hostname.toLowerCase();
    if (host.startsWith("www.")) host = host.slice(4);
    if (!host.includes(".") && host !== "localhost") return null;
    return host;
  } catch {
    return null;
  }
}

function isAllowed(urlString, domains) {
  try {
    const host = new URL(urlString).hostname.toLowerCase();
    return domains.some((d) => host === d || host.endsWith("." + d));
  } catch {
    return false;
  }
}

// Lê o estado salvo (e converte o formato antigo de 1 site só, se existir)
async function getState() {
  const data = await chrome.storage.local.get([
    "enabled", "allowedDomains", "allowedDomain", "lockedAt"
  ]);
  let allowedDomains = Array.isArray(data.allowedDomains) ? data.allowedDomains : [];
  if (!allowedDomains.length && data.allowedDomain) {
    allowedDomains = [data.allowedDomain];
    await chrome.storage.local.set({ allowedDomains });
    await chrome.storage.local.remove("allowedDomain");
  }
  const enabled = !!data.enabled && allowedDomains.length > 0;
  // lockedAt = momento em que o Lock In começou (base da bateria de foco)
  return { enabled, allowedDomains, lockedAt: enabled ? data.lockedAt || null : null };
}

async function saveState(state) {
  await chrome.storage.local.set(state);
}

// Cria (ou remove) as regras de bloqueio conforme o estado.
async function applyRules({ enabled, allowedDomains }) {
  const addRules = [];

  if (enabled && allowedDomains.length) {
    // Prioridade maior: libera os sites escolhidos (e seus subdomínios)
    addRules.push({
      id: ALLOW_RULE_ID,
      priority: 2,
      action: { type: "allow" },
      condition: {
        requestDomains: allowedDomains,
        resourceTypes: ["main_frame"]
      }
    });
    // Prioridade menor: qualquer outra página vai para a tela de bloqueio
    addRules.push({
      id: BLOCK_RULE_ID,
      priority: 1,
      action: { type: "redirect", redirect: { extensionPath: "/blocked.html" } },
      condition: {
        regexFilter: "^https?://",
        resourceTypes: ["main_frame"]
      }
    });
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [ALLOW_RULE_ID, BLOCK_RULE_ID],
    addRules
  });
}

// Abas já abertas em sites não liberados também são bloqueadas.
async function blockOpenTabs(domains) {
  const blockedUrl = chrome.runtime.getURL("blocked.html");
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.url && /^https?:\/\//.test(tab.url) && !isAllowed(tab.url, domains)) {
      chrome.tabs.update(tab.id, { url: blockedUrl });
    }
  }
}

// Salva, aplica as regras e, se o foco estiver ativo, bloqueia abas abertas.
async function commit(state) {
  if (!state.allowedDomains.length) state.enabled = false;
  if (!state.enabled) state.lockedAt = null;
  await saveState(state);
  await applyRules(state);
  if (state.enabled) await blockOpenTabs(state.allowedDomains);
  return { ok: true, state };
}

async function handleMessage(msg) {
  const state = await getState();

  switch (msg.type) {
    case "getState":
      return { ok: true, state };

    case "addSite": {
      const domain = normalizeDomain(msg.input);
      if (!domain) return { ok: false, error: "Link inválido. Ex.: https://www.site.com", state };
      if (state.allowedDomains.includes(domain)) {
        return { ok: false, error: `${domain} já está na lista.`, state };
      }
      state.allowedDomains.push(domain);
      return commit(state);
    }

    case "removeSite":
      state.allowedDomains = state.allowedDomains.filter((d) => d !== msg.domain);
      return commit(state);

    case "enable":
      if (!state.allowedDomains.length) {
        return { ok: false, error: "Adicione pelo menos um site antes de dar Lock In.", state };
      }
      if (!state.enabled) state.lockedAt = Date.now(); // nova sessão: bateria recomeça
      state.enabled = true;
      return commit(state);

    case "disable":
      state.enabled = false;
      return commit(state);

    default:
      return { ok: false, error: "Comando desconhecido.", state };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  handleMessage(msg)
    .then(sendResponse)
    .catch((err) => sendResponse({ ok: false, error: err.message }));
  return true; // resposta assíncrona
});

// Garante que as regras batem com o estado salvo ao instalar/atualizar/iniciar o Chrome.
// Ao reiniciar o Chrome com o Lock In ativo, a bateria recomeça do zero.
async function syncRules(resetBattery) {
  const state = await getState();
  if (state.enabled && (resetBattery || !state.lockedAt)) {
    state.lockedAt = Date.now();
    await saveState(state);
  }
  await applyRules(state);
}
chrome.runtime.onInstalled.addListener(() => syncRules(false));
chrome.runtime.onStartup.addListener(() => syncRules(true));
