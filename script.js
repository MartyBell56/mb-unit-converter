// script.js - Shared functionality with persistent theme + multi-converter support
tailwind.config = { content: ["./**/*.{html,js}"] };

let currentConverterType = 'length';

const conversionData = {
    length: {
        "nm": {factor: 1e-9}, "µm": {factor: 1e-6}, "mm": {factor: 0.001},
        "cm": {factor: 0.01}, "dm": {factor: 0.1}, "m": {factor: 1},
        "dam": {factor: 10}, "hm": {factor: 100}, "km": {factor: 1000},
        "in": {factor: 0.0254}, "ft": {factor: 0.3048}, "yd": {factor: 0.9144},
        "mi": {factor: 1609.34}, "nmi": {factor: 1852}
    },
    weight: {
        "µg": {factor: 1e-9}, "mg": {factor: 1e-6}, "g": {factor: 0.001},
        "kg": {factor: 1}, "t": {factor: 1000},
        "oz": {factor: 0.028349523125}, "lb": {factor: 0.45359237},
        "st": {factor: 6.35029318}, "ton": {factor: 907.18474}
    },
    volume: {
        "µL": {factor: 1e-6}, "mL": {factor: 0.001}, "L": {factor: 1},
        "m³": {factor: 1000},
        "fl oz": {factor: 0.0295735295625},
        "cup": {factor: 0.2365882365},
        "pt": {factor: 0.473176473},
        "qt": {factor: 0.946352946},
        "gal": {factor: 3.785411784}
    },
    temperature: {
        "°C": { toBase: (v) => v, fromBase: (v) => v },
        "°F": { toBase: (v) => (v - 32) * 5/9, fromBase: (v) => v * 9/5 + 32 },
        "K": { toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
        "°R": { toBase: (v) => (v - 491.67) * 5/9, fromBase: (v) => v * 9/5 + 491.67 }
    },
    area: {
        "mm²": {factor: 1e-6}, "cm²": {factor: 1e-4}, "m²": {factor: 1},
        "km²": {factor: 1e6}, "in²": {factor: 0.00064516}, "ft²": {factor: 0.09290304},
        "yd²": {factor: 0.83612736}, "acre": {factor: 4046.8564224}, "ha": {factor: 10000}
    },
    pressure: {
        "Pa": {factor: 1}, "kPa": {factor: 1000}, "MPa": {factor: 1e6},
        "bar": {factor: 1e5}, "atm": {factor: 101325}, "psi": {factor: 6894.757293},
        "mmHg": {factor: 133.322387415}, "inHg": {factor: 3386.38815789}, "torr": {factor: 133.322387415}
    },
    energy: {
        "J": {factor: 1}, "kJ": {factor: 1000}, "MJ": {factor: 1e6},
        "cal": {factor: 4.184}, "kcal": {factor: 4184},
        "Wh": {factor: 3600}, "kWh": {factor: 3.6e6},
        "BTU": {factor: 1055.05585262}, "ft-lbf": {factor: 1.35581794833}
    },
    power: {
        "W": {factor: 1}, "kW": {factor: 1000}, "MW": {factor: 1e6},
        "hp": {factor: 745.699871582}, "PS": {factor: 735.49875},
        "BTU/h": {factor: 0.29307107}
    },
    force: {
        "N": {factor: 1}, "kN": {factor: 1000},
        "lbf": {factor: 4.4482216152605}, "kgf": {factor: 9.80665},
        "dyn": {factor: 1e-5}, "pdl": {factor: 0.138254954376}
    },
    time: {
        "ns": {factor: 1e-9}, "µs": {factor: 1e-6}, "ms": {factor: 0.001},
        "s": {factor: 1}, "min": {factor: 60}, "h": {factor: 3600},
        "day": {factor: 86400}, "week": {factor: 604800}
    },
    speed: {
        "m/s": {factor: 1}, "km/h": {factor: 0.2777777778},
        "mph": {factor: 0.44704}, "kn": {factor: 0.5144444444},
        "ft/s": {factor: 0.3048}
    },
    radiation: {
        "Gy": {factor: 1}, "rad": {factor: 0.01},
        "Sv": {factor: 1}, "rem": {factor: 0.01}
    },
    prefixes: {
        "p": {factor: 1e-12}, "n": {factor: 1e-9}, "µ": {factor: 1e-6},
        "m": {factor: 0.001}, "": {factor: 1}, "k": {factor: 1000},
        "M": {factor: 1e6}, "G": {factor: 1e9}, "T": {factor: 1e12}
    }
};

function getCurrentConverterType() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('weight') || path.includes('mass')) return 'weight';
    if (path.includes('volume')) return 'volume';
    if (path.includes('temperature')) return 'temperature';
    if (path.includes('area')) return 'area';
    if (path.includes('pressure')) return 'pressure';
    if (path.includes('energy')) return 'energy';
    if (path.includes('power')) return 'power';
    if (path.includes('force')) return 'force';
    if (path.includes('time')) return 'time';
    if (path.includes('speed')) return 'speed';
    if (path.includes('radiation')) return 'radiation';
    if (path.includes('prefixes')) return 'prefixes';
    return 'length';
}

