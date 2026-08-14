// 5G NR Numerology & Link Adaptation Simulator Core Logic

// 1. 3GPP Reference Data Definitions
const PRB_TABLES = {
    FR1: {
        // SCS 15 kHz (mu = 0)
        15: { 5: 25, 10: 52, 15: 79, 20: 106, 25: 133, 30: 160, 40: 216, 50: 270 },
        // SCS 30 kHz (mu = 1)
        30: { 5: 11, 10: 24, 15: 38, 20: 51, 25: 65, 30: 78, 40: 106, 50: 133, 60: 162, 80: 217, 100: 273 },
        // SCS 60 kHz (mu = 2)
        60: { 10: 11, 15: 18, 20: 24, 25: 31, 30: 38, 40: 51, 50: 65, 60: 79, 80: 107, 100: 135 }
    },
    FR2: {
        // SCS 60 kHz (mu = 2)
        60: { 50: 66, 100: 132, 200: 264 },
        // SCS 120 kHz (mu = 3)
        120: { 50: 32, 100: 66, 200: 132, 400: 264 }
    }
};

// CQI Table 1 (64-QAM) - TS 38.214 Table 5.2.2.1-2
const CQI_TABLE_1 = [
    { cqi: 0, modulation: 'out of range', rate: 0, efficiency: 0.0000, snr: -10 },
    { cqi: 1, modulation: 'QPSK', rate: 78, efficiency: 0.1523, snr: -8 },
    { cqi: 2, modulation: 'QPSK', rate: 120, efficiency: 0.2344, snr: -6 },
    { cqi: 3, modulation: 'QPSK', rate: 193, efficiency: 0.3770, snr: -4 },
    { cqi: 4, modulation: 'QPSK', rate: 308, efficiency: 0.6016, snr: -2 },
    { cqi: 5, modulation: 'QPSK', rate: 449, efficiency: 0.8770, snr: 0 },
    { cqi: 6, modulation: 'QPSK', rate: 602, efficiency: 1.1758, snr: 2 },
    { cqi: 7, modulation: '16QAM', rate: 378, efficiency: 1.4766, snr: 4 },
    { cqi: 8, modulation: '16QAM', rate: 490, efficiency: 1.9141, snr: 6 },
    { cqi: 9, modulation: '16QAM', rate: 616, efficiency: 2.4063, snr: 8 },
    { cqi: 10, modulation: '64QAM', rate: 466, efficiency: 2.7305, snr: 10 },
    { cqi: 11, modulation: '64QAM', rate: 567, efficiency: 3.3223, snr: 12 },
    { cqi: 12, modulation: '64QAM', rate: 666, efficiency: 3.9023, snr: 14 },
    { cqi: 13, modulation: '64QAM', rate: 772, efficiency: 4.5234, snr: 16 },
    { cqi: 14, modulation: '64QAM', rate: 873, efficiency: 5.1152, snr: 18 },
    { cqi: 15, modulation: '64QAM', rate: 948, efficiency: 5.5547, snr: 20 }
];

// CQI Table 2 (256-QAM) - TS 38.214 Table 5.2.2.1-3
const CQI_TABLE_2 = [
    { cqi: 0, modulation: 'out of range', rate: 0, efficiency: 0.0000, snr: -10 },
    { cqi: 1, modulation: 'QPSK', rate: 78, efficiency: 0.1523, snr: -8 },
    { cqi: 2, modulation: 'QPSK', rate: 193, efficiency: 0.3770, snr: -5 },
    { cqi: 3, modulation: 'QPSK', rate: 449, efficiency: 0.8770, snr: -2 },
    { cqi: 4, modulation: '16QAM', rate: 378, efficiency: 1.4766, snr: 2 },
    { cqi: 5, modulation: '16QAM', rate: 490, efficiency: 1.9141, snr: 5 },
    { cqi: 6, modulation: '16QAM', rate: 616, efficiency: 2.4063, snr: 8 },
    { cqi: 7, modulation: '64QAM', rate: 466, efficiency: 2.7305, snr: 11 },
    { cqi: 8, modulation: '64QAM', rate: 567, efficiency: 3.3223, snr: 13 },
    { cqi: 9, modulation: '64QAM', rate: 666, efficiency: 3.9023, snr: 15 },
    { cqi: 10, modulation: '64QAM', rate: 772, efficiency: 4.5234, snr: 17 },
    { cqi: 11, modulation: '64QAM', rate: 873, efficiency: 5.1152, snr: 19 },
    { cqi: 12, modulation: '64QAM', rate: 948, efficiency: 5.5547, snr: 21 },
    { cqi: 13, modulation: '256QAM', rate: 750, efficiency: 5.8906, snr: 23 },
    { cqi: 14, modulation: '256QAM', rate: 850, efficiency: 6.6406, snr: 25 },
    { cqi: 15, modulation: '256QAM', rate: 948, efficiency: 7.4063, snr: 27 }
];

// MCS Table 1 (64-QAM) - TS 38.214 Table 5.1.3.1-1
const MCS_TABLE_1 = [
    { mcs: 0, qm: 2, modulation: 'QPSK', rate: 120, efficiency: 0.2344 },
    { mcs: 1, qm: 2, modulation: 'QPSK', rate: 157, efficiency: 0.3066 },
    { mcs: 2, qm: 2, modulation: 'QPSK', rate: 193, efficiency: 0.3770 },
    { mcs: 3, qm: 2, modulation: 'QPSK', rate: 251, efficiency: 0.4902 },
    { mcs: 4, qm: 2, modulation: 'QPSK', rate: 308, efficiency: 0.6016 },
    { mcs: 5, qm: 2, modulation: 'QPSK', rate: 379, efficiency: 0.7402 },
    { mcs: 6, qm: 2, modulation: 'QPSK', rate: 449, efficiency: 0.8770 },
    { mcs: 7, qm: 2, modulation: 'QPSK', rate: 526, efficiency: 1.0273 },
    { mcs: 8, qm: 2, modulation: 'QPSK', rate: 602, efficiency: 1.1758 },
    { mcs: 9, qm: 2, modulation: 'QPSK', rate: 679, efficiency: 1.3262 },
    { mcs: 10, qm: 4, modulation: '16QAM', rate: 340, efficiency: 1.3281 },
    { mcs: 11, qm: 4, modulation: '16QAM', rate: 378, efficiency: 1.4766 },
    { mcs: 12, qm: 4, modulation: '16QAM', rate: 434, efficiency: 1.6953 },
    { mcs: 13, qm: 4, modulation: '16QAM', rate: 490, efficiency: 1.9141 },
    { mcs: 14, qm: 4, modulation: '16QAM', rate: 553, efficiency: 2.1602 },
    { mcs: 15, qm: 4, modulation: '16QAM', rate: 616, efficiency: 2.4063 },
    { mcs: 16, qm: 4, modulation: '16QAM', rate: 658, efficiency: 2.5703 },
    { mcs: 17, qm: 6, modulation: '64QAM', rate: 466, efficiency: 2.7305 },
    { mcs: 18, qm: 6, modulation: '64QAM', rate: 517, efficiency: 3.0293 },
    { mcs: 19, qm: 6, modulation: '64QAM', rate: 567, efficiency: 3.3223 },
    { mcs: 20, qm: 6, modulation: '64QAM', rate: 616, efficiency: 3.6094 },
    { mcs: 21, qm: 6, modulation: '64QAM', rate: 666, efficiency: 3.9023 },
    { mcs: 22, qm: 6, modulation: '64QAM', rate: 719, efficiency: 4.2129 },
    { mcs: 23, qm: 6, modulation: '64QAM', rate: 772, efficiency: 4.5234 },
    { mcs: 24, qm: 6, modulation: '64QAM', rate: 822, efficiency: 4.8164 },
    { mcs: 25, qm: 6, modulation: '64QAM', rate: 873, efficiency: 5.1152 },
    { mcs: 26, qm: 6, modulation: '64QAM', rate: 910, efficiency: 5.3320 },
    { mcs: 27, qm: 6, modulation: '64QAM', rate: 948, efficiency: 5.5547 },
    { mcs: 28, qm: 6, modulation: '64QAM', rate: 948, efficiency: 5.5547 }
];

