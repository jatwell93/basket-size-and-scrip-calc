// Calculator logic, tabs, FAQ and theme toggle.
// Loaded before tracker.js, which reuses the formatting and table helpers.

// ── Animation helpers ────────────────────────────────────────────
console.log('[SCRIPT] app.js is loading');

var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Copy column headings onto cells so rows can stack with labels on phones
function labelCells(tbody) {
  var heads = tbody.closest("table").querySelectorAll("th");
  tbody.querySelectorAll("tr").forEach(function(row) {
    row.setAttribute("role", "row");
    Array.from(row.cells).forEach(function(cell, i) {
      cell.setAttribute("role", "cell");
      cell.dataset.label = heads[i].textContent.trim();
    });
  });
}

// Count up a numeric value displayed via a formatter function
function animateValue(el, target, formatter) {
  if (reduceMotion.matches) {
    el.textContent = formatter(target);
    return;
  }
  var start = performance.now();
  var duration = 650;
  function tick(now) {
    var p = Math.min((now - start) / duration, 1);
    var eased = 1 - Math.pow(1 - p, 4); // ease-out-quart
    el.textContent = formatter(target * eased);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = formatter(target);
  }
  requestAnimationFrame(tick);
}

// Show a results panel; animate it in if it was hidden. Returns true on first reveal.
function revealResults(id) {
  var el = document.getElementById(id);
  var wasHidden = el.style.display !== 'block';
  if (wasHidden) {
    el.style.display = 'block';
    el.classList.add('results-reveal');
  }
  return wasHidden;
}

// Add stagger entrance animation to all rows in a tbody
function staggerRows(tbody) {
  tbody.querySelectorAll('tr').forEach(function(row, i) {
    row.style.animationDelay = (i * 55) + 'ms';
    row.classList.add('row-animate');
  });
}

// Flash a value element with a teal glow to signal it changed
function flashValue(el) {
  el.classList.remove('value-flash');
  void el.offsetWidth; // force reflow so animation replays
  el.classList.add('value-flash');
}

// Shake an input horizontally to signal a validation error
function shakeInput(id) {
  var el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('input-shake');
  void el.offsetWidth;
  el.classList.add('input-shake');
  el.addEventListener('animationend', function() {
    el.classList.remove('input-shake');
  }, { once: true });
}

// ────────────────────────────────────────────────────────────────

// Tab switching
function switchTab(tab) {
  console.log('[DEBUG] switchTab called with:', tab);
  
  // Get all tabs and buttons
  const tabs = {
    basket: document.getElementById("basket-tab"),
    script: document.getElementById("script-tab"),
    faq: document.getElementById("faq-tab"),
  };
  
  console.log('[DEBUG] Found tabs:', {
    basket: !!tabs.basket,
    script: !!tabs.script,
    faq: !!tabs.faq
  });
  
  const buttons = document.querySelectorAll(".tab-button");
  console.log('[DEBUG] Found buttons:', buttons.length);

  // Hide all tabs and deactivate all buttons
  Object.keys(tabs).forEach((key) => {
    const tabEl = tabs[key];
    if (tabEl) {
      console.log('[DEBUG] Removing active from tab:', key, 'current classes:', tabEl.className);
      tabEl.classList.remove("active");
    }

    // Update ARIA on corresponding button
    const btn = Array.from(buttons).find(b => b.dataset.tab === key);
    if (btn) {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
      btn.tabIndex = -1;
    }
  });

  // Show selected tab and activate corresponding button
  if (tabs[tab]) {
    console.log('[DEBUG] Adding active to tab:', tab, 'current classes before:', tabs[tab].className);
    tabs[tab].classList.add("active");
    console.log('[DEBUG] Classes after:', tabs[tab].className);
    
    const activeBtn = Array.from(buttons).find(b => b.dataset.tab === tab);
    if (activeBtn) {
      activeBtn.classList.add("active");
      activeBtn.setAttribute("aria-selected", "true");
      activeBtn.tabIndex = 0;
    }
  } else {
    console.error('[DEBUG] Tab not found:', tab);
  }
}