function populateExpressSelects() {
    const type = currentConverterType;
    const data = conversionData[type];
    if (!data) return;

    const from = document.getElementById('expr-from');
    const to = document.getElementById('expr-to');
    if (!from || !to) return;

    from.innerHTML = '';
    to.innerHTML = '';

    Object.keys(data).forEach(u => {
        from.add(new Option(u, u));
        to.add(new Option(u, u));
    });

    // Sensible defaults
    const defaults = {
        length: ["cm", "in"],
        weight: ["kg", "lb"],
        volume: ["L", "gal"],
        temperature: ["°C", "°F"],
        area: ["m²", "ft²"],
        pressure: ["kPa", "psi"],
        energy: ["kJ", "kcal"],
        power: ["kW", "hp"],
        force: ["N", "lbf"],
        time: ["s", "min"],
        speed: ["m/s", "km/h"],
        radiation: ["Gy", "rad"],
        prefixes: ["k", "M"]
    };
    if (defaults[type]) {
        from.value = defaults[type][0];
        to.value = defaults[type][1];
    }

    liveExpressConvert();
}

function liveExpressConvert() {
    const type = currentConverterType;
    const val = parseFloat(document.getElementById('expr-value')?.value) || 0;
    const from = document.getElementById('expr-from')?.value;
    const to = document.getElementById('expr-to')?.value;

    const data = conversionData[type];
    if (!data || !from || !to || !data[from] || !data[to]) return;

    let result;
    if (type === 'temperature') {
        const base = data[from].toBase(val);
        result = data[to].fromBase(base);
    } else {
        result = val * (data[from].factor / data[to].factor);
    }

    const resultEl = document.getElementById('expr-result');
    if (resultEl) {
        resultEl.value = Number.isInteger(result) ? result : result.toFixed(6);
    }
}

function swapExpress() {
    const fromInput = document.getElementById('expr-value');
    const toInput = document.getElementById('expr-result');
    const fromSelect = document.getElementById('expr-from');
    const toSelect = document.getElementById('expr-to');
    if (!fromInput || !toInput || !fromSelect || !toSelect) return;

    const tempValue = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = tempValue;

    const tempUnit = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = tempUnit;

    liveExpressConvert();
}

// Theme functions
function toggleTheme() {
    const html = document.documentElement;
    const icon = document.getElementById('theme-icon');
    const isDark = html.classList.contains('dark');

    if (isDark) {
        html.classList.remove('dark');
        html.classList.add('light');
        if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.remove('light');
        html.classList.add('dark');
        if (icon) { icon.classList.remove('fa-sun'); icon.classList.add('fa-moon'); }
        localStorage.setItem('theme', 'dark');
    }
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const html = document.documentElement;
    const icon = document.getElementById('theme-icon');

    if (savedTheme === 'light') {
        html.classList.remove('dark'); html.classList.add('light');
        if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
    } else {
        html.classList.add('dark'); html.classList.remove('light');
        if (icon) { icon.classList.add('fa-moon'); icon.classList.remove('fa-sun'); }
    }
}

// Categories - now complete
const categories = [
    {title: "Length Converter", group: "Common Converters", slug: "index"},
    {title: "Weight and Mass Converter", group: "Common Converters", slug: "weight"},
    {title: "Volume Converter", group: "Common Converters", slug: "volume"},
    {title: "Temperature Converter", group: "Common Converters", slug: "temperature"},
    {title: "Area Converter", group: "Common Converters", slug: "area"},
    {title: "Pressure Converter", group: "Common Converters", slug: "pressure"},
    {title: "Energy Converter", group: "Common Converters", slug: "energy"},
    {title: "Power Converter", group: "Common Converters", slug: "power"},
    {title: "Force Converter", group: "Common Converters", slug: "force"},
    {title: "Time Converter", group: "Common Converters", slug: "time"},
    {title: "Speed Converter", group: "Common Converters", slug: "speed"},
    {title: "Radiation-Absorbed Dose Converter", group: "Radiology Converters", slug: "radiation"},
    {title: "Prefixes Converter", group: "Other Converters", slug: "prefixes"}
];

function renderCategories() {
    const container = document.getElementById('category-grid');
    if (!container) return;
    container.innerHTML = categories.map(cat => `
        <a href="${cat.slug}.html" 
           class="converter-card block bg-zinc-900 border border-zinc-700 hover:border-teal-600 rounded-3xl p-8 group transition-all duration-200">
            <div class="text-teal-600 text-xs font-medium mb-3 tracking-widest">${cat.group}</div>
            <div class="text-2xl font-semibold tracking-tight group-hover:text-teal-600 transition-colors">${cat.title}</div>
        </a>
    `).join('');
}

window.onload = () => {
    initTheme();
    currentConverterType = getCurrentConverterType();
    populateExpressSelects();
    renderCategories();
    console.log(`%c✅ MB Unit Converter ready — ${currentConverterType.toUpperCase()} mode active`, 'color:#14b8a6; font-weight:600; font-size:13px');
};