// MCS Table 2 (256-QAM) - TS 38.214 Table 5.1.3.1-2
const MCS_TABLE_2 = [
    { mcs: 0, qm: 2, modulation: 'QPSK', rate: 120, efficiency: 0.2344 },
    { mcs: 1, qm: 2, modulation: 'QPSK', rate: 193, efficiency: 0.3770 },
    { mcs: 2, qm: 2, modulation: 'QPSK', rate: 308, efficiency: 0.6016 },
    { mcs: 3, qm: 2, modulation: 'QPSK', rate: 449, efficiency: 0.8770 },
    { mcs: 4, qm: 2, modulation: 'QPSK', rate: 602, efficiency: 1.1758 },
    { mcs: 5, qm: 4, modulation: '16QAM', rate: 378, efficiency: 1.4766 },
    { mcs: 6, qm: 4, modulation: '16QAM', rate: 434, efficiency: 1.6953 },
    { mcs: 7, qm: 4, modulation: '16QAM', rate: 490, efficiency: 1.9141 },
    { mcs: 8, qm: 4, modulation: '16QAM', rate: 553, efficiency: 2.1602 },
    { mcs: 9, qm: 4, modulation: '16QAM', rate: 616, efficiency: 2.4063 },
    { mcs: 10, qm: 4, modulation: '16QAM', rate: 658, efficiency: 2.5703 },
    { mcs: 11, qm: 6, modulation: '64QAM', rate: 466, efficiency: 2.7305 },
    { mcs: 12, qm: 6, modulation: '64QAM', rate: 517, efficiency: 3.0293 },
    { mcs: 13, qm: 6, modulation: '64QAM', rate: 567, efficiency: 3.3223 },
    { mcs: 14, qm: 6, modulation: '64QAM', rate: 616, efficiency: 3.6094 },
    { mcs: 15, qm: 6, modulation: '64QAM', rate: 666, efficiency: 3.9023 },
    { mcs: 16, qm: 6, modulation: '64QAM', rate: 719, efficiency: 4.2129 },
    { mcs: 17, qm: 6, modulation: '64QAM', rate: 772, efficiency: 4.5234 },
    { mcs: 18, qm: 6, modulation: '64QAM', rate: 822, efficiency: 4.8164 },
    { mcs: 19, qm: 6, modulation: '64QAM', rate: 873, efficiency: 5.1152 },
    { mcs: 20, qm: 8, modulation: '256QAM', rate: 682.5, efficiency: 5.3320 },
    { mcs: 21, qm: 8, modulation: '256QAM', rate: 711, efficiency: 5.5547 },
    { mcs: 22, qm: 8, modulation: '256QAM', rate: 754, efficiency: 5.8906 },
    { mcs: 23, qm: 8, modulation: '256QAM', rate: 797, efficiency: 6.2266 },
    { mcs: 24, qm: 8, modulation: '256QAM', rate: 841, efficiency: 6.5703 },
    { mcs: 25, qm: 8, modulation: '256QAM', rate: 885, efficiency: 6.9141 },
    { mcs: 26, qm: 8, modulation: '256QAM', rate: 916.5, efficiency: 7.1602 },
    { mcs: 27, qm: 8, modulation: '256QAM', rate: 948, efficiency: 7.4063 }
];

// App State
const state = {
    fr: 'FR1',
    mu: 1, // 30 kHz
    cp: 'normal',
    bw: '100', // MHz
    customBw: 100, // MHz
    direction: 'DL',
    snr: 10, // dB
    carrierFreq: 3.5, // GHz
    speed: 3, // km/h
    delaySpread: 100, // ns
    mcsTable: 'qam64',
    mimoLayers: 4,
    scalingFactor: 1.0,
    activeSubframe: 0,
    activeSlot: 0
};

