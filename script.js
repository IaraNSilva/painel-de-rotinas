/********************
 * ROTINAS — definição
 ********************/
const ROTINAS = [
  // MOVIMENTAR (quarta com alternância 6+6)
  {
    nome: "Movimentar (verificar) — alternância 6+6",
    dias: ["qua"],
    // SEMANA PAR (6)
    grupoA: [
      "Processo migrado — Migração concluída",
      "Cumprimento de sentença — Cumprir",
      "Expediente — Com manifestação",
      "Expediente — Sem manifestação",
      "Expediente de contrarrazões de recurso — Com manifestação",
      "Expediente de recurso — Com manifestação",
    ],
    // SEMANA ÍMPAR (6)
    grupoB: [
      "Expediente de obrigação de fazer — Sem manifestação",
      "Expediente de obrigação de fazer — Com manifestação",
      "Obrigação de fazer — Intimar",
      "Remessa para TR — Remeter",
      "Secretaria — Documento assinado — Verificar",
      "DJEN — Analisar falha",
    ],
  },

  // MOVIMENTAR — Terça e Quinta (RPV-PRC)
  {
    nome: "RPV-PRC (ter/qui)",
    dias: ["ter", "qui"],
    itens: [
      "RPV-PRC — Expediente — Com manifestação",
      "RPV-PRC — Expediente — Sem manifestação",
      "RPV-PRC — Revisar comunicação",
      "RPV-PRC — Autuar requisitório",
    ],
  },

  // MOVIMENTAR — Segunda e Quarta (Secretaria)
  {
    nome: "Secretaria (seg/qua)",
    dias: ["seg", "qua"],
    itens: [
      "Secretaria — Recebidos do magistrado com pendência de intimação",
      "Secretaria — Recebidos do magistrado sem intimação",
      "Secretaria — Recebidos do magistrado sem intimação URGENTE",
    ],
  },

  // CONTROLAR — apenas sextas PAR (quando em “auto” ou “semanas PAR”)
  {
    nome: "Controlar (quinzenal — sextas PAR)",
    dias: ["sex"],
    itens: [
      "Comunicação expediente físico — Aguardar",
      "Controle de prazo — Em curso",
      "Controle de prazo para contrarrazões de recurso — Em curso",
      "Controle de prazo para contrarrazões dos embargos — Em curso",
      "Controle de prazo para obrigação de fazer — Em curso",
      "Controle de prazo para recurso — Em curso",
      "Remessa para TR — Aguardar obrigação de fazer",
      "RPV-PRC — Controle de prazo — Em curso",
      "Secretaria — Aguardar obrigação de fazer",
      "RPV-PRC — Elaborar comunicação",
    ],
    controlarQuinzenal: true,
  },

  // ARQUIVAR/TR — segunda/terça/quinta
  {
    nome: "Arquivar/TR",
    dias: ["seg", "ter", "qui"],
    itens: [
      "Arquivamento — Analisar nova petição",
      "Arquivar — Analisar conclusão aberta",
      "Devolvidos da TR",
      "DJEN — Aguardar publicação",
      "Recebidos da TR",
      "Remessa para TR — Aguardar pendência",
      "Remessa para TR — Analisar perícia",
      "Trânsito em julgado — Certificar",
    ],
  },

  // ELABORAR — divisão exata por dia
  {
    nome: "Elaborar — Segunda",
    dias: ["seg"],
    itens: ["Comunicação — Elaborar", "Cálculo — Elaborar", "Elaborar documento"],
  },
  {
    nome: "Elaborar — Terça",
    dias: ["ter"],
    itens: ["Cálculo — Elaborar", "RPV-PRC — Elaborar"],
  },
  {
    nome: "Elaborar — Quarta",
    dias: ["qua"],
    itens: ["Cálculo — Elaborar"],
  },
  {
    nome: "Elaborar — Quinta",
    dias: ["qui"],
    itens: ["RPV-PRC — Elaborar"],
  },

  // ANALISAR — toda sexta
  {
    nome: "Analisar",
    dias: ["sex"],
    itens: [
      "Analisar — Secretaria",
      "Comunicação expediente físico não devolvido",
      "Comunicação pendência na seleção das partes",
      "Comunicação automática — Analisar falha",
      "Comunicação enviada sem prazo",
      "Devolvidos da contadoria externa",
      "Convênios — Consultar SISBAJUD",
    ],
  },
];