// FAQ accordion functionality — JS height animation for accurate easing
function toggleFaq(index) {
  const faqItems = document.querySelectorAll(".faq-item");
  const question = faqItems[index].querySelector(".faq-question");
  const answer = faqItems[index].querySelector(".faq-answer");
  const isActive = question.classList.contains("active");

  if (isActive) {
    // Collapse: animate max-height to 0
    answer.style.maxHeight = answer.scrollHeight + "px";
    answer.offsetHeight; // force reflow
    answer.style.maxHeight = "0px";
    question.classList.remove("active");
    answer.classList.remove("active");
    question.setAttribute("aria-expanded", "false");
    
    const onCollapsed = function() {
      answer.style.maxHeight = ""; // clear inline style
      answer.removeEventListener("transitionend", onCollapsed);
    };
    answer.addEventListener("transitionend", onCollapsed);
  } else {
    // Expand: measure target height then animate from 0
    question.classList.add("active");
    answer.classList.add("active");
    question.setAttribute("aria-expanded", "true");
    const targetH = answer.scrollHeight + "px";
    answer.style.maxHeight = "0px";
    answer.offsetHeight; // force reflow
    answer.style.maxHeight = targetH;
    
    const onExpanded = function() {
      answer.style.maxHeight = "none"; // allow natural resize after animation
      answer.removeEventListener("transitionend", onExpanded);
    };
    answer.addEventListener("transitionend", onExpanded);
  }
}

// Format currency
function formatCurrency(value) {
  return value.toLocaleString("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
  });
}

// Format percentage
function formatPercent(value) {
  return value.toFixed(2) + "%";
}

// Format number
function formatNumber(value) {
  return Math.round(value).toLocaleString();
}

// Validate input
function validateInput(value, min = 0) {
  const num = parseFloat(value);
  return !isNaN(num) && num >= min;
}

// Show or clear the message under a field
function setFieldError(id, message) {
  const input = document.getElementById(id);
  document.getElementById("error-" + id).textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (message) shakeInput(id);
}

// Check [id, minimum, message] rules in order, stopping at the first failure.
// Returns the id of the failing field, or null when every field is valid.
function firstInvalid(rules) {
  rules.forEach(([id]) => setFieldError(id, ""));
  const failed = rules.find(([id, min]) => !validateInput(document.getElementById(id).value, min));
  if (!failed) return null;
  setFieldError(failed[0], failed[2]);
  return failed[0];
}

const basketRules = [
  ["numTransactions", 1, "Please enter a valid number of transactions"],
  ["currentAvgBasket", 0.01, "Please enter a valid basket value"],
  ["currentGpPercentage", 0, "Please enter a valid GP percentage"],
];
const basketTargetRules = [
  ["targetAvgBasket", 0, "Please enter a valid target basket value"],
  ["targetGpPercentage", 0, "Please enter a valid target GP percentage"],
];
const scriptRules = [
  ["weeklyScriptTrans", 1, "Please enter valid transactions"],
  ["scriptPlusOther", 0, "Please enter valid transactions"],
  ["avgOtcValue", 0.01, "Please enter valid OTC value"],
  ["scriptGpPercent", 0, "Please enter valid GP percentage"],
];
const scriptTargetRules = [["targetScriptPercent", 0, "Please enter a valid target percentage"]];

// Read a short result summary to screen readers
function announce(message) {
  const region = document.getElementById("results-status");
  region.textContent = "";
  setTimeout(() => (region.textContent = message), 100);
}

// One sentence per table row, built from the column headings
function describeRow(row) {
  return Array.from(row.cells, (cell) => cell.dataset.label + " " + cell.textContent.trim()).join(", ") + ".";
}