// 2. DOM Elements Selection
const elements = {
    frSelect: document.getElementById('fr-select'),
    numerologySelect: document.getElementById('numerology-select'),
    cpSelect: document.getElementById('cp-select'),
    bwSelect: document.getElementById('bw-select'),
    customBwContainer: document.getElementById('custom-bw-container'),
    customBwInput: document.getElementById('custom-bw-input'),
    directionSelect: document.getElementById('direction-select'),
    
    snrSlider: document.getElementById('snr-slider'),
    snrVal: document.getElementById('snr-val'),
    carrierFreqInput: document.getElementById('carrier-freq-input'),
    speedSlider: document.getElementById('speed-slider'),
    speedVal: document.getElementById('speed-val'),
    delaySlider: document.getElementById('delay-slider'),
    delayVal: document.getElementById('delay-val'),
    
    mcsTableSelect: document.getElementById('mcs-table-select'),
    mimoLayersSelect: document.getElementById('mimo-layers-select'),
    scalingFactorSelect: document.getElementById('scaling-factor-select'),
    
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    
    // Outputs
    valScs: document.getElementById('val-scs'),
    valSlotDur: document.getElementById('val-slot-dur'),
    valSlotsFrame: document.getElementById('val-slots-frame'),
    valPrb: document.getElementById('val-prb'),
    
    tblSlotsSubframe: document.getElementById('tbl-slots-subframe'),
    tblSymbolsSlot: document.getElementById('tbl-symbols-slot'),
    tblTuTime: document.getElementById('tbl-tu-time'),
    tblTcpTime: document.getElementById('tbl-tcp-time'),
    tblSymTime: document.getElementById('tbl-sym-time'),
    tblUsableBw: document.getElementById('tbl-usable-bw'),
    tblGuardband: document.getElementById('tbl-guardband'),
    
    valDoppler: document.getElementById('val-doppler'),
    valCoherence: document.getElementById('val-coherence'),
    valLeakage: document.getElementById('val-leakage'),
    valEffSinr: document.getElementById('val-eff-sinr'),
    
    flowSnr: document.getElementById('flow-snr'),
    flowEffSinr: document.getElementById('flow-eff-sinr'),
    flowCqi: document.getElementById('flow-cqi'),
    flowMcs: document.getElementById('flow-mcs'),
    
    valDopplerHz: document.getElementById('val-doppler-hz'),
    valDopplerRatio: document.getElementById('val-doppler-ratio'),
    valDopplerSir: document.getElementById('val-doppler-sir'),
    
    valTcpUs: document.getElementById('val-tcp-us'),
    valDelayRatio: document.getElementById('val-delay-ratio'),
    valDelaySir: document.getElementById('val-delay-sir'),
    
    valPeakRate: document.getElementById('val-peak-rate'),
    valSpectralEff: document.getElementById('val-spectral-eff'),
    valTotalRe: document.getElementById('val-total-re'),
    
    thLayers: document.getElementById('th-layers'),
    thQm: document.getElementById('th-qm'),
    thCoderate: document.getElementById('th-coderate'),
    thScaling: document.getElementById('th-scaling'),
    thPrb: document.getElementById('th-prb'),
    thTsymbol: document.getElementById('th-tsymbol'),
    thOverhead: document.getElementById('th-overhead'),
    
    mcsLookupTable: document.getElementById('mcs-lookup-table').getElementsByTagName('tbody')[0],
    scsComparisonBars: document.getElementById('scs-comparison-bars'),
    mcsWarning: document.getElementById('mcs-warning'),
    lblSelectedCurveTable: document.getElementById('lbl-selected-curve-table'),
    
    frameTimelineSvg: document.getElementById('frame-timeline-svg'),
    snrMcsChartSvg: document.getElementById('snr-mcs-chart-svg')
};

// 3. UI Synchronization & Setup functions
function init() {
    setupDateTime();
    setupEventHandlers();
    syncBwOptions();
    calculateAndRender();
}

function setupDateTime() {
    // Current Local time is fixed for display as user metadata or clock
    const display = document.getElementById('time-display');
    if(display) {
        display.innerText = '2026-07-24 12:25:17';
    }
}

function setupEventHandlers() {
    // Tab switching
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            elements.tabPanels.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
            
            // Re-render SVG elements to fit dimensions if needed
            calculateAndRender();
        });
    });

    // Control Listeners
    elements.frSelect.addEventListener('change', (e) => {
        state.fr = e.target.value;
        document.getElementById('fr-indicator').innerText = state.fr === 'FR1' ? 'FR1 (Sub-6 GHz)' : 'FR2 (mmWave)';
        
        // Adjust numerologies
        syncNumerologyOptions();
        // Adjust bandwidths
        syncBwOptions();
        // Set default carrier frequency
        elements.carrierFreqInput.value = state.fr === 'FR1' ? 3.5 : 28.0;
        state.carrierFreq = parseFloat(elements.carrierFreqInput.value);
        
        calculateAndRender();
    });

    elements.numerologySelect.addEventListener('change', (e) => {
        state.mu = parseInt(e.target.value);
        
        // Extended CP only supported for mu = 2 (60 kHz)
        if (state.mu === 2) {
            elements.cpSelect.querySelector('option[value="extended"]').removeAttribute('disabled');
        } else {
            elements.cpSelect.value = 'normal';
            state.cp = 'normal';
            elements.cpSelect.querySelector('option[value="extended"]').setAttribute('disabled', 'true');
        }
        
        calculateAndRender();
    });

    elements.cpSelect.addEventListener('change', (e) => {
        state.cp = e.target.value;
        calculateAndRender();
    });

    elements.bwSelect.addEventListener('change', (e) => {
        state.bw = e.target.value;
        if (state.bw === 'custom') {
            elements.customBwContainer.style.display = 'flex';
            state.customBw = parseFloat(elements.customBwInput.value);
        } else {
            elements.customBwContainer.style.display = 'none';
        }
        calculateAndRender();
    });

    elements.customBwInput.addEventListener('input', (e) => {
        state.customBw = Math.max(1, parseFloat(e.target.value) || 20);
        calculateAndRender();
    });

    elements.directionSelect.addEventListener('change', (e) => {
        state.direction = e.target.value;
        calculateAndRender();
    });

    // Sliders
    elements.snrSlider.addEventListener('input', (e) => {
        state.snr = parseInt(e.target.value);
        elements.snrVal.innerText = `${state.snr} dB`;
        calculateAndRender();
    });

    elements.carrierFreqInput.addEventListener('change', (e) => {
        state.carrierFreq = Math.max(0.1, parseFloat(e.target.value) || 3.5);
        calculateAndRender();
    });

    elements.speedSlider.addEventListener('input', (e) => {
        state.speed = parseInt(e.target.value);
        elements.speedVal.innerText = `${state.speed} km/h`;
        calculateAndRender();
    });

    elements.delaySlider.addEventListener('input', (e) => {
        state.delaySpread = parseInt(e.target.value);
        elements.delayVal.innerText = `${state.delaySpread} ns`;
        calculateAndRender();
    });

    elements.mcsTableSelect.addEventListener('change', (e) => {
        state.mcsTable = e.target.value;
        elements.lblSelectedCurveTable.innerText = state.mcsTable === 'qam64' ? 'Table 1 (64-QAM)' : 'Table 2 (256-QAM)';
        calculateAndRender();
    });

    elements.mimoLayersSelect.addEventListener('change', (e) => {
        state.mimoLayers = parseInt(e.target.value);
        calculateAndRender();
    });

    elements.scalingFactorSelect.addEventListener('change', (e) => {
        state.scalingFactor = parseFloat(e.target.value);
        calculateAndRender();
    });
}