/********************
 * Utilitários de data
 ********************/
const DOW = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

function fmtISO(d) {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

function weekNumberISO(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}
const isWeekEven = (date) => weekNumberISO(date) % 2 === 0;

/********************
 * Estado + persistência
 ********************/
const state = {
  viewDate: new Date(),
  selectedDate: new Date(), // já começa no dia atual
  controlarMode: localStorage.getItem("controlarMode") || "auto", // 'auto'|'even'|'odd'
};

function loadDoneMap(dateISO) {
  return JSON.parse(localStorage.getItem("done:" + dateISO) || "{}");
}
function saveDoneMap(dateISO, map) {
  localStorage.setItem("done:" + dateISO, JSON.stringify(map));
}

/********************
 * Lógica de exibição do CONTROLAR
 ********************/
function shouldShowControlar(date) {
  if (state.controlarMode === "odd") return !isWeekEven(date); // manual: ímpares
  return isWeekEven(date); // auto/even: sextas PAR
}

/********************
 * Calcula tarefas do dia
 ********************/
function tarefasDoDia(date) {
  const dia = DOW[date.getDay()];
  const even = isWeekEven(date);
  const res = [];

  for (const r of ROTINAS) {
    if (!r.dias.includes(dia)) continue;
    if (r.controlarQuinzenal && !shouldShowControlar(date)) continue;

    if (r.grupoA && r.grupoB && dia === "qua") {
      res.push({ rotina: r.nome, itens: even ? r.grupoA : r.grupoB });
    } else {
      res.push({ rotina: r.nome, itens: r.itens });
    }
  }
  return res;
}

/********************
 * DOM refs
 ********************/
const monthTitle = document.getElementById("monthTitle");
const grid = document.getElementById("grid");
const dayTitle = document.getElementById("dayTitle");
const taskList = document.getElementById("taskList");

const modeSel = document.getElementById("controlarMode");
const baseBtn = document.getElementById("setBaseBtn");
const baseInfo = document.getElementById("baseInfo");

// Modal Pendências
const pendingBtn = document.getElementById("pendingBtn");
const pendingModal = document.getElementById("pendingModal");
const pendingBackdrop = document.getElementById("pendingBackdrop");
const closePending = document.getElementById("closePending");
const pendingList = document.getElementById("pendingList");
const rangeInfo = document.getElementById("rangeInfo");
const rangeButtons = document.querySelectorAll(".rangeBtn");

/********************
 * Controles de navegação
 ********************/
document.getElementById("todayBtn").onclick = () => {
  state.viewDate = new Date();
  state.selectedDate = new Date();
  renderCalendar();
  renderTasks(state.selectedDate);
};

document.getElementById("prevBtn").onclick = () => {
  const d = new Date(state.viewDate);
  d.setMonth(d.getMonth() - 1);
  state.viewDate = d;
  renderCalendar();
  // mantém o dia selecionado visível, se pertencer ao mês
  renderTasks(state.selectedDate);
};

document.getElementById("nextBtn").onclick = () => {
  const d = new Date(state.viewDate);
  d.setMonth(d.getMonth() + 1);
  state.viewDate = d;
  renderCalendar();
  renderTasks(state.selectedDate);
};

/********************
 * Seletor de modo (auto/even/odd)
 ********************/
modeSel.value = state.controlarMode;
updateBaseInfo();

modeSel.addEventListener("change", () => {
  state.controlarMode = modeSel.value;
  localStorage.setItem("controlarMode", state.controlarMode);
  renderCalendar();
  if (state.selectedDate) renderTasks(state.selectedDate);
});

/********************
 * Base/Info
 ********************/
if (baseBtn) {
  baseBtn.addEventListener("click", () => {
    alert(
      "No modo automático, o CONTROLAR aparece nas sextas-feiras PAR.\n" +
        "Se preferir ver nas ímpares, use o seletor e escolha “semanas ÍMPAR”."
    );
  });
}
function updateBaseInfo() {
  if (baseInfo) {
    baseInfo.textContent =
      state.controlarMode === "odd"
        ? "Exibindo CONTROLAR nas sextas ÍMPAR"
        : "Automático: exibindo CONTROLAR nas sextas PAR";
  }
}

/********************
 * Render do calendário
 ********************/
function renderCalendar() {
  const y = state.viewDate.getFullYear();
  const m = state.viewDate.getMonth();
  const first = new Date(y, m, 1);
  const firstDow = first.getDay(); // 0..6
  const prevDays = (firstDow + 7) % 7;
  const startDate = new Date(y, m, 1 - prevDays);

  monthTitle.textContent = new Date(y, m, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  grid.innerHTML = "";

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);

    const cell = document.createElement("div");
    cell.className = "cell";
    if (d.getMonth() !== m) cell.style.opacity = "0.45";
    if (fmtISO(d) === fmtISO(new Date())) cell.style.outline = "2px solid var(--accent-soft)";

    const num = document.createElement("div");
    num.textContent = d.getDate();
    cell.appendChild(num);

    const packs = tarefasDoDia(d);
    const total = packs.reduce((acc, p) => acc + (p.itens?.length || 0), 0);

    const hasControlar = packs.some((p) => (p.rotina || "").toLowerCase().includes("controlar"));
    if (hasControlar) cell.classList.add("controlar");

    if (total > 0) {
      const hint = document.createElement("div");
      hint.className = "hint";
      if (hasControlar) {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = "CTRL";
        hint.appendChild(chip);
      }
      const dots = Math.min(4, Math.ceil(total / 3));
      for (let j = 0; j < dots; j++) {
        const dot = document.createElement("div");
        dot.className = "dot";
        hint.appendChild(dot);
      }
      cell.appendChild(hint);
    }

    // seleção ao clicar
    cell.onclick = () => {
      state.selectedDate = d;
      document.querySelectorAll(".cell.selected").forEach((el) => el.classList.remove("selected"));
      cell.classList.add("selected");
      renderTasks(d);
    };

    // deixa a célula do dia selecionado marcada visualmente, se pertencer ao mês
    if (fmtISO(d) === fmtISO(state.selectedDate) && d.getMonth() === m) {
      cell.classList.add("selected");
    }

    grid.appendChild(cell);
  }
}

