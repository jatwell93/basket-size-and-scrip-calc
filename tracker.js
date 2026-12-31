// Year-ahead chart, 4-week tracker and browser-only saving.
// Loaded after app.js and uses its formatting and table helpers.

const STORE_KEY = "pharmiq-forecaster-v1";
const WEEKS = [1, 2, 3, 4];
const MILESTONES = [4, 13, 26, 52];

const SAVED_INPUTS = [
  "numTransactions", "currentAvgBasket", "currentGpPercentage",
  "targetAvgBasket", "targetGpPercentage",
  "weeklyScriptTrans", "scriptPlusOther", "avgOtcValue", "scriptGpPercent",
  "targetScriptPercent",
];

const PLANS = {
  basket: {
    name: "Basket size",
    tables: [
      { key: "driver", target: "driverTarget", title: "Average basket ($)", money: true },
      { key: "sales", target: "salesTarget", title: "Weekly sales ($)", money: true },
    ],
  },
  script: {
    name: "Script solutions",
    tables: [
      { key: "driver", target: "driverTarget", title: "Script + Other transactions", money: false },
      { key: "sales", target: "salesTarget", title: "OTC sales with scripts ($)", money: true },
    ],
  },
};

// ── Saving ───────────────────────────────────────────────────────
function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

const state = loadState();
state.inputs = state.inputs || {};
Object.keys(PLANS).forEach((tab) => {
  const saved = state[tab] || {};
  saved.month = saved.month || "";
  saved.actuals = saved.actuals || {};
  PLANS[tab].tables.forEach(({ key }) => (saved.actuals[key] = saved.actuals[key] || ["", "", "", ""]));
  state[tab] = saved;
});

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {} // storage blocked or full: the tool still works, it just forgets
}

SAVED_INPUTS.forEach((id) => {
  const input = document.getElementById(id);
  if (id in state.inputs) input.value = state.inputs[id];
  input.addEventListener("input", () => {
    state.inputs[id] = input.value;
    saveState();
  });
});

// ── Formatting ───────────────────────────────────────────────────
function signed(value, format) {
  const rounded = Math.round(value * 100) / 100;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return sign + format(Math.abs(rounded));
}