function syncNumerologyOptions() {
    elements.numerologySelect.innerHTML = '';
    if (state.fr === 'FR1') {
        elements.numerologySelect.innerHTML = `
            <option value="0" ${state.mu === 0 ? 'selected' : ''}>μ = 0 (15 kHz)</option>
            <option value="1" ${state.mu === 1 ? 'selected' : ''}>μ = 1 (30 kHz)</option>
            <option value="2" ${state.mu === 2 ? 'selected' : ''}>μ = 2 (60 kHz)</option>
        `;
        if (state.mu > 2) {
            state.mu = 1;
        }
    } else {
        elements.numerologySelect.innerHTML = `
            <option value="2" ${state.mu === 2 ? 'selected' : ''}>μ = 2 (60 kHz)</option>
            <option value="3" ${state.mu === 3 ? 'selected' : ''}>μ = 3 (120 kHz)</option>
        `;
        if (state.mu < 2 || state.mu > 3) {
            state.mu = 2;
        }
    }
}

function syncBwOptions() {
    elements.bwSelect.innerHTML = '';
    if (state.fr === 'FR1') {
        const bands = [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100];
        bands.forEach(b => {
            elements.bwSelect.innerHTML += `<option value="${b}" ${state.bw == b ? 'selected' : ''}>${b} MHz</option>`;
        });
        elements.bwSelect.innerHTML += `<option value="custom" ${state.bw === 'custom' ? 'selected' : ''}>Custom...</option>`;
        if (state.bw !== 'custom' && !bands.includes(parseInt(state.bw))) {
            state.bw = '20';
        }
    } else {
        const bands = [50, 100, 200, 400];
        bands.forEach(b => {
            elements.bwSelect.innerHTML += `<option value="${b}" ${state.bw == b ? 'selected' : ''}>${b} MHz</option>`;
        });
        elements.bwSelect.innerHTML += `<option value="custom" ${state.bw === 'custom' ? 'selected' : ''}>Custom...</option>`;
        if (state.bw !== 'custom' && !bands.includes(parseInt(state.bw))) {
            state.bw = '100';
        }
    }
}

// 4. Calculations Engine
function calculateAndRender() {
    // 4.1 Frame Structure Calculations
    const scs = 15 * Math.pow(2, state.mu); // kHz
    const slotsPerSubframe = Math.pow(2, state.mu);
    const slotsPerFrame = 10 * slotsPerSubframe;
    const slotDuration = 1000 / slotsPerSubframe; // μs
    
    // Symbols per slot (Normal: 14, Extended: 12)
    const symbolsPerSlot = (state.cp === 'extended' && state.mu === 2) ? 12 : 14;
    
    // OFDM useful duration Tu = 1/SCS
    const tu = 1000 / scs; // μs
    
    // Average CP duration
    // In normal CP: CP is ~7% of symbol duration.
    // mu = 0: CP = 4.69 us. Tu = 66.67 us.
    // We scale CP duration down by 2^mu.
    let tcp = 4.69 / Math.pow(2, state.mu); 
    if (state.cp === 'extended') {
        tcp = 4.17; // Only mu = 2 (60kHz) ECP supports this
    }
    const symbolDuration = tu + tcp; // μs

    // Active PRB count
    let prb = 0;
    let isSupported = true;
    let channelBw = parseFloat(state.bw === 'custom' ? state.customBw : state.bw);

    if (state.bw === 'custom') {
        // dynamic estimate of PRB (assuming ~90% efficiency, keeping guard bands)
        // Usable BW <= 0.90 * Channel BW
        const maxUsableBwKHz = channelBw * 1000 * 0.90;
        prb = Math.floor(maxUsableBwKHz / (scs * 12));
    } else {
        const bwKey = parseInt(state.bw);
        const frTable = PRB_TABLES[state.fr];
        const scsTable = frTable[scs];
        if (scsTable && scsTable[bwKey] !== undefined) {
            prb = scsTable[bwKey];
        } else {
            isSupported = false;
        }
    }

    // Calculate Usable Bandwidth and Guard Band
    let usableBw = 0;
    let guardBand = 0;
    if (isSupported && prb > 0) {
        usableBw = prb * 12 * scs / 1000; // MHz
        // Guard Band = (Channel BW - Usable BW)/2 - SCS/2 (in kHz)
        guardBand = ((channelBw - usableBw) * 1000) / 2 - (scs / 2); // kHz
    }

    // 4.2 Impairments calculations
    const speedMs = state.speed / 3.6;
    const c = 3e8; // speed of light
    const maxDoppler = (speedMs / c) * (state.carrierFreq * 1e9); // Hz
    const coherenceTime = maxDoppler > 0 ? (423 / maxDoppler) : Infinity; // ms
    
    // Doppler ICI interference power
    // P_ICI = (pi^2 / 6) * (f_d / SCS)^2
    const scsHz = scs * 1000;
    const pIci = (Math.PI * Math.PI / 6) * Math.pow(maxDoppler / scsHz, 2);
    const sirDoppler = pIci > 0 ? (-10 * Math.log10(pIci)) : 100; // dB

    // Delay spread interference power
    // CP leakage: P_ISI = 1 - exp(-Tcp / tau_ds)
    const tcpSec = tcp * 1e-6;
    const tauSec = state.delaySpread * 1e-9;
    const pIsi = 1 - Math.exp(-tcpSec / tauSec);
    const sirDelay = pIsi > 0 ? (-10 * Math.log10(pIsi)) : 100; // dB

    // Effective SINR calculation
    const snrLinear = Math.pow(10, state.snr / 10);
    const sinrEffLinear = 1 / ((1 / snrLinear) + pIci + pIsi);
    const sinrEff = 10 * Math.log10(sinrEffLinear);

    // 4.3 CQI Mapping
    const activeCqiTable = state.mcsTable === 'qam256' ? CQI_TABLE_2 : CQI_TABLE_1;
    let selectedCqi = 0;
    for (let i = 1; i < activeCqiTable.length; i++) {
        if (sinrEff >= activeCqiTable[i].snr) {
            selectedCqi = activeCqiTable[i].cqi;
        }
    }
    const cqiInfo = activeCqiTable[selectedCqi];

    // 4.4 MCS Mapping
    // Get target efficiency from the reported CQI
    const targetEff = cqiInfo.efficiency;
    const activeMcsTable = state.mcsTable === 'qam256' ? MCS_TABLE_2 : MCS_TABLE_1;
    let selectedMcs = 0;

    if (selectedCqi === 0) {
        selectedMcs = 0; // fallback to lowest MCS
    } else {
        // Find highest MCS index that has efficiency <= CQI target efficiency
        // but if it is extremely low, pick MCS 0.
        let bestMcs = 0;
        let minDiff = Infinity;
        for (let i = 0; i < activeMcsTable.length; i++) {
            const mcsEff = activeMcsTable[i].efficiency;
            if (mcsEff <= targetEff) {
                bestMcs = i;
            }
        }
        selectedMcs = bestMcs;
    }
    const mcsInfo = activeMcsTable[selectedMcs];

    // 4.5 Throughput Calculations (3GPP TS 38.306)
    // Overhead factors: 
    // FR1 DL: 0.14, FR1 UL: 0.08
    // FR2 DL: 0.18, FR2 UL: 0.10
    let overhead = 0.14;
    if (state.fr === 'FR1') {
        overhead = state.direction === 'DL' ? 0.14 : 0.08;
    } else {
        overhead = state.direction === 'DL' ? 0.18 : 0.10;
    }

    const qm = mcsInfo.qm;
    const codeRate = mcsInfo.rate / 1024;
    
    // Average OFDM symbol duration in seconds
    const ts = 1e-3 / (14 * Math.pow(2, state.mu)); 
    
    // Total Resource Elements in a single PRB slot (12 subcarriers * symbolsPerSlot)
    const rePerSlot = prb * 12 * symbolsPerSlot;

    // Peak rate formula:
    // Rate (Mbps) = 10^-6 * Layers * Qm * f * R * (12 * PRB / Ts) * (1 - OH)
    // Note: 12 * PRB / Ts represents the symbol transmission rate.
    // If PRB = 0, rate is 0.
    let peakRate = 0;
    if (isSupported && prb > 0) {
        peakRate = 1e-6 * state.mimoLayers * qm * state.scalingFactor * codeRate * (12 * prb / ts) * (1 - overhead);
    }

    // 5. Update DOM elements
    updateDOM({
        scs,
        slotDuration,
        slotsPerFrame,
        prb,
        isSupported,
        usableBw,
        guardBand,
        symbolsPerSlot,
        tu,
        tcp,
        symbolDuration,
        maxDoppler,
        coherenceTime,
        pIsi,
        sinrEff,
        selectedCqi,
        selectedMcs,
        mcsInfo,
        cqiInfo,
        sirDoppler,
        sirDelay,
        overhead,
        codeRate,
        qm,
        ts,
        rePerSlot,
        peakRate,
        channelBw
    });

    // 6. SVG Renderings
    renderFrameStructureSVG(slotsPerSubframe, symbolsPerSlot, scs, slotDuration);
    renderSNRtoMCSChart(activeMcsTable, sinrEff, selectedMcs);
}