/********************
 * Render das tarefas do dia
 ********************/
function renderTasks(date) {
  const iso = fmtISO(date);
  dayTitle.textContent = `${date.toLocaleDateString("pt-BR", {
    weekday: "long",
  })} — ${date.toLocaleDateString("pt-BR")} (Sem. ${weekNumberISO(date)} ${
    isWeekEven(date) ? "PAR" : "ÍMPAR"
  })`;

  const packs = tarefasDoDia(date);
  taskList.innerHTML = "";
  if (packs.length === 0) {
    taskList.innerHTML = `<p class="muted">Sem rotinas configuradas para este dia.</p>`;
    return;
  }

  const doneMap = loadDoneMap(iso);

  packs.forEach((p, idx) => {
    const h4 = document.createElement("h4");
    h4.textContent = p.rotina;
    taskList.appendChild(h4);

    (p.itens || []).forEach((txt, j) => {
      const id = `${idx}-${j}`;
      const key = `${p.rotina}::${txt}`;

      const row = document.createElement("div");
      row.className = "task";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.id = id;
      cb.checked = !!doneMap[key];

      row.classList.toggle("done", cb.checked);

      cb.onchange = () => {
        doneMap[key] = cb.checked;
        saveDoneMap(iso, doneMap);
        row.classList.toggle("done", cb.checked);
      };

      const label = document.createElement("label");
      label.htmlFor = id;
      label.innerHTML = `<span class="t">${txt}</span><small>${p.rotina}</small>`;

      row.appendChild(cb);
      row.appendChild(label);
      taskList.appendChild(row);
    });
  });
}

