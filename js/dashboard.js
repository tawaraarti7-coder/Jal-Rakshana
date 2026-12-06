/**
 * Jal Rakshana - Analytics Dashboard (Water Saved vs Water Used)
 * Water Conservation & Management System Interactive Visualization Engine
 */

(function () {
  'use strict';

  // Default Dashboard State
  const dashState = {
    waterUsedToday: 410, // Liters
    waterSavedToday: 135, // Liters
    waterSavedMonth: 3850, // Liters
    dailyQuota: 500, // Liters target
    efficiencyPct: 82, // 82%
    rainwaterReserve: 2800, // Liters in storage
    tankCapacity: 3500,

    // 7-day history data
    historyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    historyUsed: [450, 430, 480, 420, 390, 470, 410],
    historySaved: [90, 110, 85, 140, 160, 120, 135],

    // Category breakdown
    breakdown: {
      shower: 140,
      toilet: 90,
      kitchen: 85,
      laundry: 50,
      outdoor: 45
    },

    // Activity log items
    logs: [
      { id: 1, date: 'Today, 08:30 AM', action: 'Fixed bathroom tap drip', category: 'Leak Repair', saved: 30, type: 'save' },
      { id: 2, date: 'Today, 10:15 AM', action: 'Reused RO reject water for plant watering', category: 'Recycling', saved: 25, type: 'save' },
      { id: 3, date: 'Yesterday, 06:40 PM', action: 'Bucket wash for sedan car instead of hose', category: 'Outdoor', saved: 110, type: 'save' },
      { id: 4, date: 'Yesterday, 08:00 AM', action: 'Installed 6 L/min tap aerators in kitchen', category: 'Hardware', saved: 40, type: 'save' }
    ]
  };

  let charts = {
    trend: null,
    breakdown: null,
    hourly: null
  };

  let elements = {};

  function initElements() {
    elements = {
      usedToday: document.getElementById('dash-used-today'),
      savedToday: document.getElementById('dash-saved-today'),
      savedMonth: document.getElementById('dash-saved-month'),
      efficiency: document.getElementById('dash-efficiency'),
      quotaRatio: document.getElementById('dash-quota-ratio'),
      logTableBody: document.getElementById('dash-log-tbody'),

      // Buttons
      btnOpenLogModal: document.getElementById('btn-open-log-modal'),
      btnExportReport: document.getElementById('btn-export-audit-report'),
      
      // Chart canvas elements
      trendCanvas: document.getElementById('chart-usage-trend'),
      breakdownCanvas: document.getElementById('chart-dash-breakdown'),

      // Log Modal Elements
      modalLog: document.getElementById('modal-log-activity'),
      btnCloseLogModal: document.getElementById('btn-close-log-modal'),
      formLogActivity: document.getElementById('form-log-activity'),
      inputLogAction: document.getElementById('log-input-action'),
      inputLogCategory: document.getElementById('log-input-category'),
      inputLogSaved: document.getElementById('log-input-saved'),

      // Audit Modal
      modalAudit: document.getElementById('modal-audit-report'),
      btnCloseAuditModal: document.getElementById('btn-close-audit-modal'),
      btnPrintReport: document.getElementById('btn-print-audit-sheet')
    };
  }

  function loadSavedState() {
    try {
      const saved = localStorage.getItem('jalrakshana_dash_state') || localStorage.getItem('aquaguard_dash_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(dashState, parsed);
      }
    } catch (e) {
      console.warn('Could not parse saved dashboard state');
    }
  }

  function persistState() {
    try {
      const stateStr = JSON.stringify({
        waterUsedToday: dashState.waterUsedToday,
        waterSavedToday: dashState.waterSavedToday,
        waterSavedMonth: dashState.waterSavedMonth,
        logs: dashState.logs
      });
      localStorage.setItem('jalrakshana_dash_state', stateStr);
      localStorage.setItem('aquaguard_dash_state', stateStr);
    } catch (e) {}
  }

  function renderKPIs() {
    if (elements.usedToday) elements.usedToday.textContent = dashState.waterUsedToday + ' L';
    if (elements.savedToday) elements.savedToday.textContent = '+' + dashState.waterSavedToday + ' L';
    if (elements.savedMonth) elements.savedMonth.textContent = dashState.waterSavedMonth.toLocaleString() + ' L';
    
    // Efficiency computation
    const totalPotential = dashState.waterUsedToday + dashState.waterSavedToday;
    const eff = totalPotential > 0 ? Math.round((dashState.waterSavedToday / totalPotential) * 100) : 0;
    dashState.efficiencyPct = Math.min(98, Math.max(15, 65 + Math.round(dashState.waterSavedToday / 10)));
    
    if (elements.efficiency) elements.efficiency.textContent = dashState.efficiencyPct + '%';
    if (elements.quotaRatio) {
      elements.quotaRatio.textContent = `${dashState.waterUsedToday} / ${dashState.dailyQuota} L Quota`;
    }
  }

  function renderLogTable() {
    if (!elements.logTableBody) return;
    elements.logTableBody.innerHTML = '';

    dashState.logs.forEach((log) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color: var(--slate-900);">${log.action}</strong></td>
        <td><span class="tip-badge" style="background: var(--blue-100); color: var(--blue-800);">${log.category}</span></td>
        <td><span style="color: var(--slate-500); font-size: 0.82rem;">${log.date}</span></td>
        <td><strong style="color: var(--green-600);"><i class="fa-solid fa-arrow-down"></i> +${log.saved} Liters Saved</strong></td>
      `;
      elements.logTableBody.appendChild(tr);
    });
  }

  function renderTrendChart() {
    if (!elements.trendCanvas || typeof Chart === 'undefined') return;

    const ctx = elements.trendCanvas.getContext('2d');

    if (charts.trend) {
      charts.trend.destroy();
    }

    charts.trend = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: dashState.historyDays,
        datasets: [
          {
            label: 'Water Used (Liters)',
            data: dashState.historyUsed,
            backgroundColor: 'rgba(2, 132, 199, 0.75)',
            borderColor: '#0284c7',
            borderWidth: 1.5,
            borderRadius: 6,
            order: 2
          },
          {
            label: 'Water Saved (Liters)',
            data: dashState.historySaved,
            type: 'line',
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            borderWidth: 3,
            tension: 0.35,
            fill: true,
            pointBackgroundColor: '#10b981',
            pointRadius: 5,
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 14,
              font: { size: 12, family: 'Segoe UI' }
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.raw} L`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Volume in Liters'
            },
            grid: {
              color: 'rgba(226, 232, 240, 0.6)'
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  function renderBreakdownChart() {
    if (!elements.breakdownCanvas || typeof Chart === 'undefined') return;

    const ctx = elements.breakdownCanvas.getContext('2d');

    if (charts.breakdown) {
      charts.breakdown.destroy();
    }

    charts.breakdown = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Bathing & Hygiene', 'Toilets / Sanitation', 'Kitchen & Cooking', 'Laundry', 'Lawn & Car Wash'],
        datasets: [{
          data: [
            dashState.breakdown.shower,
            dashState.breakdown.toilet,
            dashState.breakdown.kitchen,
            dashState.breakdown.laundry,
            dashState.breakdown.outdoor
          ],
          backgroundColor: ['#0284c7', '#38bdf8', '#10b981', '#6366f1', '#f59e0b'],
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
          }
        },
        cutout: '65%'
      }
    });
  }

  function attachEvents() {
    // Open Log Modal
    if (elements.btnOpenLogModal) {
      elements.btnOpenLogModal.addEventListener('click', () => {
        if (elements.modalLog) elements.modalLog.classList.add('active');
      });
    }

    // Close Log Modal
    if (elements.btnCloseLogModal) {
      elements.btnCloseLogModal.addEventListener('click', () => {
        if (elements.modalLog) elements.modalLog.classList.remove('active');
      });
    }

    // Submit Log Form
    if (elements.formLogActivity) {
      elements.formLogActivity.addEventListener('submit', (e) => {
        e.preventDefault();
        const action = elements.inputLogAction.value.trim();
        const category = elements.inputLogCategory.value;
        const saved = parseInt(elements.inputLogSaved.value, 10) || 0;

        if (!action || saved <= 0) return;

        const newLog = {
          id: Date.now(),
          date: 'Just now',
          action: action,
          category: category,
          saved: saved,
          type: 'save'
        };

        dashState.logs.unshift(newLog);
        dashState.waterSavedToday += saved;
        dashState.waterSavedMonth += saved;
        dashState.waterUsedToday = Math.max(100, dashState.waterUsedToday - Math.round(saved * 0.4));

        renderKPIs();
        renderLogTable();
        persistState();

        // Update charts
        dashState.historySaved[dashState.historySaved.length - 1] = dashState.waterSavedToday;
        dashState.historyUsed[dashState.historyUsed.length - 1] = dashState.waterUsedToday;
        if (charts.trend) charts.trend.update();

        // Close modal and notify
        if (elements.modalLog) elements.modalLog.classList.remove('active');
        elements.formLogActivity.reset();

        const notifier = window.JalRakshana || window.AquaGuard;
        if (notifier && notifier.showToast) {
          notifier.showToast('Activity Logged!', `Successfully logged "${action}". Saved +${saved} Liters!`, 'success');
        }
      });
    }

    // Export Audit Report
    if (elements.btnExportReport) {
      elements.btnExportReport.addEventListener('click', openAuditModal);
    }

    if (elements.btnCloseAuditModal) {
      elements.btnCloseAuditModal.addEventListener('click', () => {
        if (elements.modalAudit) elements.modalAudit.classList.remove('active');
      });
    }

    if (elements.btnPrintReport) {
      elements.btnPrintReport.addEventListener('click', () => {
        window.print();
      });
    }

    // Listen to profile updates from Calculator
    const handleProfileUpdate = (e) => {
      const p = e.detail;
      if (p && p.dailyUsage) {
        dashState.waterUsedToday = p.dailyUsage;
        dashState.breakdown = {
          shower: p.breakdown.shower,
          toilet: p.breakdown.toilet,
          kitchen: p.breakdown.kitchen,
          laundry: p.breakdown.laundry,
          outdoor: p.breakdown.garden + p.breakdown.car + p.breakdown.leaks
        };
        renderKPIs();
        renderTrendChart();
        renderBreakdownChart();
        persistState();
      }
    };

    window.addEventListener('jalrakshana:profile_updated', handleProfileUpdate);
    window.addEventListener('aquaguard:profile_updated', handleProfileUpdate);
  }

  function openAuditModal() {
    if (!elements.modalAudit) return;

    // Populate dynamic values inside audit sheet
    const auditDate = document.getElementById('audit-report-date');
    const auditUsed = document.getElementById('audit-report-used');
    const auditSaved = document.getElementById('audit-report-saved');
    const auditScore = document.getElementById('audit-report-score');
    const auditCo2 = document.getElementById('audit-report-co2');

    if (auditDate) auditDate.textContent = new Date().toLocaleDateString('en-US', { dateStyle: 'full' });
    if (auditUsed) auditUsed.textContent = dashState.waterUsedToday + ' L/day';
    if (auditSaved) auditSaved.textContent = dashState.waterSavedMonth.toLocaleString() + ' L/month';
    if (auditScore) auditScore.textContent = dashState.efficiencyPct + '/100 (Grade A)';
    if (auditCo2) auditCo2.textContent = Math.round(dashState.waterSavedMonth * 0.0004) + ' kg CO₂ offset';

    elements.modalAudit.classList.add('active');
  }

  window.AnalyticsDashboard = {
    init: function () {
      initElements();
      loadSavedState();
      renderKPIs();
      renderLogTable();
      renderTrendChart();
      renderBreakdownChart();
      attachEvents();
    },
    getState: function () {
      return dashState;
    }
  };

})();