function updateDOM(calc) {
    // Basic Specs Row
    elements.valScs.innerHTML = `${calc.scs}<span class="metric-unit">kHz</span>`;
    elements.valSlotDur.innerHTML = `${(calc.slotDuration / 1000).toFixed(3)}<span class="metric-unit">ms</span>`;
    elements.valSlotsFrame.innerHTML = `${calc.slotsPerFrame}<span class="metric-unit">slots</span>`;
    
    if (calc.isSupported && calc.prb > 0) {
        elements.valPrb.innerHTML = `${calc.prb}<span class="metric-unit">RBs</span>`;
        elements.tblUsableBw.innerHTML = `<span class="pill pill-secondary">${calc.usableBw.toFixed(2)} MHz</span>`;
        elements.tblGuardband.innerHTML = `${calc.guardBand.toFixed(1)} kHz (each side)`;
    } else {
        elements.valPrb.innerHTML = `<span style="color: var(--color-danger);">N/A</span>`;
        elements.tblUsableBw.innerHTML = `<span class="pill pill-danger">Not Supported</span>`;
        elements.tblGuardband.innerHTML = `<span class="pill pill-danger">N/A</span>`;
    }

    // Table parameters
    elements.tblSlotsSubframe.innerText = Math.pow(2, state.mu);
    elements.tblSymbolsSlot.innerText = `${calc.symbolsPerSlot} symbols (${state.cp === 'extended' ? 'Extended' : 'Normal'} CP)`;
    elements.tblTuTime.innerText = `${calc.tu.toFixed(2)} μs`;
    elements.tblTcpTime.innerText = `${calc.tcp.toFixed(2)} μs`;
    elements.tblSymTime.innerText = `${calc.symbolDuration.toFixed(2)} μs`;

    // Link Adaptation Impairments
    elements.valDoppler.innerText = `${calc.maxDoppler.toFixed(1)} Hz`;
    elements.valCoherence.innerText = calc.coherenceTime === Infinity ? '∞' : `${calc.coherenceTime.toFixed(1)} ms`;
    elements.valLeakage.innerText = `${(calc.pIsi * 100).toFixed(1)}%`;
    elements.valEffSinr.innerText = `${calc.sinrEff.toFixed(1)} dB`;
    
    // Flow Node
    elements.flowSnr.innerText = `${state.snr} dB`;
    elements.flowEffSinr.innerText = `${calc.sinrEff.toFixed(1)} dB`;
    elements.flowCqi.innerText = calc.selectedCqi === 0 ? 'Out of Range' : calc.selectedCqi;
    elements.flowMcs.innerText = calc.selectedMcs;

    // Doppler Box
    elements.valDopplerHz.innerText = `${calc.maxDoppler.toFixed(1)} Hz`;
    elements.valDopplerRatio.innerText = (calc.maxDoppler / (calc.scs * 1000)).toFixed(5);
    elements.valDopplerSir.innerText = calc.sirDoppler === 100 ? '∞ dB' : `${calc.sirDoppler.toFixed(1)} dB`;
    
    // Severity Labels
    const dopplerRatio = calc.maxDoppler / (calc.scs * 1000);
    const dopplerSev = elements.lblDopplerSeverity;
    if (dopplerRatio > 0.05) {
        dopplerSev.className = 'pill pill-danger';
        dopplerSev.innerText = 'Critical (ICI)';
    } else if (dopplerRatio > 0.01) {
        dopplerSev.className = 'pill pill-warning';
        dopplerSev.innerText = 'Moderate';
    } else {
        dopplerSev.className = 'pill pill-primary';
        dopplerSev.innerText = 'Negligible';
    }

    // Delay Box
    elements.valTcpUs.innerText = `${calc.tcp.toFixed(2)} μs`;
    const delayRatio = (state.delaySpread / (calc.tcp * 1000));
    elements.valDelayRatio.innerText = `${(delayRatio * 100).toFixed(1)}%`;
    elements.valDelaySir.innerText = calc.sirDelay === 100 ? '∞ dB' : `${calc.sirDelay.toFixed(1)} dB`;
    
    const delaySev = elements.lblDelaySeverity;
    if (delayRatio > 0.5) {
        delaySev.className = 'pill pill-danger';
        delaySev.innerText = 'Severe (ISI)';
    } else if (delayRatio > 0.2) {
        delaySev.className = 'pill pill-warning';
        delaySev.innerText = 'Moderate';
    } else {
        delaySev.className = 'pill pill-primary';
        delaySev.innerText = 'Negligible';
    }

    // Throughput Tab
    elements.valPeakRate.innerHTML = `${calc.peakRate.toFixed(2)}<span class="metric-unit">Mbps</span>`;
    elements.valSpectralEff.innerHTML = `${calc.mcsInfo.efficiency.toFixed(2)}<span class="metric-unit">bps/Hz</span>`;
    elements.valTotalRe.innerHTML = calc.isSupported ? `${calc.rePerSlot.toLocaleString()}` : '0';

    // Throughput Equation breakdown
    elements.thLayers.innerText = state.mimoLayers;
    elements.thQm.innerText = `${calc.qm} (${calc.mcsInfo.modulation})`;
    elements.thCoderate.innerText = `${(calc.codeRate * 100).toFixed(1)}% (${calc.mcsInfo.rate}/1024)`;
    elements.thScaling.innerText = state.scalingFactor;
    elements.thPrb.innerText = calc.isSupported ? `${calc.prb} RBs` : 'N/A';
    elements.thTsymbol.innerText = `${calc.ts.toExponential(3)} sec`;
    elements.thOverhead.innerText = `${(calc.overhead * 100).toFixed(0)}%`;

    // Retransmission warning index (indices 29-31 in Table 1)
    if (calc.selectedCqi === 0) {
        elements.mcsWarning.style.display = 'inline-block';
        elements.mcsWarning.innerText = 'No Coverage (Out of Range)';
    } else {
        elements.mcsWarning.style.display = 'none';
    }

    // Render tables
    renderMCSLookupTable(calc.selectedMcs);
    renderSCSComparisonTable(calc);
}