/********************
 * ------ PENDÊNCIAS (sem check) ------
 ********************/
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function endOfYesterday() { const t = new Date(); t.setHours(0,0,0,0); t.setDate(t.getDate() - 1); return t; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function daysDiff(a, b) {
  const A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((B - A) / 86400000);
}
function getRange(mode) {
  const end = endOfYesterday();
  let start;
  if (mode === "7") start = addDays(end, -6);
  else if (mode === "30") start = addDays(end, -29);
  else start = startOfMonth(new Date());
  return [start, end];
}
function collectPending(rangeMode = "month") {
  const [start, end] = getRange(rangeMode);
  if (rangeInfo) {
    rangeInfo.textContent = `${start.toLocaleDateString("pt-BR")} — ${end.toLocaleDateString("pt-BR")}`;
  }
  const pend = [];
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    const packs = tarefasDoDia(d);
    if (!packs.length) continue;
    const iso = fmtISO(d);
    const doneMap = loadDoneMap(iso);
    const age = daysDiff(d, new Date());
    packs.forEach(p => {
      (p.itens || []).forEach(txt => {
        const key = `${p.rotina}::${txt}`;
        if (!doneMap[key]) {
          pend.push({
            iso, date: new Date(d),
            weekday: d.toLocaleDateString("pt-BR", { weekday: "long" }),
            rotina: p.rotina, titulo: txt, ageDays: age
          });
        }
      });
    });
  }
  pend.sort((a, b) => b.ageDays - a.ageDays || a.date - b.date);
  return pend;
}
function ageClass(days) { if (days >= 14) return "danger"; if (days >= 7) return "warn"; return "ok"; }
function renderPendingList(items) {
  if (!pendingList) return;
  pendingList.innerHTML = "";
  if (!items.length) {
    pendingList.innerHTML = `<p class="muted">Nenhuma pendência no período escolhido 🎉</p>`;
    return;
  }
  items.forEach(it => {
    const div = document.createElement("div");
    div.className = "pItem";

    const age = document.createElement("div");
    age.className = `pAge ${ageClass(it.ageDays)}`;
    age.textContent = `${it.ageDays}d`;
    div.appendChild(age);

    const body = document.createElement("div");
    const title = document.createElement("div");
    title.className = "pTitle";
    title.textContent = it.titulo;
    const meta = document.createElement("div");
    meta.className = "pMeta";
    meta.textContent = `${it.weekday} — ${it.iso} · ${it.rotina}`;
    body.appendChild(title);
    body.appendChild(meta);
    div.appendChild(body);

    const go = document.createElement("button");
    go.className = "pGo";
    go.textContent = "Ir para o dia";
    go.onclick = () => {
      state.viewDate = new Date(it.date);
      renderCalendar();
      // Seleciona a célula correspondente ao dia dentro do mês atual
      const cells = Array.from(document.querySelectorAll("#grid .cell"));
      const target = cells.find(c => {
        const n = c.querySelector(":scope > div");
        return n && n.textContent == String(it.date.getDate()) && c.style.opacity !== "0.45";
      });
      if (target) target.click();
      if (pendingModal) pendingModal.classList.add("hidden");
    };
    div.appendChild(go);

    pendingList.appendChild(div);
  });
}
function openPendingModal(rangeMode = "month") {
  const items = collectPending(rangeMode);
  renderPendingList(items);
  if (pendingModal) pendingModal.classList.remove("hidden");
}

/********************
 * Eventos do modal de Pendências
 ********************/
if (pendingBtn) pendingBtn.addEventListener("click", () => openPendingModal("month"));
if (pendingBackdrop) pendingBackdrop.addEventListener("click", () => pendingModal.classList.add("hidden"));
if (closePending) closePending.addEventListener("click", () => pendingModal.classList.add("hidden"));
if (rangeButtons && rangeButtons.length) {
  rangeButtons.forEach(btn => btn.addEventListener("click", () => openPendingModal(btn.dataset.range)));
}

/********************
 * Inicialização — já abre no dia atual com tarefas expandidas
 ********************/
renderCalendar();
renderTasks(state.selectedDate);