// BASKET SIZE CALCULATOR
// `event` is set for button clicks only, so typing does not trigger announcements
function calculateBasketGrowth(event) {
  if (firstInvalid(basketRules)) return;

  const numTransactions = parseFloat(document.getElementById("numTransactions").value);
  const currentAvgBasket = parseFloat(document.getElementById("currentAvgBasket").value);
  const currentGpPercent = parseFloat(document.getElementById("currentGpPercentage").value) / 100;

  const currentWeeklySales = numTransactions * currentAvgBasket;
  const currentWeeklyProfit = currentWeeklySales * currentGpPercent;

  const salesEl = document.getElementById("currentWeeklySales");
  const profitEl = document.getElementById("currentWeeklyProfit");

  const increments = [1, 1.5, 2, 2.5, 3];
  const tbody = document.getElementById("basketIncrementTable");
  tbody.innerHTML = "";

  increments.forEach((increment) => {
    const weeklyIncrease = numTransactions * increment;
    const monthlyIncrease = weeklyIncrease * 4;
    const yearlyIncrease = weeklyIncrease * 52;

    const row = tbody.insertRow();
    row.innerHTML = `
                            <td class="font-medium">+${formatCurrency(increment)}</td>
                            <td class="number">${formatCurrency(weeklyIncrease)}</td>
                            <td class="number">${formatCurrency(monthlyIncrease)}</td>
                            <td class="number">${formatCurrency(yearlyIncrease)}</td>
                        `;
  });

  labelCells(tbody);

  // Callout the highest-increment row (best opportunity)
  var topRow = tbody.lastElementChild;
  if (topRow) topRow.classList.add('basket-top-row');

  const firstReveal = revealResults("basketResults");
  if (firstReveal) {
    staggerRows(tbody);
    animateValue(salesEl, currentWeeklySales, formatCurrency);
    animateValue(profitEl, currentWeeklyProfit, formatCurrency);
  } else {
    salesEl.textContent = formatCurrency(currentWeeklySales);
    profitEl.textContent = formatCurrency(currentWeeklyProfit);
    flashValue(salesEl);
    flashValue(profitEl);
  }

  if (event) {
    announce(`Current Weekly Performance. Weekly Sales: ${formatCurrency(currentWeeklySales)}. Weekly Profit: ${formatCurrency(currentWeeklyProfit)}.`);
  }
}

function calculateCustomBasket(event) {
  const failed = firstInvalid(basketRules) || firstInvalid(basketTargetRules);
  if (failed) {
    if (event) document.getElementById(failed).focus();
    return;
  }

  const numTransactions = parseFloat(
    document.getElementById("numTransactions").value,
  );
  const currentAvgBasket = parseFloat(
    document.getElementById("currentAvgBasket").value,
  );
  const currentGpPercent =
    parseFloat(document.getElementById("currentGpPercentage").value) / 100;
  const targetAvgBasket = parseFloat(
    document.getElementById("targetAvgBasket").value,
  );
  const targetGpPercent =
    parseFloat(document.getElementById("targetGpPercentage").value) / 100;

  const currentWeeklySales = numTransactions * currentAvgBasket;
  const currentWeeklyProfit = currentWeeklySales * currentGpPercent;
  const targetWeeklySales = numTransactions * targetAvgBasket;
  const targetWeeklyProfit = targetWeeklySales * targetGpPercent;

  const weeklyIncrementalSales = targetWeeklySales - currentWeeklySales;
  const weeklyIncrementalProfit = targetWeeklyProfit - currentWeeklyProfit;

  const tbody = document.getElementById("customBasketTable");
  tbody.innerHTML = "";

  const periods = [
    { name: "Weekly", multiplier: 1 },
    { name: "Monthly (4 weeks)", multiplier: 4 },
    { name: "Yearly (52 weeks)", multiplier: 52 },
  ];

  periods.forEach((period) => {
    const row = tbody.insertRow();
    row.innerHTML = `
                            <td class="font-medium">${period.name}</td>
                            <td class="number">${formatCurrency(weeklyIncrementalSales * period.multiplier)}</td>
                            <td class="number">${formatCurrency(weeklyIncrementalProfit * period.multiplier)}</td>
                        `;
  });

  labelCells(tbody);
  if (revealResults("customBasketResults") || event) staggerRows(tbody);

  // Callout the yearly row (highest impact period)
  var yearlyRow = tbody.lastElementChild;
  if (yearlyRow) yearlyRow.classList.add('yearly-row');

  updatePlan("basket", {
    driverTarget: targetAvgBasket,
    salesTarget: targetWeeklySales,
    yearlyProfit: weeklyIncrementalProfit * 52,
  });
  if (event) announce(describeRow(yearlyRow));
}