// ── Tracker ──────────────────────────────────────────────────────
function trackerTable({ key, title, money }) {
  const varHead = money ? "Var$" : "Var";
  const rows = WEEKS.map((week, i) => `
    <tr>
      <td class="font-medium">Week ${week}</td>
      <td class="target"></td>
      <td><input type="number" class="input actual-input" min="0" step="any" inputmode="decimal" data-key="${key}" data-week="${i}" aria-label="${title}, week ${week} actual" /></td>
      <td class="var-pct"></td>
      <td class="var-abs"></td>
    </tr>`).join("");

  return `
    <h4>${title}</h4>
    <table class="results-table tracker-table" data-key="${key}" aria-label="${title}">
      <thead><tr><th>Week</th><th>Target</th><th>Actual</th><th>Var%</th><th>${varHead}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function buildPlan(tab) {
  const plan = PLANS[tab];
  const root = document.getElementById(tab + "Plan");

  root.innerHTML = `
    <div class="card">
      <h3>Your year ahead</h3>
      <p class="chart-summary"></p>
      <div class="chart"></div>
      <ul class="milestones"></ul>
    </div>
    <div class="card tracker">
      <p class="print-only">PharmIQ Basket and Script Forecaster: ${plan.name}</p>
      <h3>4-week tracker</h3>
      <label class="month-field">Month <input type="text" class="input month-input" placeholder="e.g. February 2027" maxlength="40" /></label>
      ${plan.tables.map(trackerTable).join("")}
      <div class="tracker-actions">
        <button type="button" class="btn btn--secondary print-tracker">Print tracker</button>
        <button type="button" class="btn btn--ghost clear-actuals">Clear actuals</button>
      </div>
      <p class="note tracker-note">Your figures are saved in this browser only.</p>
    </div>`;

  root.querySelectorAll("tbody").forEach(labelCells);

  const month = root.querySelector(".month-input");
  month.value = state[tab].month;
  month.addEventListener("input", () => {
    state[tab].month = month.value;
    saveState();
  });

  root.querySelectorAll(".actual-input").forEach((input) => {
    input.value = state[tab].actuals[input.dataset.key][input.dataset.week];
    input.addEventListener("input", () => {
      state[tab].actuals[input.dataset.key][input.dataset.week] = input.value;
      saveState();
      updateVariance(plan, input.closest("tr"));
    });
  });

  root.querySelector(".print-tracker").addEventListener("click", () => printTracker(root));
  root.querySelector(".clear-actuals").addEventListener("click", () => {
    if (!window.confirm(`Clear the month and all ${plan.name.toLowerCase()} actuals?`)) return;
    state[tab].month = month.value = "";
    root.querySelectorAll(".actual-input").forEach((input) => {
      input.value = "";
      state[tab].actuals[input.dataset.key][input.dataset.week] = "";
      updateVariance(plan, input.closest("tr"));
    });
    saveState();
  });

  new ResizeObserver(() => drawChart(root)).observe(root.querySelector(".chart"));
}

function updateVariance(plan, row) {
  const table = plan.tables.find((t) => t.key === row.closest("table").dataset.key);
  const target = Number(row.querySelector(".target").dataset.value);
  const raw = row.querySelector(".actual-input").value;
  const pct = row.querySelector(".var-pct");
  const abs = row.querySelector(".var-abs");

  [pct, abs].forEach((cell) => cell.classList.remove("is-up", "is-down"));
  if (raw === "") {
    pct.textContent = abs.textContent = "";
    return;
  }

  const diff = Math.round((Number(raw) - target) * 100) / 100;
  abs.textContent = signed(diff, table.money ? formatCurrency : formatNumber);
  pct.textContent = target ? signed((diff / target) * 100, formatPercent) : "";
  if (diff !== 0) [pct, abs].forEach((cell) => cell.classList.add(diff > 0 ? "is-up" : "is-down"));
}

// ── Chart ────────────────────────────────────────────────────────
// Cumulative extra gross profit is the weekly gain times the week number
const profitAt = (yearly, week) => (yearly * week) / 52;

// A round step that gives about four gridlines
function niceStep(range) {
  const rough = range / 4;
  const unit = Math.pow(10, Math.floor(Math.log10(rough)));
  return unit * [1, 2, 2.5, 5, 10].find((m) => m * unit >= rough);
}

function shortCurrency(value) {
  return value.toLocaleString("en-AU", {
    style: "currency",
    currency: "AUD",
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

function drawChart(root) {
  const box = root.querySelector(".chart");
  const width = box.clientWidth;
  if (!width || box.dataset.yearly === undefined) return; // hidden tab or no data yet

  const yearly = Number(box.dataset.yearly);
  const height = 260;
  const pad = { top: 16, right: 16, bottom: 40, left: 64 };
  const lo = Math.min(0, yearly);
  const hi = Math.max(0, yearly);
  const step = niceStep(hi - lo || 100);
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step || step;
  const x = (week) => pad.left + (week / 52) * (width - pad.left - pad.right);
  const y = (value) => pad.top + ((max - value) / (max - min)) * (height - pad.top - pad.bottom);

  let grid = "";
  for (let v = min; v <= max + step / 2; v += step) {
    grid += `<line class="${Math.abs(v) < step / 2 ? "axis" : "grid"}" x1="${pad.left}" x2="${width - pad.right}" y1="${y(v)}" y2="${y(v)}" />
      <text x="${pad.left - 8}" y="${y(v) + 4}" text-anchor="end">${shortCurrency(v)}</text>`;
  }

  const ticks = [0, 13, 26, 39, 52]
    .map((w) => `<text x="${x(w)}" y="${height - 22}" text-anchor="${w === 52 ? "end" : "middle"}">${w}</text>`)
    .join("");
  const dots = MILESTONES
    .map((w) => `<circle class="dot" cx="${x(w)}" cy="${y(profitAt(yearly, w))}" r="4" />`)
    .join("");

  // A redraw (resize or new figures) must not drop keyboard focus from the chart
  const hadFocus = box.contains(document.activeElement);

  // A slider, so screen readers pass the arrow keys through and read each week
  box.innerHTML = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="slider" tabindex="0"
      aria-label="Cumulative extra gross profit by week, reaching ${formatCurrency(yearly)} after 52 weeks"
      aria-valuemin="1" aria-valuemax="52" aria-valuenow="52" aria-valuetext="Week 52: ${formatCurrency(yearly)}">
      ${grid}${ticks}
      <text x="${(pad.left + width - pad.right) / 2}" y="${height - 4}" text-anchor="middle">Week</text>
      <line class="series" x1="${x(0)}" y1="${y(0)}" x2="${x(52)}" y2="${y(yearly)}" />
      ${dots}
      <g class="hover" visibility="hidden">
        <line class="crosshair" y1="${pad.top}" y2="${height - pad.bottom}" />
        <circle class="dot" r="5" />
      </g>
    </svg>
    <div class="chart-tip" aria-hidden="true" hidden></div>`;

  const svg = box.querySelector("svg");
  const hover = svg.querySelector(".hover");
  const tip = box.querySelector(".chart-tip");
  let week = 52; // matches the slider's initial aria-valuenow

  function show(next) {
    week = Math.min(52, Math.max(1, next));
    const value = profitAt(yearly, week);
    hover.setAttribute("visibility", "visible");
    hover.querySelector("line").setAttribute("x1", x(week));
    hover.querySelector("line").setAttribute("x2", x(week));
    hover.querySelector("circle").setAttribute("cx", x(week));
    hover.querySelector("circle").setAttribute("cy", y(value));
    tip.hidden = false;
    tip.textContent = `Week ${week}: ${formatCurrency(value)}`;
    svg.setAttribute("aria-valuenow", week);
    svg.setAttribute("aria-valuetext", tip.textContent);
    const left = Math.min(Math.max(x(week) - tip.offsetWidth / 2, 0), width - tip.offsetWidth);
    tip.style.left = left + "px";
  }
  function hide() {
    hover.setAttribute("visibility", "hidden");
    tip.hidden = true;
  }

  function showAt(e) {
    const at = e.clientX - svg.getBoundingClientRect().left;
    show(Math.round(((at - pad.left) / (width - pad.left - pad.right)) * 52));
  }
  svg.addEventListener("pointermove", showAt);
  svg.addEventListener("pointerdown", showAt);
  // Lifting a finger also "leaves", so keep a tapped value until focus moves on
  svg.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") hide();
  });
  svg.addEventListener("blur", hide);
  svg.addEventListener("keydown", (e) => {
    const next = { ArrowRight: week + 1, ArrowUp: week + 1, ArrowLeft: week - 1, ArrowDown: week - 1, Home: 1, End: 52 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show(next);
  });
  if (hadFocus) svg.focus({ preventScroll: true });
}