// 5. Dynamic HTML Table Generation
function renderMCSLookupTable(selectedMcs) {
    const tableBody = elements.mcsLookupTable;
    tableBody.innerHTML = '';
    const activeMcsTable = state.mcsTable === 'qam256' ? MCS_TABLE_2 : MCS_TABLE_1;

    activeMcsTable.forEach((row, index) => {
        const isSelected = row.mcs === selectedMcs;
        const tr = document.createElement('tr');
        if (isSelected) {
            tr.style.background = 'rgba(0, 242, 254, 0.08)';
            tr.style.fontWeight = '600';
            tr.style.borderLeft = '4px solid var(--color-primary)';
        }

        tr.innerHTML = `
            <td>${row.mcs}</td>
            <td><span class="pill ${row.modulation === '256QAM' ? 'pill-accent' : row.modulation === '64QAM' ? 'pill-primary' : 'pill-secondary'}">${row.modulation}</span></td>
            <td>${row.qm}</td>
            <td>${row.rate}</td>
            <td>${row.efficiency.toFixed(4)}</td>
            <td>${isSelected ? '<span class="pill pill-primary">ACTIVE</span>' : ''}</td>
        `;
        tableBody.appendChild(tr);
    });
}

function renderSCSComparisonTable(calc) {
    const container = elements.scsComparisonBars;
    container.innerHTML = '';

    const numerologies = [
        { mu: 0, label: '15 kHz (μ=0)', color: 'var(--color-secondary)' },
        { mu: 1, label: '30 kHz (μ=1)', color: 'var(--color-primary)' },
        { mu: 2, label: '60 kHz (μ=2)', color: 'var(--color-accent)' },
        { mu: 3, label: '120 kHz (μ=3)', color: '#ff7b00' }
    ];

    let maxTh = 0.1; // avoid divide by zero
    const rates = [];

    // Calculate rates for each SCS
    numerologies.forEach(n => {
        const scsVal = 15 * Math.pow(2, n.mu);
        let prbCount = 0;
        let isSupportedSCS = true;
        let testChannelBw = calc.channelBw;

        // Fetch standard PRBs or estimate
        if (state.bw === 'custom') {
            const maxUsableBwKHz = testChannelBw * 1000 * 0.90;
            prbCount = Math.floor(maxUsableBwKHz / (scsVal * 12));
        } else {
            const frTable = PRB_TABLES[state.fr];
            const scsTable = frTable[scsVal];
            if (scsTable && scsTable[testChannelBw] !== undefined) {
                prbCount = scsTable[testChannelBw];
            } else {
                isSupportedSCS = false;
            }
        }

        let th = 0;
        if (isSupportedSCS && prbCount > 0) {
            const testTs = 1e-3 / (14 * Math.pow(2, n.mu));
            th = 1e-6 * state.mimoLayers * calc.qm * state.scalingFactor * calc.codeRate * (12 * prbCount / testTs) * (1 - calc.overhead);
        }

        if (th > maxTh) maxTh = th;
        rates.push({ ...n, th, isSupported: isSupportedSCS && prbCount > 0 });
    });

    // Render bars
    rates.forEach(r => {
        const percent = r.isSupported ? (r.th / maxTh * 100) : 0;
        const displayTh = r.isSupported ? `${r.th.toFixed(1)} Mbps` : 'Unsupported BW/SCS';
        const isCurrent = r.mu === state.mu;

        container.innerHTML += `
            <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 500;">
                    <span style="${isCurrent ? 'color: var(--color-primary); font-weight: 700;' : 'color: var(--text-secondary);'}">
                        ${r.label} ${isCurrent ? '◀ Current' : ''}
                    </span>
                    <span style="font-family: var(--font-mono); font-weight: 600;">${displayTh}</span>
                </div>
                <div style="background: rgba(255,255,255,0.05); height: 10px; border-radius: 100px; overflow:hidden;">
                    <div style="background: ${r.color}; width: ${percent}%; height: 100%; border-radius:100px; box-shadow: 0 0 8px ${r.color}; transition: width 0.5s ease-in-out;"></div>
                </div>
            </div>
        `;
    });
}

