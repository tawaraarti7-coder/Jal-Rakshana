/**
 * Jal Rakshana - Unexpected Municipal Water Supply & Zero-Overflow IoT Simulator
 * Water Conservation & Management System Demonstration Engine
 */

(function () {
  'use strict';

  const simState = {
    isRunning: false,
    mode: 'smart', // 'smart' (automated IoT cutoff) or 'legacy' (manual forgotten valve)
    supplyActive: false,
    waterLevelPct: 35, // starting at 35%
    flowRateLPM: 0, // Liters per minute
    totalCapturedLiters: 0,
    totalWastedLiters: 0,
    valveState: 'CLOSED', // 'OPEN', 'CLOSED', 'DIVERTED'
    pumpState: 'OFF', // 'OFF', 'RUNNING', 'CUTOFF'
    alarmActive: false,
    simTimer: null,
    supplyTimeHour: '02:45 AM'
  };

  let elements = {};

  function initElements() {
    elements = {
      btnTriggerSupply: document.getElementById('iot-btn-trigger'),
      btnStopSupply: document.getElementById('iot-btn-stop'),
      btnResetSim: document.getElementById('iot-btn-reset'),
      modeSmartBtn: document.getElementById('iot-mode-smart'),
      modeLegacyBtn: document.getElementById('iot-mode-legacy'),
      
      // Node indicators
      nodeSensor: document.getElementById('iot-node-sensor'),
      nodeValve: document.getElementById('iot-node-valve'),
      nodeBuzzer: document.getElementById('iot-node-buzzer'),
      nodePump: document.getElementById('iot-node-pump'),

      // Status labels
      sensorStatus: document.getElementById('iot-status-sensor'),
      valveStatus: document.getElementById('iot-status-valve'),
      buzzerStatus: document.getElementById('iot-status-buzzer'),
      pumpStatus: document.getElementById('iot-status-pump'),

      // Tank visuals
      tankGraphic: document.getElementById('iot-sim-tank-graphic'),
      tankFill: document.getElementById('iot-sim-tank-fill'),
      tankPctText: document.getElementById('iot-sim-tank-pct'),
      tankVolText: document.getElementById('iot-sim-tank-vol'),

      // Counters
      metricCaptured: document.getElementById('iot-sim-captured'),
      metricWasted: document.getElementById('iot-sim-wasted'),
      metricFlowRate: document.getElementById('iot-sim-flowrate'),
      metricTime: document.getElementById('iot-sim-time'),

      // Terminal / Logs
      terminalLog: document.getElementById('iot-terminal-log'),
      codeSnippetTab: document.getElementById('iot-tab-code'),
      schematicTab: document.getElementById('iot-tab-schematic')
    };
  }

  function logTerminal(msg, type = 'info') {
    if (!elements.terminalLog) return;
    const now = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.style.marginBottom = '4px';

    if (type === 'alert') {
      line.style.color = '#f87171'; // red
      line.innerHTML = `[${now}] 🚨 <strong>ALERT:</strong> ${msg}`;
    } else if (type === 'success') {
      line.style.color = '#34d399'; // green
      line.innerHTML = `[${now}] 💧 <strong>SUCCESS:</strong> ${msg}`;
    } else if (type === 'warn') {
      line.style.color = '#fbbf24'; // amber
      line.innerHTML = `[${now}] ⚠️ <strong>SYSTEM:</strong> ${msg}`;
    } else {
      line.style.color = '#38bdf8'; // blue
      line.innerHTML = `[${now}] ℹ️ <strong>EVENT:</strong> ${msg}`;
    }

    elements.terminalLog.appendChild(line);
    elements.terminalLog.scrollTop = elements.terminalLog.scrollHeight;
  }

  function attachEvents() {
    if (!elements.btnTriggerSupply) return;

    elements.btnTriggerSupply.addEventListener('click', () => {
      startSupplySimulation();
    });

    elements.btnStopSupply.addEventListener('click', () => {
      stopSupplySimulation();
    });

    elements.btnResetSim.addEventListener('click', () => {
      resetSimulation();
    });

    if (elements.modeSmartBtn && elements.modeLegacyBtn) {
      elements.modeSmartBtn.addEventListener('click', () => {
        setMode('smart');
      });
      elements.modeLegacyBtn.addEventListener('click', () => {
        setMode('legacy');
      });
    }

    // Code copy event
    const copyCodeBtn = document.getElementById('btn-copy-arduino-code');
    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', () => {
        const codeText = document.getElementById('arduino-code-block').innerText;
        navigator.clipboard.writeText(codeText).then(() => {
          const notifier = window.JalRakshana || window.AquaGuard;
          if (notifier && notifier.showToast) {
            notifier.showToast('Code Copied!', 'Arduino/ESP32 C++ code copied to clipboard for your Jal Rakshana project.', 'success');
          }
        });
      });
    }
  }

  function setMode(mode) {
    simState.mode = mode;
    if (elements.modeSmartBtn && elements.modeLegacyBtn) {
      if (mode === 'smart') {
        elements.modeSmartBtn.classList.add('active');
        elements.modeLegacyBtn.classList.remove('active');
        logTerminal("Operating Mode switched to: SMART IoT (Auto-Cutoff & Zero Overflow)", 'success');
      } else {
        elements.modeLegacyBtn.classList.add('active');
        elements.modeSmartBtn.classList.remove('active');
        logTerminal("Operating Mode switched to: LEGACY MANUAL (No sensor cutoff - overflow risk!)", 'warn');
      }
    }
  }

  function startSupplySimulation() {
    if (simState.isRunning) return;

    simState.isRunning = true;
    simState.supplyActive = true;
    simState.flowRateLPM = 35; // 35 L/min inflow pressure

    // Random midnight/early morning time simulation
    const randomHours = ['02:15 AM', '03:30 AM', '04:10 AM', '01:50 AM'];
    simState.supplyTimeHour = randomHours[Math.floor(Math.random() * randomHours.length)];

    if (elements.metricTime) elements.metricTime.textContent = simState.supplyTimeHour;
    if (elements.metricFlowRate) elements.metricFlowRate.textContent = '35 L/min';

    // Highlight inflow sensor node
    if (elements.nodeSensor) elements.nodeSensor.classList.add('active-flow');
    if (elements.sensorStatus) elements.sensorStatus.textContent = 'INFLOW DETECTED';

    logTerminal(`Unexpected Municipal Water arrived at ${simState.supplyTimeHour}! Inflow flowrate: 35 L/min.`, 'warn');

    if (simState.mode === 'smart') {
      // Smart IoT Automation steps
      setTimeout(() => {
        // Step 1: Microcontroller receives interrupt from YF-S201
        logTerminal("ESP32 Sensor Interrupt: Municipal pipe pressure threshold > 1.2 Bar reached.", 'info');

        // Step 2: Open motorized solenoid intake valve
        simState.valveState = 'OPEN';
        if (elements.nodeValve) elements.nodeValve.classList.add('active-flow');
        if (elements.valveStatus) elements.valveStatus.textContent = 'AUTO-VALVE OPEN';

        // Step 3: Trigger Alert notification & chime
        if (elements.nodeBuzzer) elements.nodeBuzzer.classList.add('active-flow');
        if (elements.buzzerStatus) elements.buzzerStatus.textContent = 'ALERT CHIME (ON)';
        playBuzzerSound(600, 200);

        const notifier = window.JalRakshana || window.AquaGuard;
        if (notifier && notifier.showToast) {
          notifier.showToast('🚨 Municipal Water Alert!', `Govt supply detected at ${simState.supplyTimeHour}. Smart Solenoid Valve opened automatically.`, 'info');
        }

        // Step 4: Turn on transfer pump if sump is filling
        simState.pumpState = 'RUNNING';
        if (elements.nodePump) elements.nodePump.classList.add('active-flow');
        if (elements.pumpStatus) elements.pumpStatus.textContent = 'PUMP ACTIVE';

      }, 800);
    } else {
      // Legacy Manual Mode
      logTerminal("Legacy Mode: Residents are asleep. Inflow is filling tank without smart management...", 'warn');
      simState.valveState = 'OPEN';
      if (elements.valveStatus) elements.valveStatus.textContent = 'MANUAL VALVE OPEN';
      if (elements.buzzerStatus) elements.buzzerStatus.textContent = 'NO SENSOR / SILENT';
    }

    // Start simulation loop interval
    simState.simTimer = setInterval(tickSimulation, 500);
  }

  function tickSimulation() {
    if (!simState.supplyActive) return;

    // Increment tank level
    if (simState.waterLevelPct < 100) {
      simState.waterLevelPct += 2.5; // step up
      simState.totalCapturedLiters += 25; // +25 L captured

      if (elements.tankFill) {
        elements.tankFill.style.height = `${simState.waterLevelPct}%`;
        elements.tankFill.classList.remove('overflowing');
      }
      if (elements.tankPctText) elements.tankPctText.textContent = `${Math.round(simState.waterLevelPct)}%`;
      if (elements.tankVolText) elements.tankVolText.textContent = `${Math.round(simState.waterLevelPct * 10)} / 1000 L`;
      if (elements.metricCaptured) elements.metricCaptured.textContent = `${simState.totalCapturedLiters} L`;

      // Smart Mode checks at 95% full
      if (simState.mode === 'smart' && simState.waterLevelPct >= 95) {
        triggerSmartAutoCutoff();
      }
    } else {
      // Tank is 100% full!
      if (simState.mode === 'smart') {
        // Already cut off cleanly!
      } else {
        // LEGACY MANUAL OVERFLOW DISASTER!
        simState.totalWastedLiters += 35; // 35 L per tick pouring onto roof/street
        if (elements.tankFill) {
          elements.tankFill.classList.add('overflowing');
        }
        if (elements.metricWasted) elements.metricWasted.textContent = `${simState.totalWastedLiters} L (WASTED)`;
        
        logTerminal(`⚠️ OVERHEAD TANK OVERFLOWING! Wasted: ${simState.totalWastedLiters} Liters flooding down storm drain!`, 'alert');
        playBuzzerSound(300, 150);
      }
    }
  }

  function triggerSmartAutoCutoff() {
    logTerminal("🎯 Ultrasonic HC-SR04 Tank Level reached 95% safety threshold!", 'success');
    logTerminal("⚡ Microcontroller Action: Cutting power to 12V Solenoid Valve & Main Relay.", 'info');

    simState.valveState = 'CLOSED';
    simState.pumpState = 'CUTOFF';

    if (elements.nodeValve) elements.nodeValve.classList.remove('active-flow');
    if (elements.valveStatus) elements.valveStatus.textContent = 'AUTO-CUTOFF (CLOSED)';

    if (elements.nodePump) elements.nodePump.classList.remove('active-flow');
    if (elements.pumpStatus) elements.pumpStatus.textContent = 'AUTO-OFF (PROTECTED)';

    if (elements.nodeBuzzer) elements.nodeBuzzer.classList.remove('active-flow');
    if (elements.buzzerStatus) elements.buzzerStatus.textContent = 'STANDBY';

    logTerminal("🌿 Zero-Waste Diverter: Any residual line pressure routed to Groundwater Recharge Pit. Wasted: 0 Liters!", 'success');

    const notifier = window.JalRakshana || window.AquaGuard;
    if (notifier && notifier.showToast) {
      notifier.showToast('Tank Full: 100% Captured!', 'Smart cutoff valve closed automatically. Zero water wasted!', 'success');
    }

    // Stop timer
    clearInterval(simState.simTimer);
    simState.isRunning = false;
  }

  function stopSupplySimulation() {
    clearInterval(simState.simTimer);
    simState.isRunning = false;
    simState.supplyActive = false;

    if (elements.metricFlowRate) elements.metricFlowRate.textContent = '0 L/min';
    if (elements.nodeSensor) elements.nodeSensor.classList.remove('active-flow');
    if (elements.sensorStatus) elements.sensorStatus.textContent = 'IDLE (NO FLOW)';

    logTerminal("Government municipal water supply stopped.", 'warn');

    if (simState.mode === 'smart') {
      logTerminal(`Simulation Summary: Captured ${simState.totalCapturedLiters} L. Wasted: 0 Liters (100% Efficiency).`, 'success');
    } else {
      logTerminal(`Simulation Summary: Captured ${simState.totalCapturedLiters} L. Wasted: ${simState.totalWastedLiters} Liters!`, 'alert');
    }
  }

  function resetSimulation() {
    clearInterval(simState.simTimer);
    simState.isRunning = false;
    simState.supplyActive = false;
    simState.waterLevelPct = 35;
    simState.totalCapturedLiters = 0;
    simState.totalWastedLiters = 0;
    simState.flowRateLPM = 0;

    if (elements.tankFill) {
      elements.tankFill.style.height = '35%';
      elements.tankFill.classList.remove('overflowing');
    }
    if (elements.tankPctText) elements.tankPctText.textContent = '35%';
    if (elements.tankVolText) elements.tankVolText.textContent = '350 / 1000 L';
    if (elements.metricCaptured) elements.metricCaptured.textContent = '0 L';
    if (elements.metricWasted) elements.metricWasted.textContent = '0 L';
    if (elements.metricFlowRate) elements.metricFlowRate.textContent = '0 L/min';

    // Reset nodes
    [elements.nodeSensor, elements.nodeValve, elements.nodeBuzzer, elements.nodePump].forEach(n => {
      if (n) n.classList.remove('active-flow');
    });

    if (elements.sensorStatus) elements.sensorStatus.textContent = 'STANDBY';
    if (elements.valveStatus) elements.valveStatus.textContent = 'CLOSED';
    if (elements.buzzerStatus) elements.buzzerStatus.textContent = 'SILENT';
    if (elements.pumpStatus) elements.pumpStatus.textContent = 'OFF';

    if (elements.terminalLog) elements.terminalLog.innerHTML = '<div style="color: #64748b;">[Ready] System idle. Click "Simulate Supply Arrival" to test detection and cut-off.</div>';
  }

  // Web Audio synthesizer for buzzer simulation (no audio file required)
  function playBuzzerSound(freq, durationMs) {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (durationMs / 1000));

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + (durationMs / 1000));
    } catch (e) {
      // AudioContext not allowed before user gesture or unsupported
    }
  }

  window.IoTSimulator = {
    init: function () {
      initElements();
      attachEvents();
    },
    getState: function () {
      return simState;
    }
  };

})();