// ── Update from the calculators ──────────────────────────────────
// `data` is { driverTarget, salesTarget, yearlyProfit }
function updatePlan(tab, data) {
  const plan = PLANS[tab];
  const root = document.getElementById(tab + "Plan");
  if (!root.firstElementChild) buildPlan(tab);
  revealResults(tab + "Plan");

  plan.tables.forEach((table) => {
    const target = data[table.target];
    root.querySelectorAll(`table[data-key="${table.key}"] tbody tr`).forEach((row) => {
      const cell = row.querySelector(".target");
      cell.dataset.value = Math.round(target * 100) / 100;
      cell.textContent = (table.money ? formatCurrency : formatNumber)(target);
      updateVariance(plan, row);
    });
  });

  root.querySelector(".chart-summary").textContent =
    `${data.yearlyProfit < 0 ? "Gross profit change" : "Extra gross profit"} at your custom target, added up week by week: ${formatCurrency(data.yearlyProfit)} after 52 weeks.`;
  root.querySelector(".milestones").innerHTML = MILESTONES
    .map((w) => `<li>Week ${w}<span>${formatCurrency(profitAt(data.yearlyProfit, w))}</span></li>`)
    .join("");
  root.querySelector(".chart").dataset.yearly = data.yearlyProfit;
  drawChart(root);
}

// ── Printing ─────────────────────────────────────────────────────
// Print a copy of one tracker on its own; cloned inputs keep their values
function printTracker(root) {
  let sheet = document.getElementById("print-sheet");
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.id = "print-sheet";
    document.body.appendChild(sheet);
  }
  const copy = root.querySelector(".tracker").cloneNode(true);
  copy.querySelectorAll("input").forEach((input) => input.removeAttribute("placeholder"));
  sheet.replaceChildren(copy);
  document.body.classList.add("printing-tracker");
  window.print();
}

window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing-tracker");
  document.getElementById("print-sheet")?.replaceChildren();
});