// SCRIPT SOLUTIONS CALCULATOR
function calculateScriptGrowth(event) {
  if (firstInvalid(scriptRules)) return;

  const weeklyScriptTrans = parseFloat(document.getElementById("weeklyScriptTrans").value);
  const scriptPlusOther = parseFloat(document.getElementById("scriptPlusOther").value);
  const avgOtcValue = parseFloat(document.getElementById("avgOtcValue").value);
  const scriptGpPercent = parseFloat(document.getElementById("scriptGpPercent").value) / 100;

  // Script Solution %: share of script transactions that also had a retail product
  const currentScriptSolutionPercent = (scriptPlusOther / weeklyScriptTrans) * 100;

  // Display current state
  const currentStateTable = document.getElementById("currentStateTable");
  currentStateTable.innerHTML = `
                        <tr>
                            <td class="number">${formatNumber(weeklyScriptTrans)}</td>
                            <td class="number">${formatNumber(scriptPlusOther)}</td>
                            <td class="number">${formatPercent(currentScriptSolutionPercent)}</td>
                            <td class="number">${formatPercent(scriptGpPercent * 100)}</td>
                        </tr>
                    `;

  labelCells(currentStateTable);

  // Calculate scenarios
  const summaryTable = document.getElementById("scriptScenarioTable");
  if (summaryTable) summaryTable.innerHTML = "";

  const scenarios = [
    { increase: 2, id: "2" },
    { increase: 4, id: "4" },
    { increase: 6, id: "6" }
  ];

  scenarios.forEach((scenario) => {
    const results = calculateScenarioData(
      weeklyScriptTrans,
      scriptPlusOther,
      currentScriptSolutionPercent,
      scenario.increase,
      avgOtcValue,
      scriptGpPercent
    );

    // Update the mini-table in the scenario card
    const miniTable = document.getElementById(`scenario${scenario.id}Weekly`);
    if (miniTable) {
        miniTable.innerHTML = `
            <div class="space-y-1 text-sm">
                <div class="flex justify-between"><span class="text-gray-500">Script + Other:</span> <span class="font-semibold">${formatNumber(results.weekly.proposedTrans)}</span></div>
                <div class="flex justify-between"><span class="text-gray-500">Extra weekly sales:</span> <span class="font-semibold">${formatCurrency(results.weekly.incrementalSales)}</span></div>
            </div>
        `;
    }

    // Update the impact span
    const impactSpan = document.getElementById(`yearlyProfit${scenario.id}`);
    if (impactSpan) {
        impactSpan.textContent = formatCurrency(results.yearly.incrementalProfit);
        flashValue(impactSpan);
    }

    // Add to summary table if it exists
    if (summaryTable) {
        const row = summaryTable.insertRow();
        row.innerHTML = `
            <td class="font-medium">+${scenario.increase}%</td>
            <td class="number">${formatPercent(results.proposedPercent)}</td>
            <td class="number">${formatCurrency(results.weekly.incrementalSales)}</td>
            <td class="number">${formatCurrency(results.monthly.incrementalProfit)}</td>
            <td class="number font-bold text-teal-700">${formatCurrency(results.yearly.incrementalProfit)}</td>
        `;
    }
  });

  // Update note
  document.getElementById("avgValueNote").textContent = avgOtcValue.toFixed(2);

  const firstScriptReveal = revealResults("scriptResults");
  if (firstScriptReveal) {
    document.getElementById("scriptResults").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    if (summaryTable) staggerRows(summaryTable);
  }

  if (event) {
    announce(scenarios.map(({ increase, id }) =>
      `Plus ${increase}% Script Solutions, Yearly Profit uplift ${document.getElementById(`yearlyProfit${id}`).textContent}.`).join(" "));
  }
}

