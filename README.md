# Jal Rakshana - Water Conservation & Management System
> **College CSE Final Year / Capstone Demonstration Project**  
> **Domain:** Smart Sustainable Systems, Internet of Things (IoT) & Environmental Informatics  
> **Color Aesthetic:** Clean Blue (`#0284c7`), White (`#ffffff`), and Eco Green (`#10b981`)

---

## 📌 Abstract
Water scarcity and erratic municipal water distribution are two of the most pressing urban challenges today. **Jal Rakshana** is an interactive, responsive web application and IoT simulation platform designed to empower households and municipal communities to actively monitor, conserve, and manage freshwater.

The system features:
1. **Interactive Water Footprint Calculator** comparing domestic consumption against the 135 L/person/day Bureau of Indian Standards (BIS IS:1172) and World Health Organization (WHO) benchmarks.
2. **Automated Municipal Inflow Capture & Zero-Overflow Supervisor** solving the widespread real-world issue of unannounced, late-night municipal water supply overflows.
3. **Rainwater Harvesting (RWH) Potential & Tank Sizing Engine** with regional Indian climate presets.
4. **Domestic Greywater Recycling & DIY Bio-Sand Filter Simulator** for safe non-potable reuse.
5. **Real-Time Analytics Dashboard** tracking water saved vs water used, with visual Chart.js graphs and printable water audit reports.

---

## 🚀 Quick Start Guide

### Option 1: 1-Click Launch (Recommended)
Simply double-click:
```bash
start.bat
```
*(Automatically starts the local server and launches your browser to `http://localhost:8080`)*

### Option 2: Running via PowerShell / CLI
```powershell
# Using PowerShell native HTTP server:
.\start.ps1
# Or using Node:
node server.js
```

### Option 3: Standalone Browser Opening (Zero Server Required)
You can directly double-click `index.html` in any web browser (`Google Chrome`, `Microsoft Edge`, `Firefox`). All interactive calculators, charts, simulations, and data persistence via `localStorage` work 100% offline!

---

## 🏗️ System Architecture & Technology Stack

```
Jal Rakshana Platform Architecture
┌────────────────────────────────────────────────────────┐
│                   Frontend Layer                       │
│  - HTML5 Responsive Single-Page Application (SPA)      │
│  - Custom CSS3 (Clean Blue/White/Green, Glassmorphic)  │
│  - Vanilla JavaScript (ES6+ Modular Architecture)      │
│  - Chart.js (Interactive Data Visualizations)          │
│  - Web Audio API (Synthesized IoT Alarms & Buzzers)    │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                    Backend Layer                       │
│  - Node.js Built-in HTTP Server (Zero Dependencies)    │
│  - REST API (/api/status, /api/data, /api/log)         │
│  - JSON Persistent Datastore (data/activity_logs.json) │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│            Simulated IoT & Embedded Firmware           │
│  - ESP32 Microcontroller 32-bit Architecture           │
│  - YF-S201 Hall-Effect Inflow Sensor (Municipal line)  │
│  - HC-SR04 Ultrasonic Distance Sensor (Water Level)    │
│  - 12V High-Torque Motorized Solenoid Intake Valve     │
│  - Booster Pump Relay with Dry-Run Protection Interlock│
└────────────────────────────────────────────────────────┘
```

---

## 🌟 Key Functional Modules

### 1. Water-Themed Hero Interface
- Live animated overhead tank gauge with realistic water wave and percentage markers.
- Community impact metrics ticker: Liters saved, households connected, and rainwater captured.
- Quick navigation shortcuts.

### 2. Awareness & Actionable Tips
- Filterable tips categorized into **Bathroom**, **Kitchen**, **Garden**, and **Plumbing**.
- **Daily Water-Saving Habit Tracker** with reactive score calculation (`+15L`, `+40L`, `+50L`).
- **Water Dos & Don'ts** comparison matrix.

### 3. Household Water Usage Calculator
- Sliders for family size, bathing style (Bucket vs Aerated vs Standard Shower), dual flush vs single flush toilets, washing machines, and vehicle washing.
- Real-time comparison with the **135 L/person/day BIS benchmark**.
- Dynamic doughnut breakdown chart.
- Instant "Save Calculation to My Dashboard" sync button.

### 4. Rainwater Harvesting (RWH) Sizing Engine
- Computes annual harvestable yield using the standardized formula:
  $$\text{Yield (Liters)} = \text{Roof Area}(m^2) \times \text{Rainfall}(mm) \times \text{Runoff Coeff} \times \text{Collection Efficiency}$$
