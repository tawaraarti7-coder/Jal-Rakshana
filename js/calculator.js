/**
 * Jal Rakshana - Household Water Usage Calculator Engine
 * Water Conservation & Management System
 */

(function () {
  'use strict';

  // Calculator state
  const calcState = {
    members: 4,
    showerType: 'bucket', // 'bucket' (18L) or 'standard_shower' (15L/min) or 'lowflow_shower' (7L/min)
    showerTime: 6, // minutes
    flushType: 'single', // 'single' (10L) or 'dual' (4.5L)
    flushesPerPerson: 5,
    kitchenMethod: 'running', // 'running' (40L/day/person) or 'basin' (18L/day/person) or 'dishwasher' (12L/day/person)
    laundryLoads: 4, // loads/week
    washingMachineType: 'top_load', // 'top_load' (120L) or 'front_load' (55L)
    gardenMinutes: 10, // min/day hose (15L/min)
    hasGarden: true,
    carWashMethod: 'bucket', // 'none' (0), 'bucket' (25L/week), 'hose' (150L/week)
    carWashFreq: 2, // times per week
    leaksCount: 1, // 0 to 5 dripping taps (approx 30L/day each)
  };

  let breakdownChart = null;

  // DOM Elements cache
  let elements = {};

  function initElements() {
    elements = {
      members: document.getElementById('calc-members'),
      membersVal: document.getElementById('calc-members-val'),
      showerType: document.getElementById('calc-shower-type'),
      showerTime: document.getElementById('calc-shower-time'),
      showerTimeVal: document.getElementById('calc-shower-time-val'),
      showerTimeField: document.getElementById('calc-shower-time-field'),
      flushType: document.getElementById('calc-flush-type'),
      kitchenMethod: document.getElementById('calc-kitchen-method'),
      laundryLoads: document.getElementById('calc-laundry-loads'),
      laundryLoadsVal: document.getElementById('calc-laundry-loads-val'),
      wmType: document.getElementById('calc-wm-type'),
      gardenMins: document.getElementById('calc-garden-mins'),
      gardenMinsVal: document.getElementById('calc-garden-mins-val'),
      carMethod: document.getElementById('calc-car-method'),
      carFreq: document.getElementById('calc-car-freq'),
      leaks: document.getElementById('calc-leaks'),
      leaksVal: document.getElementById('calc-leaks-val'),

      // Output Elements
      dailyTotal: document.getElementById('calc-res-daily'),
      monthlyTotal: document.getElementById('calc-res-monthly'),
      perCapita: document.getElementById('calc-res-percapita'),
      statusBadge: document.getElementById('calc-res-status'),
      benchmarkFill: document.getElementById('calc-benchmark-fill'),
      benchmarkText: document.getElementById('calc-benchmark-text'),
      savingsBox: document.getElementById('calc-savings-recommendations'),
      saveBtn: document.getElementById('btn-save-calc-to-dash'),
      chartCanvas: document.getElementById('calc-breakdown-chart'),
    };
  }

  function attachEvents() {
    if (!elements.members) return;

    elements.members.addEventListener('input', (e) => {
      calcState.members = parseInt(e.target.value, 10);
      elements.membersVal.textContent = calcState.members + ' Persons';
      recalculate();
    });

    elements.showerType.addEventListener('change', (e) => {
      calcState.showerType = e.target.value;
      if (calcState.showerType === 'bucket') {
        if (elements.showerTimeField) elements.showerTimeField.style.opacity = '0.4';
        elements.showerTime.disabled = true;
      } else {
        if (elements.showerTimeField) elements.showerTimeField.style.opacity = '1';
        elements.showerTime.disabled = false;
      }
      recalculate();
    });

    elements.showerTime.addEventListener('input', (e) => {
      calcState.showerTime = parseInt(e.target.value, 10);
      elements.showerTimeVal.textContent = calcState.showerTime + ' Mins';
      recalculate();
    });

    elements.flushType.addEventListener('change', (e) => {
      calcState.flushType = e.target.value;
      recalculate();
    });

    elements.kitchenMethod.addEventListener('change', (e) => {
      calcState.kitchenMethod = e.target.value;
      recalculate();
    });

    elements.laundryLoads.addEventListener('input', (e) => {
      calcState.laundryLoads = parseInt(e.target.value, 10);
      elements.laundryLoadsVal.textContent = calcState.laundryLoads + ' Loads/wk';
      recalculate();
    });

    elements.wmType.addEventListener('change', (e) => {
      calcState.washingMachineType = e.target.value;
      recalculate();
    });

    elements.gardenMins.addEventListener('input', (e) => {
      calcState.gardenMinutes = parseInt(e.target.value, 10);
      elements.gardenMinsVal.textContent = calcState.gardenMinutes + ' Mins/day';
      recalculate();
    });

    elements.carMethod.addEventListener('change', (e) => {
      calcState.carMethod = e.target.value;
      recalculate();
    });

    elements.carFreq.addEventListener('change', (e) => {
      calcState.carWashFreq = parseInt(e.target.value, 10);
      recalculate();
    });

    elements.leaks.addEventListener('input', (e) => {
      calcState.leaksCount = parseInt(e.target.value, 10);
      const tapWord = calcState.leaksCount === 1 ? ' Dripping Tap' : (calcState.leaksCount === 0 ? ' Dripping Taps (None)' : ' Dripping Taps');
      elements.leaksVal.textContent = calcState.leaksCount + tapWord;
      recalculate();
    });

    elements.saveBtn.addEventListener('click', saveCalculationToDashboard);
  }

  function calculateUsage() {
    const m = calcState.members;

    // 1. Shower / Bath
    let showerDaily = 0;
    if (calcState.showerType === 'bucket') {
      showerDaily = m * 20; // 20 Liters per bucket bath
    } else if (calcState.showerType === 'standard_shower') {
      showerDaily = m * (calcState.showerTime * 15); // 15 L/min
    } else if (calcState.showerType === 'lowflow_shower') {
      showerDaily = m * (calcState.showerTime * 7); // 7 L/min
    }

    // 2. Toilets
    let flushPerFlush = calcState.flushType === 'dual' ? 4.5 : 10;
    let toiletDaily = m * calcState.flushesPerPerson * flushPerFlush;

    // 3. Kitchen & Dishwashing
    let kitchenDaily = 0;
    if (calcState.kitchenMethod === 'running') {
      kitchenDaily = m * 38;
    } else if (calcState.kitchenMethod === 'basin') {
      kitchenDaily = m * 18;
    } else if (calcState.kitchenMethod === 'dishwasher') {
      kitchenDaily = m * 12;
    }

    // 4. Laundry (converted to daily average)
    let wmPerLoad = calcState.washingMachineType === 'front_load' ? 55 : 120;
    let laundryDaily = Math.round((calcState.laundryLoads * wmPerLoad) / 7);

    // 5. Gardening
    let gardenDaily = calcState.gardenMinutes * 14; // ~14 L/min hose

    // 6. Car / Vehicle Washing (converted to daily)
    let carPerWash = calcState.carMethod === 'hose' ? 140 : (calcState.carMethod === 'bucket' ? 25 : 0);
    let carDaily = Math.round((carPerWash * calcState.carWashFreq) / 7);

    // 7. Leaks (a slow dripping faucet leaks ~30 Liters per day)
    let leaksDaily = calcState.leaksCount * 30;

    const totalDaily = Math.round(showerDaily + toiletDaily + kitchenDaily + laundryDaily + gardenDaily + carDaily + leaksDaily);
    const totalMonthly = totalDaily * 30;
    const perCapitaDaily = Math.round(totalDaily / m);

    // Calculate potential savings:
    // If standard shower -> switch to bucket/low flow: save X
    // If single flush -> switch to dual flush: save Y
    // If leaks > 0 -> fix leaks: save Z
    let potentialSavingsDaily = 0;
    let tips = [];

    if (calcState.leaksCount > 0) {
      const leakSave = calcState.leaksCount * 30;
      potentialSavingsDaily += leakSave;
      tips.push(`Fixing ${calcState.leaksCount} leaky tap(s) will immediately save <strong>${leakSave} L/day</strong> (${leakSave * 30} L/month)!`);
    }

    if (calcState.showerType === 'standard_shower') {
      const showerSave = m * (calcState.showerTime * 15 - calcState.showerTime * 7);
      potentialSavingsDaily += showerSave;
      tips.push(`Upgrading to low-flow showerheads (7 L/min) or bucket bath can save <strong>${showerSave} L/day</strong> for your family.`);
    }

    if (calcState.flushType === 'single') {
      const flushSave = Math.round(m * calcState.flushesPerPerson * (10 - 4.5));
      potentialSavingsDaily += flushSave;
      tips.push(`Installing dual-flush cisterns saves <strong>${flushSave} L/day</strong> on toilet flushes.`);
    }

    if (calcState.kitchenMethod === 'running') {
      const kSave = Math.round(m * (38 - 18));
      potentialSavingsDaily += kSave;
      tips.push(`Using a wash basin instead of running tap during dishwashing saves <strong>${kSave} L/day</strong>.`);
    }

    if (calcState.carMethod === 'hose') {
      const carSave = Math.round((140 - 25) * calcState.carWashFreq / 7);
      potentialSavingsDaily += carSave;
      tips.push(`Using a bucket instead of hose for vehicle wash saves ~<strong>${carSave * 7} L/week</strong>.`);
    }

    if (tips.length === 0) {
      tips.push(`Great job! Your household is already practicing water-wise habits. Consider setting up rainwater harvesting to further increase self-sufficiency.`);
    }

    return {
      daily: totalDaily,
      monthly: totalMonthly,
      perCapita: perCapitaDaily,
      breakdown: {
        shower: Math.round(showerDaily),
        toilet: Math.round(toiletDaily),
        kitchen: Math.round(kitchenDaily),
        laundry: Math.round(laundryDaily),
        garden: Math.round(gardenDaily),
        car: Math.round(carDaily),
        leaks: Math.round(leaksDaily)
      },
      potentialSavingsDaily: Math.round(potentialSavingsDaily),
      tips: tips
    };
  }

  function recalculate() {
    const res = calculateUsage();

    if (elements.dailyTotal) elements.dailyTotal.textContent = res.daily.toLocaleString() + ' L';
    if (elements.monthlyTotal) elements.monthlyTotal.textContent = res.monthly.toLocaleString() + ' L';
    if (elements.perCapita) elements.perCapita.textContent = res.perCapita + ' L';

    // Benchmark rating (Standard benchmark: 135 L/person/day per Bureau of Indian Standards & WHO)
    if (elements.statusBadge && elements.benchmarkFill) {
      let pct = Math.min(100, Math.round((res.perCapita / 200) * 100));
      elements.benchmarkFill.style.width = pct + '%';

      if (res.perCapita <= 110) {
        elements.statusBadge.className = 'result-status-tag status-efficient';
        elements.statusBadge.innerHTML = '<i class="fa-solid fa-seedling"></i> Highly Water Efficient';
        elements.benchmarkFill.style.background = 'var(--green-500)';
        elements.benchmarkText.textContent = `${res.perCapita} L vs 135 L Benchmark (Eco Friendly)`;
      } else if (res.perCapita <= 150) {
        elements.statusBadge.className = 'result-status-tag status-moderate';
        elements.statusBadge.innerHTML = '<i class="fa-solid fa-water"></i> Moderate Usage';
        elements.benchmarkFill.style.background = 'var(--amber-500)';
        elements.benchmarkText.textContent = `${res.perCapita} L vs 135 L Benchmark (Average)`;
      } else {
        elements.statusBadge.className = 'result-status-tag status-wasteful';
        elements.statusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> High Water Footprint';
        elements.benchmarkFill.style.background = 'var(--red-500)';
        elements.benchmarkText.textContent = `${res.perCapita} L vs 135 L Benchmark (Excessive)`;
      }
    }

    // Savings tips
    if (elements.savingsBox) {
      let tipsHtml = `<div style="font-weight: 700; color: var(--green-800); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid fa-lightbulb"></i> Optimization Potential: Save up to ${res.potentialSavingsDaily} L/Day!
      </div><ul style="padding-left: 1.25rem; margin: 0; line-height: 1.6;">`;
      res.tips.forEach(t => {
        tipsHtml += `<li>${t}</li>`;
      });
      tipsHtml += `</ul>`;
      elements.savingsBox.innerHTML = tipsHtml;
    }

    updateChart(res.breakdown);
  }

  function updateChart(breakdown) {
    if (!elements.chartCanvas || typeof Chart === 'undefined') return;

    const data = [
      breakdown.shower,
      breakdown.toilet,
      breakdown.kitchen,
      breakdown.laundry,
      breakdown.garden,
      breakdown.car,
      breakdown.leaks
    ];

    const labels = ['Bathing/Shower', 'Toilets', 'Kitchen', 'Laundry', 'Gardening', 'Vehicle Wash', 'Leaks'];
    const colors = [
      '#0284c7', // blue
      '#38bdf8', // light blue
      '#10b981', // green
      '#6366f1', // indigo
      '#34d399', // mint
      '#f59e0b', // amber
      '#ef4444'  // red
    ];

    if (breakdownChart) {
      breakdownChart.data.datasets[0].data = data;
      breakdownChart.update();
    } else {
      const ctx = elements.chartCanvas.getContext('2d');
      breakdownChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: colors,
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                boxWidth: 12,
                font: { size: 11, family: 'Segoe UI' }
              }
            },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  const val = ctx.raw || 0;
                  const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = Math.round((val / total) * 100) || 0;
                  return `${ctx.label}: ${val} L (${pct}%)`;
                }
              }
            }
          },
          cutout: '62%'
        }
      });
    }
  }

  function saveCalculationToDashboard() {
    const res = calculateUsage();
    const profile = {
      timestamp: new Date().toISOString(),
      dailyUsage: res.daily,
      monthlyUsage: res.monthly,
      perCapita: res.perCapita,
      members: calcState.members,
      potentialSavingsDaily: res.potentialSavingsDaily,
      breakdown: res.breakdown
    };

    localStorage.setItem('jalrakshana_user_profile', JSON.stringify(profile));
    localStorage.setItem('aquaguard_user_profile', JSON.stringify(profile));

    // Dispatch custom event to notify dashboard
    window.dispatchEvent(new CustomEvent('jalrakshana:profile_updated', { detail: profile }));
    window.dispatchEvent(new CustomEvent('aquaguard:profile_updated', { detail: profile }));

    const notifier = window.JalRakshana || window.AquaGuard;
    if (notifier && notifier.showToast) {
      notifier.showToast('Profile Saved!', `Daily usage of ${res.daily} L synced with your Analytics Dashboard.`, 'success');
    }

    // Smooth scroll down to dashboard if user desires
    const dashSection = document.getElementById('dashboard');
    if (dashSection) {
      dashSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Expose module
  window.WaterCalculator = {
    init: function () {
      initElements();
      attachEvents();
      recalculate();
    },
    getState: function () {
      return calcState;
    },
    calculateUsage: calculateUsage
  };

})();
