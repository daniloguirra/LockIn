// Bateria de foco (código em battery.js)
const battery = FocusBattery.create(document.getElementById("battery-box"));

function updateBattery() {
  chrome.storage.local.get(["enabled", "lockedAt"]).then(({ enabled, lockedAt }) => {
    battery.update(enabled ? lockedAt : null);
  });
}
updateBattery();

chrome.storage.onChanged.addListener(updateBattery);

chrome.storage.local.get(["enabled", "allowedDomains"]).then(({ enabled, allowedDomains }) => {
  if (!enabled || !Array.isArray(allowedDomains) || !allowedDomains.length) return;

  const text = document.getElementById("text");
  text.textContent = "Volta aos estudos! Este site está travado.";
  text.append(document.createElement("br"), "liberados:");

  const links = document.getElementById("links");
  for (const domain of allowedDomains) {
    const a = document.createElement("a");
    a.className = "button";
    a.href = `https://${domain}`;
    a.textContent = domain;
    a.title = domain; // mostra o nome inteiro se for cortado
    links.append(a);
  }
});