- Regional presets for Bengaluru, Mumbai, Chennai, Delhi, Kolkata, Hyderabad, Pune, Jaipur, Kochi.
- Interactive 6-stage physical architecture diagram (Catchment $\rightarrow$ Conveyance $\rightarrow$ First Flush Diverter $\rightarrow$ Bio-Filter $\rightarrow$ Sump $\rightarrow$ Aquifer Recharge Pit).

### 5. Water Recycling & Safe Reuse
- Clear distinction between **Greywater** (sinks/laundry) and **Blackwater** (toilets).
- Safe Reuse Matrix for garden irrigation, floor cleaning, and toilet flushing.
- Interactive **3-Stage Bio-Sand & Activated Charcoal Filter** inspector.

### 6. Analytics Dashboard (Water Saved vs Water Used)
- Real-time KPI summary cards: Today's Used, Today's Saved, Monthly Savings, and Conservation Score.
- **7-Day Trend Chart**: Combo Bar (Consumption) + Line (Conservation).
- **Category Doughnut Chart**: Shower, Sanitation, Kitchen, Laundry, Outdoor.
- Add and record customized water conservation activities in the activity log.
- Print-ready **Water Audit Certificate** modal.

### 7. Unexpected Municipal Supply Arrival & Zero-Overflow System
Addresses a prevalent urban engineering issue:
- Inflow sensor detects unexpected municipal pressure (e.g. at 2:45 AM).
- Automated solenoid valve opens to fill sump.
- Ultrasonic level sensor cuts off valve at 95% threshold to prevent rooftop flooding.
- Passive overflow redirection routes surplus directly into deep aquifer recharge pits.
- Live IoT Simulation sandbox with interactive controls and embedded Arduino/ESP32 C++ firmware.

---

## 🎓 College CSE Viva Voce Preparation Guide (Top 10 Q&A)

### Q1: What motivated the unexpected municipal supply automation feature?
**Answer:** In many developing urban areas, municipal water is distributed intermittently at unannounced hours (frequently between 2:00 AM and 4:00 AM). Unmonitored tanks overflow for hours while residents sleep, wasting thousands of liters. Jal Rakshana's IoT system detects inflow pressure automatically, diverts water to storage, and snaps shut at 95% capacity.

### Q2: How does the Hall-Effect Flow Sensor (YF-S201) measure water volume?
**Answer:** The sensor contains a pinwheel rotor with an embedded neodymium magnet. As water rushes through, it spins the rotor. A Hall-effect sensor outputs a digital pulse for every revolution. By counting pulses over time via a microcontroller interrupt routine, flow rate in L/min is calculated:
$$\text{Flow Rate (L/min)} = \frac{\text{Pulses per Second}}{7.5}$$

### Q3: How is pump dry-run damage prevented?
**Answer:** Through a software interlock on the microcontroller: the booster pump relay will only energize if either the municipal flow sensor confirms active pressure OR the sump ultrasonic sensor detects water level $> 20\%$. If flow ceases, the pump powers down in under 2 seconds.

### Q4: Why is the first-flush diverter essential in Rainwater Harvesting?
**Answer:** The first 15–20 minutes of rain cleans the dry roof of accumulated dust, vehicle soot, and bird droppings. The first-flush diverter isolates this contaminated initial runoff so that only clear water enters the storage sump.

### Q5: What role does the "Schmutzdecke" play in the Bio-Sand filter?
**Answer:** The Schmutzdecke is a biological active layer consisting of beneficial microorganisms that develops naturally on the top 2 inches of sand. It consumes harmful pathogens, bacteria, and parasites organically without chemical chlorine.

---

## 📁 Project Directory Structure
```
Water_conservation_project/
├── index.html                  # Main responsive web application
├── css/
│   └── style.css               # Clean Blue/White/Green styles & animations
├── js/
│   ├── app.js                  # Main controller, navigation & modals
│   ├── calculator.js           # Household water usage & savings engine
│   ├── rainwater.js            # RWH sizing & architecture
│   ├── iot-simulator.js        # Unexpected municipal supply simulator
│   ├── dashboard.js            # Chart.js analytics & audit logging
│   └── chart.min.js            # Offline local Chart.js library
├── data/
│   └── activity_logs.json      # Persistent local datastore
├── server.js                   # Node.js static & REST API server
├── start.bat                   # 1-Click Windows Batch launcher
├── start.ps1                   # PowerShell launcher
└── README.md                   # Complete CSE Project Documentation & Viva Guide
```

---
**Jal Rakshana** — *Engineering Sustainable Water Solutions for a Greener Tomorrow.*
