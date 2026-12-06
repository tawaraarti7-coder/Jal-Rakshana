/**
 * Jal Rakshana - Main Application Controller
 * Water Conservation & Management System
 */

(function () {
  'use strict';

  // Global Jal Rakshana Namespace (with AquaGuard alias for compatibility)
  window.JalRakshana = window.AquaGuard = {
    showToast: showToast,
    openProjectModal: openProjectModal,
    closeProjectModal: closeProjectModal
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initTipsFilter();
    initHabitsTracker();
    initBiofilterExplorer();
    initProjectModal();
    initToastSystem();

    // Initialize sub-modules safely
    if (window.WaterCalculator) window.WaterCalculator.init();
    if (window.RainwaterHarvesting) window.RainwaterHarvesting.init();
    if (window.IoTSimulator) window.IoTSimulator.init();
    if (window.AnalyticsDashboard) window.AnalyticsDashboard.init();

    console.log('Jal Rakshana - Water Conservation & Management System initialized successfully.');
  });

  /* ==========================================================================
     Toast Notification System
     ========================================================================== */
  function showToast(title, message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'warning') icon = 'fa-triangle-exclamation';
    if (type === 'danger') icon = 'fa-circle-xmark';

    toast.innerHTML = `
      <i class="fa-solid ${icon}" style="font-size: 1.25rem;"></i>
      <div style="flex: 1;">
        <div style="font-weight: 700; color: var(--slate-900); font-size: 0.92rem;">${title}</div>
        <div style="color: var(--slate-600); font-size: 0.82rem; margin-top: 2px;">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 300);
    }, 4200);
  }

  /* ==========================================================================
     Navigation & Active Link Highlighting
     ========================================================================== */
  function initNavigation() {
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const navLinks = document.getElementById('nav-links');
    const links = document.querySelectorAll('.nav-item a');

    if (mobileToggle && navLinks) {
      mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('show');
      });

      // Close menu when clicking link on mobile
      links.forEach(l => {
        l.addEventListener('click', () => {
          navLinks.classList.remove('show');
        });
      });
    }

    // ScrollSpy active state
    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY + 120;
      const sections = document.querySelectorAll('section[id]');

      sections.forEach(sec => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          links.forEach(l => {
            l.classList.remove('active');
            if (l.getAttribute('href') === `#${id}`) {
              l.classList.add('active');
            }
          });
        }
      });
    });
  }

  /* ==========================================================================
     Tips Filtering
     ========================================================================== */
  function initTipsFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const tipCards = document.querySelectorAll('.tip-card');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        const cat = this.getAttribute('data-cat');
        tipCards.forEach(card => {
          const cardCat = card.getAttribute('data-cat');
          if (cat === 'all' || cardCat === cat) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ==========================================================================
     Daily Habits Tracker
     ========================================================================== */
  function initHabitsTracker() {
    const checkboxes = document.querySelectorAll('.habit-checkbox-label input[type="checkbox"]');
    const scoreVal = document.getElementById('habit-total-saved-score');

    if (!scoreVal) return;

    function calcHabits() {
      let totalLiters = 0;
      checkboxes.forEach(cb => {
        if (cb.checked) {
          totalLiters += parseInt(cb.getAttribute('data-save') || '0', 10);
        }
      });
      scoreVal.textContent = `+${totalLiters} L Saved Today!`;
    }

    checkboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        calcHabits();
        showToast('Habit Checked!', 'Water saving habit tracked! Keep up the conservation effort.', 'success');
      });
    });
  }

  /* ==========================================================================
     Bio-Sand Filter Layer Click Explorer
     ========================================================================== */
  function initBiofilterExplorer() {
    const layers = document.querySelectorAll('.filter-layer');
    const infoTitle = document.getElementById('biofilter-active-layer-title');
    const infoDesc = document.getElementById('biofilter-active-layer-desc');
    const infoAction = document.getElementById('biofilter-active-layer-action');

    const layerDetails = {
      water: {
        title: "Supernatant Water Reservoir (5 cm)",
        desc: "Provides hydraulic head pressure to push water downwards at a slow, controlled flow rate of ~0.1 - 0.2 m/hr, preventing channelization.",
        action: "Allows preliminary settling of larger heavier sediment before touching sand."
      },
      sand: {
        title: "Biolayer & Fine Sand Matrix (40 - 50 cm)",
        desc: "The biological active zone (Schmutzdecke) forms on top 2 inches. Beneficial microorganisms consume viruses, bacteria, and protozoa naturally without chemical chlorine.",
        action: "Traps 99% of Giardia and Cryptosporidium cysts and reduces turbidity to < 1 NTU."
      },
      carbon: {
        title: "Activated Granular Charcoal Layer (15 cm)",
        desc: "Porous carbon lattice with massive surface area (500–1500 m²/g) traps dissolved chemicals, detergents, pesticide residues, chlorine, and foul organic odors via adsorption.",
        action: "Eliminates unpleasant greywater odor and grey-yellow discoloration."
      },
      gravel: {
        title: "Graded Underbed Gravel & Drainage (15 cm)",
        desc: "Coarse washed river pebbles and gravel prevent fine sand from entering the perforated bottom outlet pipe, allowing laminar gravity discharge.",
        action: "Ensures clear, blockage-free collection of treated recycled water."
      }
    };

    layers.forEach(layer => {
      layer.addEventListener('click', function () {
        const key = this.getAttribute('data-layer');
        const d = layerDetails[key];
        if (d && infoTitle && infoDesc) {
          infoTitle.textContent = d.title;
          infoDesc.textContent = d.desc;
          if (infoAction) infoAction.textContent = d.action;
        }
      });
    });
  }

  /* ==========================================================================
     College CSE Project Info & Viva Q&A Modal
     ========================================================================== */
  function initProjectModal() {
    const btnOpen = document.getElementById('btn-open-project-modal');
    const btnClose = document.getElementById('btn-close-project-modal');
    const modal = document.getElementById('modal-project-info');

    if (btnOpen) {
      btnOpen.addEventListener('click', openProjectModal);
    }
    if (btnClose && modal) {
      btnClose.addEventListener('click', closeProjectModal);
    }

    // Expandable Viva Accordion Questions
    const vivaItems = document.querySelectorAll('.viva-question-header');
    vivaItems.forEach(item => {
      item.addEventListener('click', function () {
        const body = this.nextElementSibling;
        const icon = this.querySelector('i.fa-chevron-down');
        if (body.style.display === 'block') {
          body.style.display = 'none';
          if (icon) icon.style.transform = 'rotate(0deg)';
        } else {
          body.style.display = 'block';
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    });
  }

  function openProjectModal() {
    const modal = document.getElementById('modal-project-info');
    if (modal) modal.classList.add('active');
  }

  function closeProjectModal() {
    const modal = document.getElementById('modal-project-info');
    if (modal) modal.classList.remove('active');
  }

  function initToastSystem() {
    // Initial friendly greeting
    setTimeout(() => {
      showToast('Welcome to Jal Rakshana!', 'Explore the interactive water calculators, IoT inflow simulation & live dashboard.', 'info');
    }, 1200);
  }

})();