// 6. Interactive SVG Timeline Frame Structure Renderer
function renderFrameStructureSVG(slotsPerSubframe, symbolsPerSlot, scs, slotDuration) {
    const svg = elements.frameTimelineSvg;
    svg.innerHTML = '';

    const width = svg.clientWidth || 800;
    const height = 280;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    // Create main frame node (10ms)
    // Width allocation:
    // Frame Bar: Y = 40 to 80
    // Subframe Bar: Y = 100 to 140
    // Slot Bar: Y = 160 to 200
    // Symbol Bar: Y = 220 to 250

    // Title / Labels
    const frameLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    frameLabel.setAttribute('x', '10');
    frameLabel.setAttribute('y', '25');
    frameLabel.setAttribute('class', 'svg-title');
    frameLabel.textContent = `5G NR Frame Structure - 10ms Radio Frame (SCS = ${scs} kHz, normal CP)`;
    svg.appendChild(frameLabel);

    // 6.1 Radio Frame Bar (10 ms)
    const frameW = width - 40;
    const drawRect = (x, y, w, h, rx, fill, stroke, id, cls) => {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', y);
        rect.setAttribute('width', w);
        rect.setAttribute('height', h);
        rect.setAttribute('rx', rx);
        rect.setAttribute('fill', fill);
        rect.setAttribute('stroke', stroke);
        rect.setAttribute('stroke-width', '1');
        if (id) rect.setAttribute('id', id);
        if (cls) rect.setAttribute('class', cls);
        rect.style.transition = 'all 0.2s';
        rect.style.cursor = 'pointer';
        return rect;
    };

    const frameRect = drawRect(20, 40, frameW, 35, 6, 'rgba(0, 242, 254, 0.08)', 'rgba(0, 242, 254, 0.3)', 'svg-frame');
    svg.appendChild(frameRect);

    const frameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    frameText.setAttribute('x', 20 + frameW/2);
    frameText.setAttribute('y', 62);
    frameText.setAttribute('class', 'svg-label');
    frameText.setAttribute('font-weight', '600');
    frameText.textContent = `Radio Frame (10 ms)`;
    svg.appendChild(frameText);

    // 6.2 Subframe segments (10 subframes of 1 ms each)
    const subframeW = frameW / 10;
    for (let i = 0; i < 10; i++) {
        const xPos = 20 + (i * subframeW);
        const isActive = i === state.activeSubframe;
        const fill = isActive ? 'rgba(79, 172, 254, 0.25)' : 'rgba(255, 255, 255, 0.02)';
        const stroke = isActive ? 'var(--color-secondary)' : 'rgba(255, 255, 255, 0.1)';
        
        const subRect = drawRect(xPos, 90, subframeW - 3, 30, 4, fill, stroke);
        subRect.addEventListener('click', () => {
            state.activeSubframe = i;
            state.activeSlot = 0;
            calculateAndRender();
        });
        svg.appendChild(subRect);

        const subText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        subText.setAttribute('x', xPos + subframeW/2);
        subText.setAttribute('y', 108);
        subText.setAttribute('class', 'svg-sub-label');
        subText.setAttribute('font-size', '8px');
        subText.textContent = `SF ${i}`;
        svg.appendChild(subText);
    }

    // 6.3 Slots segment (in the active Subframe)
    // Draw slots inside active subframe. It expands slots details
    const activeSubframeX = 20 + (state.activeSubframe * subframeW);
    // Draw visual linking lines from subframe bounds to slot section
    const lineLeft = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lineLeft.setAttribute('x1', activeSubframeX);
    lineLeft.setAttribute('y1', 120);
    lineLeft.setAttribute('x2', 20);
    lineLeft.setAttribute('y2', 145);
    lineLeft.setAttribute('stroke', 'rgba(79, 172, 254, 0.3)');
    lineLeft.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(lineLeft);

    const lineRight = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lineRight.setAttribute('x1', activeSubframeX + subframeW - 3);
    lineRight.setAttribute('y1', 120);
    lineRight.setAttribute('x2', width - 20);
    lineRight.setAttribute('y2', 145);
    lineRight.setAttribute('stroke', 'rgba(79, 172, 254, 0.3)');
    lineRight.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(lineRight);

    // Render Slots (slotsPerSubframe)
    const slotsCount = slotsPerSubframe;
    const slotW = frameW / slotsCount;
    for (let i = 0; i < slotsCount; i++) {
        const xPos = 20 + (i * slotW);
        const isActive = i === state.activeSlot;
        const fill = isActive ? 'rgba(191, 90, 242, 0.25)' : 'rgba(255, 255, 255, 0.02)';
        const stroke = isActive ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.1)';

        const slotRect = drawRect(xPos, 145, slotW - 4, 30, 4, fill, stroke);
        slotRect.addEventListener('click', () => {
            state.activeSlot = i;
            calculateAndRender();
        });
        svg.appendChild(slotRect);

        const slotText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        slotText.setAttribute('x', xPos + slotW/2);
        slotText.setAttribute('y', 164);
        slotText.setAttribute('class', 'svg-sub-label');
        slotText.textContent = `Slot ${i}`;
        svg.appendChild(slotText);
    }

    // 6.4 Symbols segment (in the active Slot)
    const activeSlotX = 20 + (state.activeSlot * slotW);
    // Draw visual linking lines from active slot to symbols section
    const lineLeft2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lineLeft2.setAttribute('x1', activeSlotX);
    lineLeft2.setAttribute('y1', 175);
    lineLeft2.setAttribute('x2', 20);
    lineLeft2.setAttribute('y2', 200);
    lineLeft2.setAttribute('stroke', 'rgba(191, 90, 242, 0.3)');
    lineLeft2.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(lineLeft2);

    const lineRight2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lineRight2.setAttribute('x1', activeSlotX + slotW - 4);
    lineRight2.setAttribute('y1', 175);
    lineRight2.setAttribute('x2', width - 20);
    lineRight2.setAttribute('y2', 200);
    lineRight2.setAttribute('stroke', 'rgba(191, 90, 242, 0.3)');
    lineRight2.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(lineRight2);

    // Render Symbols (14 symbols usually)
    const symCount = symbolsPerSlot;
    const symW = frameW / symCount;
    for (let i = 0; i < symCount; i++) {
        const xPos = 20 + (i * symW);
        // Alternate colors for symbols
        const fill = `rgba(0, 242, 254, ${0.05 + (i % 2) * 0.05})`;
        const stroke = 'rgba(0, 242, 254, 0.2)';

        const symRect = drawRect(xPos, 200, symW - 2, 40, 2, fill, stroke);
        // Hover/Tooltip interaction
        symRect.setAttribute('title', `OFDM Symbol #${i}\nDuration: ${(slotDuration/symCount).toFixed(2)} μs`);
        svg.appendChild(symRect);

        // CP boundary inside symbol
        // Draw CP box (first 7% of width approx)
        const cpWidth = (symW - 2) * 0.07;
        const cpRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        cpRect.setAttribute('x', xPos);
        cpRect.setAttribute('y', 200);
        cpRect.setAttribute('width', cpWidth);
        cpRect.setAttribute('height', 40);
        cpRect.setAttribute('fill', 'rgba(191, 90, 242, 0.4)');
        svg.appendChild(cpRect);

        const symText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        symText.setAttribute('x', xPos + symW/2);
        symText.setAttribute('y', 224);
        symText.setAttribute('class', 'svg-sub-label');
        symText.setAttribute('font-size', '8px');
        symText.textContent = `S${i}`;
        svg.appendChild(symText);
    }

    // Legend
    const legendText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendText.setAttribute('x', width - 150);
    legendText.setAttribute('y', 265);
    legendText.setAttribute('class', 'svg-sub-label');
    legendText.setAttribute('font-size', '8px');
    legendText.textContent = '■ CP  ■ Useful Symbol';
    svg.appendChild(legendText);
}

