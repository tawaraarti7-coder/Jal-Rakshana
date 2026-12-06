/**
 * Jal Rakshana - Rainwater Harvesting (RWH) Engine & Sizing Calculator
 * Water Conservation & Management System
 */

(function () {
  'use strict';

  // City rainfall presets (mm/year)
  const cityPresets = {
    mumbai: 2200,
    bengaluru: 970,
    chennai: 1400,
    delhi: 710,
    kolkata: 1600,
    hyderabad: 820,
    pune: 750,
    jaipur: 600,
    kochi: 3000,
    custom: 1000
  };

  // Runoff coefficients
  const runoffCoefficients = {
    concrete: 0.85,
    tiles: 0.80,
    metal: 0.90,
    brick: 0.70
  };

  const rwhState = {
    roofAreaSqM: 100, // sq meters
    unit: 'sqm', // 'sqm' or 'sqft'
    city: 'bengaluru',
    annualRainfallMm: 970,
    roofType: 'concrete',
    filterEfficiency: 0.85, // 85% effective collection after first flush
  };

  let elements = {};

  function initElements() {
    elements = {
      roofArea: document.getElementById('rwh-roof-area'),
      roofUnit: document.getElementById('rwh-roof-unit'),
      citySelect: document.getElementById('rwh-city-select'),
      rainfallInput: document.getElementById('rwh-rainfall-mm'),
      roofType: document.getElementById('rwh-roof-type'),
      
      // Output elements
      yieldLiters: document.getElementById('rwh-res-yield-liters'),
      yieldGallons: document.getElementById('rwh-res-yield-gallons'),
      daysSupported: document.getElementById('rwh-res-days-supported'),
      tankSize: document.getElementById('rwh-res-tank-size'),
      co2Saved: document.getElementById('rwh-res-co2-saved'),
      moneySaved: document.getElementById('rwh-res-money-saved'),

      // Interactive Architecture Steps
      pipelineSteps: document.querySelectorAll('.pipeline-step-item'),
      detailStageName: document.getElementById('rwh-detail-stage-name'),
      detailStageDesc: document.getElementById('rwh-detail-stage-desc'),
      detailStageSpec: document.getElementById('rwh-detail-stage-spec'),
      detailStageMaint: document.getElementById('rwh-detail-stage-maint')
    };
  }

  const stageData = {
    1: {
      name: "1. Catchment Area (Rooftop / Terrace)",
      desc: "The surface that directly receives rainfall and routes it to collection gutters. Concrete, clay tiles, and corrugated metal sheets offer the highest runoff efficiency.",
      spec: "Runoff Efficiency: 75% - 90%. Must be graded with 1:100 slope towards downspouts.",
      maint: "Clean roof before monsoon season begins. Keep free from fallen leaves, bird droppings, and loose debris."
    },
    2: {
      name: "2. Conveyance & Mesh Leaf Guards",
      desc: "UV-resistant PVC or galvanized iron gutters transport stormwater from the catchment towards downpipes. Mesh strainers prevent tree leaves, sticks, and large debris from clogging the pipes.",
      spec: "PVC Class 3 / Galvanized Iron gutter pipes with minimum 100mm (4-inch) diameter.",
      maint: "Inspect gutter slope and clear leaf strainers every 2 weeks during peak monsoon."
    },
    3: {
      name: "3. First Flush Diverter Unit",
      desc: "Crucial component! The initial 15-20 minutes of rain washes down dust, bird droppings, and atmospheric pollutants accumulated on the dry roof. The first-flush diverter automatically traps and discards this contaminated first batch before clean water enters your tank.",
      spec: "Diverts 1.5 to 2.0 Liters per square meter of roof area before opening flow to filtration.",
      maint: "Open the bottom threaded end-cap after every rainfall event to drain collected sludge."
    },
    4: {
      name: "4. Dual-Media Sand & Gravel Filter",
      desc: "Natural, gravity-fed filtration chamber containing layers of coarse gravel (bottom), medium charcoal (middle for odor & organics), and fine river sand (top) to remove suspended particles down to 50 microns.",
      spec: "Flow rate: 25-30 L/min. Effective pore filtration: >95% turbidity reduction.",
      maint: "Wash the top sand layer once a year; backwash or replace activated charcoal annually."
    },
    5: {
      name: "5. Clean Water Storage Sump / Overhead Tank",
      desc: "High-grade underground masonry sump or food-grade HDPE tank equipped with a calm inlet (calming diffuser to prevent disturbing bottom sediment) and an automatic overflow valve.",
      spec: "Fitted with anti-mosquito mesh on air vents, dark opaque material to prevent algae growth.",
      maint: "Add mild chlorination (2 ppm) or UV inline sterilizer if used for drinking/cooking."
    },
    6: {
      name: "6. Overflow to Groundwater Recharge Pit",
      desc: "When storage tanks are 100% full during heavy torrential storms, excess clean rainwater is NOT wasted down street drains! It is routed directly into an artificial recharge well or percolation pit to replenish deep aquifers.",
      spec: "Percolation pit: 1.5m diameter x 3m deep, filled with gravel and boulders.",
      maint: "Check percolation silt trap before monsoon to avoid clogging aquifer pores."
    }
  };

  function attachEvents() {
    if (!elements.roofArea) return;

    elements.roofArea.addEventListener('input', calculateRWH);
    elements.roofUnit.addEventListener('change', (e) => {
      rwhState.unit = e.target.value;
      calculateRWH();
    });

    elements.citySelect.addEventListener('change', (e) => {
      const city = e.target.value;
      rwhState.city = city;
      if (city !== 'custom') {
        elements.rainfallInput.value = cityPresets[city];
        rwhState.annualRainfallMm = cityPresets[city];
      }
      calculateRWH();
    });

    elements.rainfallInput.addEventListener('input', (e) => {
      rwhState.annualRainfallMm = parseFloat(e.target.value) || 0;
      elements.citySelect.value = 'custom';
      calculateRWH();
    });

    elements.roofType.addEventListener('change', (e) => {
      rwhState.roofType = e.target.value;
      calculateRWH();
    });

    // Architecture step clicks
    elements.pipelineSteps.forEach((step) => {
      step.addEventListener('click', function () {
        const stepNum = this.getAttribute('data-step');
        selectStage(stepNum);
      });
    });
  }

  function selectStage(stepNum) {
    elements.pipelineSteps.forEach((s) => s.classList.remove('active'));
    const target = document.querySelector(`.pipeline-step-item[data-step="${stepNum}"]`);
    if (target) target.classList.add('active');

    const data = stageData[stepNum] || stageData[1];
    if (elements.detailStageName) elements.detailStageName.textContent = data.name;
    if (elements.detailStageDesc) elements.detailStageDesc.textContent = data.desc;
    if (elements.detailStageSpec) elements.detailStageSpec.textContent = data.spec;
    if (elements.detailStageMaint) elements.detailStageMaint.textContent = data.maint;
  }

  function calculateRWH() {
    let areaInput = parseFloat(elements.roofArea.value) || 0;
    
    // Convert to sq meters if in sqft
    let areaSqM = areaInput;
    if (rwhState.unit === 'sqft') {
      areaSqM = areaInput * 0.092903;
    }
    rwhState.roofAreaSqM = areaSqM;

    const rainfallMm = parseFloat(elements.rainfallInput.value) || 0;
    const coeff = runoffCoefficients[rwhState.roofType] || 0.85;
    const filterEff = rwhState.filterEfficiency; // 0.85

    // Standard RWH Formula:
    // Annual Harvestable Yield (Liters) = Area (m²) × Rainfall (mm) × Runoff Coefficient × Collection Efficiency
    const annualYieldLiters = Math.round(areaSqM * rainfallMm * coeff * filterEff);
    const annualYieldGallons = Math.round(annualYieldLiters * 0.264172);

    // Assume average 4-person family household usage of ~500 L/day
    // Days supported:
    const daysSupported = Math.round(annualYieldLiters / 500);

    // Recommended Sizing of Storage Tank:
    // Rule of thumb for domestic tank: 5% of annual harvest or 20 days of monsoon dry spell buffer
    const recommendedTankSize = annualYieldLiters <= 0 
      ? 0 
      : Math.round(Math.min(15000, Math.max(1000, annualYieldLiters * 0.06)));

    // Ecological & Economic benefits:
    // Tanker water cost in urban areas: ~₹ 1.20 to ₹ 2.00 per Liter (approx $0.02 / L)
    // Municipal pumping energy saved: ~0.0004 kg CO₂ per Liter of local rainwater harvested
    const estimatedMoneySaved = Math.round(annualYieldLiters * 0.15); // in ₹ / currency units
    const estimatedCO2Kg = Math.round(annualYieldLiters * 0.0004);

    // Render outputs
    if (elements.yieldLiters) elements.yieldLiters.textContent = annualYieldLiters.toLocaleString() + ' Liters';
    if (elements.yieldGallons) elements.yieldGallons.textContent = annualYieldGallons.toLocaleString() + ' Gallons';
    if (elements.daysSupported) elements.daysSupported.textContent = daysSupported + ' Days';
    if (elements.tankSize) elements.tankSize.textContent = recommendedTankSize.toLocaleString() + ' L';
    if (elements.moneySaved) elements.moneySaved.textContent = '₹ ' + estimatedMoneySaved.toLocaleString();
    if (elements.co2Saved) elements.co2Saved.textContent = estimatedCO2Kg + ' kg CO₂';
  }

  window.RainwaterHarvesting = {
    init: function () {
      initElements();
      attachEvents();
      calculateRWH();
      selectStage(1);
    }
  };

})();