// `increasePercent` is percentage points added to the current Script Solution %.
// A month is 4 weeks and a year is 52.
function calculateScenarioData(
  weeklyScriptTrans,
  currentScriptPlusOther,
  currentPercent,
  increasePercent,
  avgOtcValue,
  gpPercent
) {
  const proposedPercent = currentPercent + increasePercent;

  function getPeriodData(multiplier) {
    const periodScriptTrans = weeklyScriptTrans * multiplier;
    const proposedTrans = Math.round(periodScriptTrans * (proposedPercent / 100));
    const currentTrans = currentScriptPlusOther * multiplier;
    const additionalTrans = proposedTrans - currentTrans;
    const incrementalSales = additionalTrans * avgOtcValue;
    const incrementalProfit = incrementalSales * gpPercent;
    return { proposedTrans, incrementalSales, incrementalProfit };
  }

  return {
    proposedPercent,
    weekly: getPeriodData(1),
    monthly: getPeriodData(4),
    yearly: getPeriodData(52)
  };
}

function calculateCustomScript(event) {
  const failed = firstInvalid(scriptRules) || firstInvalid(scriptTargetRules);
  if (failed) {
    if (event) document.getElementById(failed).focus();
    return;
  }

  const weeklyScriptTrans = parseFloat(document.getElementById("weeklyScriptTrans").value);
  const scriptPlusOther = parseFloat(document.getElementById("scriptPlusOther").value);
  const avgOtcValue = parseFloat(document.getElementById("avgOtcValue").value);
  const scriptGpPercent = parseFloat(document.getElementById("scriptGpPercent").value) / 100;
  const targetPercent = parseFloat(document.getElementById("targetScriptPercent").value);

  const currentPercent = (scriptPlusOther / weeklyScriptTrans) * 100;
  const absoluteTargetIncrease = targetPercent - currentPercent;
  
  const finalResults = calculateScenarioData(
    weeklyScriptTrans,
    scriptPlusOther,
    currentPercent,
    absoluteTargetIncrease,
    avgOtcValue,
    scriptGpPercent
  );

  const tbody = document.getElementById("customScriptTable");
  tbody.innerHTML = "";

  const periods = [
    { name: "Weekly", data: finalResults.weekly },
    { name: "Monthly (4 weeks)", data: finalResults.monthly },
    { name: "Yearly (52 weeks)", data: finalResults.yearly },
  ];

  periods.forEach((p) => {
    const row = tbody.insertRow();
    row.innerHTML = `
        <td class="font-medium">${p.name}</td>
        <td class="number">${formatCurrency(p.data.incrementalSales)}</td>
        <td class="number font-bold text-teal-700">${formatCurrency(p.data.incrementalProfit)}</td>
    `;
  });

  labelCells(tbody);
  if (revealResults("customScriptResults") || event) staggerRows(tbody);

  updatePlan("script", {
    driverTarget: finalResults.weekly.proposedTrans,
    salesTarget: finalResults.weekly.proposedTrans * avgOtcValue,
    yearlyProfit: finalResults.yearly.incrementalProfit,
  });
  if (event) announce(describeRow(tbody.lastElementChild));
}

// Auto-calculate on input change for basket calculator
["numTransactions", "currentAvgBasket", "currentGpPercentage"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => {
    if (document.getElementById("basketResults").style.display === "block") {
      calculateBasketGrowth();
    }
  });
});