// 7. Interactive SVG Line Graph (SNR vs MCS mapping)
function renderSNRtoMCSChart(activeMcsTable, activeSinr, selectedMcs) {
    const svg = elements.snrMcsChartSvg;
    svg.innerHTML = '';

    const width = svg.clientWidth || 700;
    const height = 300;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const padding = { top: 20, right: 30, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // SNR range: -15 to 30 dB
    const minSNR = -15;
    const maxSNR = 30;
    // MCS range: 0 to 28
    const maxMCS = 28;

    // Helper functions for coordinate translation
    const getX = (snr) => padding.left + ((snr - minSNR) / (maxSNR - minSNR)) * chartW;
    const getY = (mcs) => padding.top + (1 - (mcs / maxMCS)) * chartH;

    // Draw Grid Lines (X-axis ticks / vertical lines)
    const snrSteps = [-15, -10, -5, 0, 5, 10, 15, 20, 25, 30];
    snrSteps.forEach(snr => {
        const x = getX(snr);
        
        // Grid Line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x);
        line.setAttribute('y1', padding.top);
        line.setAttribute('x2', x);
        line.setAttribute('y2', padding.top + chartH);
        line.setAttribute('stroke', 'rgba(255,255,255,0.03)');
        svg.appendChild(line);

        // Text
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', padding.top + chartH + 18);
        text.setAttribute('fill', 'var(--text-muted)');
        text.setAttribute('font-size', '9px');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = `${snr}dB`;
        svg.appendChild(text);
    });

    // Draw Grid Lines (Y-axis ticks / horizontal lines)
    const mcsSteps = [0, 5, 10, 15, 20, 25, 28];
    mcsSteps.forEach(mcs => {
        const y = getY(mcs);

        // Grid Line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', padding.left);
        line.setAttribute('y1', y);
        line.setAttribute('x2', padding.left + chartW);
        line.setAttribute('y2', y);
        line.setAttribute('stroke', 'rgba(255,255,255,0.03)');
        svg.appendChild(line);

        // Text
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', padding.left - 10);
        text.setAttribute('y', y + 3);
        text.setAttribute('fill', 'var(--text-muted)');
        text.setAttribute('font-size', '9px');
        text.setAttribute('text-anchor', 'end');
        text.textContent = `MCS ${mcs}`;
        svg.appendChild(text);
    });

    // Create curve points (using CQI thresholds to estimate intermediate points)
    // For curve visualization: We map every integer SNR in [-15, 30] to its MCS
    const points = [];
    const activeCQITable = state.mcsTable === 'qam256' ? CQI_TABLE_2 : CQI_TABLE_1;

    for (let testSnr = minSNR; testSnr <= maxSNR; testSnr += 1) {
        // Map SNR to CQI
        let cqi = 0;
        for (let i = 1; i < activeCQITable.length; i++) {
            if (testSnr >= activeCQITable[i].snr) {
                cqi = activeCQITable[i].cqi;
            }
        }
        
        // Map CQI efficiency to MCS
        const targetEff = activeCQITable[cqi].efficiency;
        let testMcs = 0;
        for (let i = 0; i < activeMcsTable.length; i++) {
            if (activeMcsTable[i].efficiency <= targetEff) {
                testMcs = activeMcsTable[i].mcs;
            }
        }
        points.push({ snr: testSnr, mcs: testMcs });
    }

    // Draw the curve path
    let pathString = `M ${getX(points[0].snr)} ${getY(points[0].mcs)}`;
    for (let i = 1; i < points.length; i++) {
        pathString += ` L ${getX(points[i].snr)} ${getY(points[i].mcs)}`;
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathString);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'rgba(0, 242, 254, 0.4)');
    path.setAttribute('stroke-width', '2.5');
    svg.appendChild(path);

    // Draw axes lines
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', padding.left);
    xAxis.setAttribute('y1', padding.top + chartH);
    xAxis.setAttribute('x2', padding.left + chartW);
    xAxis.setAttribute('y2', padding.top + chartH);
    xAxis.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', padding.left);
    yAxis.setAttribute('y1', padding.top);
    yAxis.setAttribute('x2', padding.left);
    yAxis.setAttribute('y2', padding.top + chartH);
    yAxis.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    svg.appendChild(yAxis);

    // Draw active point
    const currentX = getX(activeSinr);
    const currentY = getY(selectedMcs);

    // Highlight vertical/horizontal lines to axes for current SNR/MCS
    const activeVLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    activeVLine.setAttribute('x1', currentX);
    activeVLine.setAttribute('y1', currentY);
    activeVLine.setAttribute('x2', currentX);
    activeVLine.setAttribute('y2', padding.top + chartH);
    activeVLine.setAttribute('stroke', 'rgba(191, 90, 242, 0.4)');
    activeVLine.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(activeVLine);

    const activeHLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    activeHLine.setAttribute('x1', padding.left);
    activeHLine.setAttribute('y1', currentY);
    activeHLine.setAttribute('x2', currentX);
    activeHLine.setAttribute('y2', currentY);
    activeHLine.setAttribute('stroke', 'rgba(191, 90, 242, 0.4)');
    activeHLine.setAttribute('stroke-dasharray', '3,3');
    svg.appendChild(activeHLine);

    // Draw the dot
    const dotGlow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dotGlow.setAttribute('cx', currentX);
    dotGlow.setAttribute('cy', currentY);
    dotGlow.setAttribute('r', '8');
    dotGlow.setAttribute('fill', 'var(--color-accent)');
    dotGlow.setAttribute('opacity', '0.4');
    svg.appendChild(dotGlow);

    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', currentX);
    dot.setAttribute('cy', currentY);
    dot.setAttribute('r', '4');
    dot.setAttribute('fill', 'var(--color-primary)');
    svg.appendChild(dot);

    // Label for current point
    const activeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    activeLabel.setAttribute('x', currentX + 10);
    activeLabel.setAttribute('y', currentY - 10);
    activeLabel.setAttribute('fill', '#ffffff');
    activeLabel.setAttribute('font-size', '9px');
    activeLabel.setAttribute('font-weight', '600');
    activeLabel.textContent = `SINR ${activeSinr.toFixed(1)} dB -> MCS ${selectedMcs}`;
    svg.appendChild(activeLabel);
}

// Window resizing
window.addEventListener('resize', () => {
    // Re-render graphs to scale properly
    calculateAndRender();
});

// Run Init
window.addEventListener('DOMContentLoaded', init);
