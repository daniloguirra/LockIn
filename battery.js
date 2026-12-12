// Bateria de foco compartilhada (popup e página de bloqueio).
// Uso: const battery = FocusBattery.create(elemento);
//      battery.update(lockedAt | null);
const FocusBattery = (() => {
  const CELL_MIN = 20; // cada célula enche em 20 min
  const CELLS = 3;     // 3 células = bateria cheia (1 hora)
  const FULL_MIN = CELL_MIN * CELLS;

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
    <p class="battery-hint"></p>`;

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
    let lockedAt = null;

    function render() {
      const locked = !!lockedAt;
      const totalMin = locked ? Math.max(0, (Date.now() - lockedAt) / 60000) : 0;
      const charge = Math.min(totalMin, FULL_MIN); // depois de 1h a bateria fica cheia
      const isFull = charge >= FULL_MIN;
      const chargingIndex = Math.floor(charge / CELL_MIN);

      cells.forEach((cell, i) => {
        const f = Math.min(1, Math.max(0, (charge - i * CELL_MIN) / CELL_MIN));
        cell.firstElementChild.style.width = `${f * 100}%`;
        cell.classList.toggle("charging", locked && !isFull && i === chargingIndex);
      });

      elapsedEl.textContent = formatElapsed(totalMin);

      if (!locked) {
        hintEl.textContent = "Dê Lock In para começar a carregar.";
      } else if (isFull) {
        hintEl.textContent = "Bateria cheia! ⚡";
      } else {
        const left = Math.max(1, Math.ceil(CELL_MIN - (charge % CELL_MIN)));
        hintEl.textContent = `Carregando… próxima carga em ${left} min`;
      }
    }

    setInterval(render, 1000);
    render();

    return {
      update(lockedAtValue) {
        lockedAt = lockedAtValue || null;
        render();
      }
    };
  }

  return { create };
})();
