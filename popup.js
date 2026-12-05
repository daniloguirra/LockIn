const siteList = document.getElementById("site-list");
const empty = document.getElementById("empty");
const siteInput = document.getElementById("site-input");
const statusBadge = document.getElementById("status");
const toggleBtn = document.getElementById("toggle-btn");
const message = document.getElementById("message");

let current = { enabled: false, allowedDomains: [], lockedAt: null };

// Bateria de foco (versão compacta; código em battery.js)
const battery = FocusBattery.create(document.getElementById("battery-box"));


function render(state) {
  current = state;

  // Lista de sites
  siteList.replaceChildren();
  for (const domain of state.allowedDomains) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = domain;
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.title = `Remover ${domain}`;
    remove.textContent = "×";
    remove.addEventListener("click", () => send({ type: "removeSite", domain }));
    li.append(name, remove);
    siteList.append(li);
  }
  empty.hidden = state.allowedDomains.length > 0;

  // Status e botão principal
  statusBadge.textContent = state.enabled ? "🔒 Locked" : "🔓 Unlocked";
  statusBadge.className = "badge " + (state.enabled ? "on" : "off");
  toggleBtn.textContent = state.enabled ? "🔓 Unlock" : "🔒 Lock In";
  toggleBtn.className = state.enabled ? "danger" : "primary";

  battery.setLockedAt(state.enabled ? state.lockedAt : null);
}

async function send(msg) {
  const res = await chrome.runtime.sendMessage(msg);
  if (res && res.state) render(res.state);
  message.textContent = res && res.ok ? "" : (res && res.error) || "Algo deu errado.";
  return res && res.ok;
}

async function addSite(input) {
  if (await send({ type: "addSite", input })) siteInput.value = "";
  siteInput.focus();
}

document.getElementById("add-btn").addEventListener("click", () => addSite(siteInput.value));

siteInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addSite(siteInput.value);
});

toggleBtn.addEventListener("click", () => {
  send({ type: current.enabled ? "disable" : "enable" });
});

// Carrega o estado salvo ao abrir o popup
send({ type: "getState" });
siteInput.focus();