// Auto-calculate on input change for script calculator
[
  "weeklyScriptTrans",
  "scriptPlusOther",
  "avgOtcValue",
  "scriptGpPercent",
].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => {
    if (document.getElementById("scriptResults").style.display === "block") {
      calculateScriptGrowth();
    }
  });
});

// Keep the custom target, chart and tracker in step with the figures above them
[
  [["numTransactions", "currentAvgBasket", "currentGpPercentage", "targetAvgBasket", "targetGpPercentage"],
    "customBasketResults", calculateCustomBasket],
  [["weeklyScriptTrans", "scriptPlusOther", "avgOtcValue", "scriptGpPercent", "targetScriptPercent"],
    "customScriptResults", calculateCustomScript],
].forEach(([ids, resultsId, recalculate]) => {
  ids.forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      if (document.getElementById(resultsId).style.display === "block") recalculate();
    });
  });
});

// Attach event listeners
if (typeof window !== "undefined") {
  console.log('[DEBUG] Window available, setting up event listeners');
  
  // Also reachable from the browser console
  window.switchTab = switchTab;
  window.toggleFaq = toggleFaq;
  window.calculateBasketGrowth = calculateBasketGrowth;
  window.calculateCustomBasket = calculateCustomBasket;
  window.calculateScriptGrowth = calculateScriptGrowth;
  window.calculateCustomScript = calculateCustomScript;

  // Tab buttons (use data-tab attribute)
  const tabButtons = document.querySelectorAll('.tab-button[data-tab]');
  console.log('[DEBUG] Found tab buttons:', tabButtons.length);
  tabButtons.forEach((btn) => {
    console.log('[DEBUG] Attaching click listener to button:', btn.dataset.tab, btn.id);
    btn.addEventListener('click', () => {
      console.log('[DEBUG] Button clicked:', btn.dataset.tab);
      switchTab(btn.dataset.tab);
    });
    btn.tabIndex = btn.classList.contains('active') ? 0 : -1;
    // Arrow, Home and End keys move between tabs
    btn.addEventListener('keydown', (e) => {
      const list = Array.from(tabButtons);
      const at = list.indexOf(btn);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = list[(to + list.length) % list.length];
      switchTab(next.dataset.tab);
      next.focus();
    });
  });

  // Calculator buttons
  const basketBtn = document.getElementById('btnCalculateBasket');
  console.log('[DEBUG] btnCalculateBasket:', !!basketBtn);
  basketBtn?.addEventListener('click', calculateBasketGrowth);
  
  const customBasketBtn = document.getElementById('btnCalculateCustomBasket');
  console.log('[DEBUG] btnCalculateCustomBasket:', !!customBasketBtn);
  customBasketBtn?.addEventListener('click', calculateCustomBasket);
  
  const scriptBtn = document.getElementById('btnCalculateScript');
  console.log('[DEBUG] btnCalculateScript:', !!scriptBtn);
  scriptBtn?.addEventListener('click', calculateScriptGrowth);
  
  const customScriptBtn = document.getElementById('btnCalculateCustomScript');
  console.log('[DEBUG] btnCalculateCustomScript:', !!customScriptBtn);
  customScriptBtn?.addEventListener('click', calculateCustomScript);

  // FAQ accordion: attach by index order
  const faqQuestions = document.querySelectorAll('.faq-question');
  console.log('[DEBUG] Found FAQ questions:', faqQuestions.length);
  faqQuestions.forEach((q, i) => {
    console.log('[DEBUG] Attaching FAQ listener to question', i);
    q.addEventListener('click', () => toggleFaq(i));
  });

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  console.log('[DEBUG] theme-toggle:', !!themeToggle);
  const savedTheme = localStorage.getItem('pharmiq-theme') || 'light';
  // .dark is the brand kit's dark-mode hook
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  };
  applyTheme(savedTheme);

  themeToggle?.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem('pharmiq-theme', newTheme);
  });
  
  console.log('[DEBUG] Event listener setup complete');
}
