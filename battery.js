// Bateria de foco compartilhada (popup e página de bloqueio).
// Uso: const battery = FocusBattery.create(elemento); battery.setLockedAt(timestamp | null);
const FocusBattery = (() => {
  const CELL_MIN = 20; // cada célula enche em 20 min
  const HOUR_MIN = 60; // 3 células = 1 bateria completa
  const MAX_MINI = 10; // quantas mini baterias desenhar antes de mostrar "+N"

  const TEMPLATE = `
    <div class="battery-head">
      <span>⚡ Carga de foco</span>
      <span class="elapsed">0 min</span>
    </div>
    <div class="battery">
      <div class="cell"><div class="fill"></div></div>
      <div class="cell"><div class="fill"></div></div>
      <div class="cell"><div class="fill"></div></div>
    </div>
    <p class="battery-hint"></p>
    <div class="full-batteries"></div>`;

  function formatElapsed(min) {
    const h = Math.floor(min / 60);
    const m = Math.floor(min % 60);
    return h ? `${h}h ${String(m).padStart(2, "0")}min` : `${m} min`;
  }

  function create(root) {
    root.classList.add("battery-box");
    root.innerHTML = TEMPLATE;

    const cells = [...root.querySelectorAll(".cell")];
    const elapsedEl = root.querySelector(".elapsed");
    const hintEl = root.querySelector(".battery-hint");
    const fullBox = root.querySelector(".full-batteries");
    let lockedAt = null;
    let lastFull = -1;

    function renderFullBatteries(full) {
      if (full === lastFull) return;
      lastFull = full;
      fullBox.replaceChildren();
      if (!full) return;
      for (let i = 0; i < Math.min(full, MAX_MINI); i++) {
        const mini = document.createElement("span");
        mini.className = "mini";
        fullBox.append(mini);
      }
      const label = document.createElement("span");
      label.className = "full-count";
      const extra = full > MAX_MINI ? `+${full - MAX_MINI} · ` : "";
      label.textContent = `${extra}${full} ${full === 1 ? "bateria completa" : "baterias completas"}`;
      fullBox.append(label);
    }

    function render() {
      const locked = !!lockedAt;
      const totalMin = locked ? Math.max(0, (Date.now() - lockedAt) / 60000) : 0;
      const full = Math.floor(totalMin / HOUR_MIN);
      const inHour = totalMin - full * HOUR_MIN;
      const chargingIndex = Math.floor(inHour / CELL_MIN);

      cells.forEach((cell, i) => {
        const f = Math.min(1, Math.max(0, (inHour - i * CELL_MIN) / CELL_MIN));
        cell.firstElementChild.style.width = `${f * 100}%`;
        cell.classList.toggle("charging", locked && i === chargingIndex);
      });

      elapsedEl.textContent = formatElapsed(totalMin);

      if (locked) {
        const left = Math.max(1, Math.ceil(CELL_MIN - (inHour % CELL_MIN)));
        hintEl.textContent = `Carregando… próxima carga em ${left} min`;
      } else {
        hintEl.textContent = "Dê Lock In para começar a carregar.";
      }

      renderFullBatteries(full);
    }

    setInterval(render, 1000);
    render();

    return {
      setLockedAt(value) {
        lockedAt = value || null;
        render();
      }
    };
  }

  return { create };
})();
