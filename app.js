(function () {
  'use strict';

  const E = window.SevenEngine;
  if (!E) {
    console.error('Seven v1.1: движок колеса не загружен.');
    return;
  }

  const STORAGE_KEYS = Object.freeze({
    state: 'seven.v1.1.state',
    order: 'seven.v1.1.order',
    theme: 'seven.v1.1.theme',
    scatter: 'seven.v1.1.scatter'
  });
  const STATE_SCHEMA = 1;
  const ORDER_SCHEMA = 1;
  const WHEEL = Object.freeze({
    center: 300,
    radius: 259,
    labelRadius: 182,
    iconRadius: 222,
    iconScale: 1.4
  });

  /*
   * Палитры секторов и фоновые оттенки для четырёх тем.
   * Цвета и символы в концепции пока не закреплены — это художественный
   * черновик v1.1. Каждая пара main/light проверена на контраст с ink >= 4.5:1.
   */
  const THEMES = {
    minimal: {
      label: 'Минимализм',
      ambient: {
        bgA: '#f4f1ea',
        bgB: '#eae4d8',
        glowA: 'rgba(181, 139, 80, 0.24)',
        glowB: 'rgba(99, 117, 143, 0.16)',
        neutralAuraRgb: '157, 126, 78',
        auraAlpha: 0.3,
        blendA: 0.045,
        blendB: 0.12,
        sinGlowA: 0.24,
        sinGlowB: 0.12
      },
      sins: {
        pride: { main: '#5145B5', light: '#5F53C8', ink: '#fffdf8' },
        envy: { main: '#286B4D', light: '#327F5B', ink: '#fffdf8' },
        wrath: { main: '#A63E3B', light: '#B94B46', ink: '#fffdf8' },
        sloth: { main: '#3D5B74', light: '#496B87', ink: '#fffdf8' },
        greed: { main: '#7F5D13', light: '#92701F', ink: '#fffdf8' },
        gluttony: { main: '#98491E', light: '#AE5828', ink: '#fffdf8' },
        lust: { main: '#8E355B', light: '#A5436D', ink: '#fffdf8' }
      }
    },
    mystic: {
      label: 'Тёмное мистическое',
      ambient: {
        bgA: '#0d0e1c',
        bgB: '#19152d',
        glowA: 'rgba(126, 102, 242, 0.25)',
        glowB: 'rgba(227, 174, 83, 0.13)',
        neutralAuraRgb: '132, 108, 235',
        auraAlpha: 0.5,
        blendA: 0.09,
        blendB: 0.13,
        sinGlowA: 0.34,
        sinGlowB: 0.22
      },
      sins: {
        pride: { main: '#543FC5', light: '#604BD7', ink: '#fff8e8' },
        envy: { main: '#106852', light: '#157A60', ink: '#f6fff9' },
        wrath: { main: '#A62A49', light: '#BC3454', ink: '#fff7f2' },
        sloth: { main: '#325F8D', light: '#3C70A1', ink: '#f4f9ff' },
        greed: { main: '#7D5A14', light: '#906B1F', ink: '#fff9e7' },
        gluttony: { main: '#98401B', light: '#AD4D24', ink: '#fff8ed' },
        lust: { main: '#92255F', light: '#A8316F', ink: '#fff7fb' }
      }
    },
    book: {
      label: 'Старинная книга',
      ambient: {
        bgA: '#f3e5ca',
        bgB: '#e4d1ac',
        glowA: 'rgba(163, 119, 63, 0.17)',
        glowB: 'rgba(104, 75, 43, 0.12)',
        neutralAuraRgb: '139, 100, 56',
        auraAlpha: 0.28,
        blendA: 0.08,
        blendB: 0.12,
        sinGlowA: 0.18,
        sinGlowB: 0.12
      },
      sins: {
        pride: { main: '#A797B3', light: '#B7A8C2', ink: '#2a1b10' },
        envy: { main: '#97AA8E', light: '#AABB9F', ink: '#2a1b10' },
        wrath: { main: '#C38E7C', light: '#D2A08E', ink: '#2a1b10' },
        sloth: { main: '#94A7AE', light: '#A5B5BB', ink: '#2a1b10' },
        greed: { main: '#C9AA66', light: '#D8BD80', ink: '#2a1b10' },
        gluttony: { main: '#CB9F72', light: '#D9B18A', ink: '#2a1b10' },
        lust: { main: '#BA8D9E', light: '#C9A3B0', ink: '#2a1b10' }
      }
    },
    party: {
      label: 'Настольная вечеринка',
      ambient: {
        bgA: '#fff3d8',
        bgB: '#ffe3be',
        glowA: 'rgba(255, 145, 94, 0.27)',
        glowB: 'rgba(169, 140, 255, 0.22)',
        neutralAuraRgb: '255, 155, 105',
        auraAlpha: 0.36,
        blendA: 0.14,
        blendB: 0.18,
        sinGlowA: 0.38,
        sinGlowB: 0.22
      },
      sins: {
        pride: { main: '#B9A4FF', light: '#CAB9FF', ink: '#241735' },
        envy: { main: '#92DDA5', light: '#A8E8B6', ink: '#241735' },
        wrath: { main: '#FF9885', light: '#FFAD9C', ink: '#241735' },
        sloth: { main: '#A8D3EB', light: '#BDE0F3', ink: '#241735' },
        greed: { main: '#FFD35C', light: '#FFE284', ink: '#241735' },
        gluttony: { main: '#FFB869', light: '#FFC988', ink: '#241735' },
        lust: { main: '#FF9FC3', light: '#FFB8D2', ink: '#241735' }
      }
    },
    crimson: {
      label: 'Багровый постер',
      ambient: {
        bgA: '#3b0c10',
        bgB: '#1c070a',
        glowA: 'rgba(230, 172, 86, 0.25)',
        glowB: 'rgba(160, 35, 32, 0.45)',
        neutralAuraRgb: '213, 158, 86',
        auraAlpha: 0.46,
        blendA: 0.11,
        blendB: 0.12,
        sinGlowA: 0.24,
        sinGlowB: 0.16
      },
      sins: {
        pride: { main: '#5E3A8C', light: '#7047A3', ink: '#fff4de' },
        envy: { main: '#2C5E4B', light: '#39755D', ink: '#fff4de' },
        wrath: { main: '#9F2D2D', light: '#B93B37', ink: '#fff4de' },
        sloth: { main: '#3C556B', light: '#4B6A83', ink: '#fff4de' },
        greed: { main: '#805817', light: '#8D631D', ink: '#fff4de' },
        gluttony: { main: '#90421C', light: '#A95829', ink: '#fff4de' },
        lust: { main: '#78274D', light: '#92345F', ink: '#fff4de' }
      }
    }
  };

  const THEME_ORDER = Object.freeze(['minimal', 'mystic', 'book', 'party', 'crimson']);

  const ICONS = {
    crown: '<path d="M3.6 17.2 2.4 7.1l5.3 4L12 4.3l4.3 6.8 5.3-4-1.2 10.1Z"/><path d="M4.6 20.5h14.8"/><path d="M12 11.7v1.1"/>',
    eye: '<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
    flame: '<path d="M13.1 2.4c.7 3.9 5.1 5.3 5.1 10.6a6.2 6.2 0 0 1-12.4 0c0-2.6 1.3-4.6 2.7-6 .4 2 1.2 3 2.3 3.7.2-2.8.9-5.6 2.3-8.3Z"/><path d="M12 18.2c-1.5 0-2.7-1.1-2.7-2.6 0-1.3.8-2.1 1.6-2.9.7.8 3.8 1.6 3.8 2.9 0 1.5-1.2 2.6-2.7 2.6Z"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7.5 3c0 4.4 4.5 5.5 4.5 9s-4.5 4.6-4.5 9M16.5 3c0 4.4-4.5 5.5-4.5 9s4.5 4.6 4.5 9"/><path d="M9.7 18.8h4.6"/>',
    coin: '<circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="5.1"/><path d="m12 9 1.8 3-1.8 3-1.8-3Z"/>',
    goblet: '<path d="M6.4 3h11.2v5.2a5.6 5.6 0 0 1-11.2 0Z"/><path d="M12 13.8V20M8 21h8M8.2 17.1c.7 1.8 2.1 2.9 3.8 2.9s3.1-1.1 3.8-2.9"/>',
    rose: '<path d="M12 11.2c-1.6-2.7-5.5-2.5-6.4.3-.8 2.4 1.6 4.2 3.9 3.1-1 2.6 1.1 4.5 2.5 4.5s3.5-1.9 2.5-4.5c2.3 1.1 4.7-.7 3.9-3.1-.9-2.8-4.8-3-6.4-.3Z"/><path d="M12 11.2c-1.8 1.1-2.3 3.5-.7 5 1 1 2.4.9 3.2 0 1.1-1.4.6-3.7-2.5-5Z"/><path d="M12 19.4v2.2"/>'
  };

  const root = document.documentElement;
  const memoryStore = new Map();
  const mediaReducedMotion = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  const els = {
    ambient: document.getElementById('ambient'),
    ambientLayers: [document.getElementById('ambientA'), document.getElementById('ambientB')],
    ambientScatter: document.getElementById('ambientScatter'),
    themePicker: document.getElementById('themePicker'),
    themeTrigger: document.getElementById('themeTrigger'),
    themeMenu: document.getElementById('themeMenu'),
    themeLabel: document.getElementById('themeLabel'),
    wheelBox: document.getElementById('wheelBox'),
    wheelRotor: document.getElementById('wheelRotor'),
    wheelDefs: document.getElementById('wheelDefs'),
    sectorGroup: document.getElementById('sectorGroup'),
    winnerGroup: document.getElementById('winnerGroup'),
    artGroup: document.getElementById('artGroup'),
    rimDecor: document.getElementById('rimDecor'),
    hub: document.getElementById('hub'),
    hubWord: document.getElementById('hubWord'),
    spinBtn: document.getElementById('spinBtn'),
    spinLabel: document.getElementById('spinLabel'),
    newGameBtn: document.getElementById('newGameBtn'),
    dialog: document.getElementById('newGameDialog'),
    toast: document.getElementById('toast')
  };

  let settings = null;
  let preferredTheme = null;
  let currentOrder = [];
  let state = null;
  let wheelAngle = 0;
  let isSpinning = false;
  let rafId = null;
  let ambientActive = 0;
  let toastTimer = null;

  /* ---------- Storage ---------- */

  function getStorage(kind) {
    try {
      return window[kind] || null;
    } catch (error) {
      return null;
    }
  }

  function memoryKey(kind, key) {
    return kind + ':' + key;
  }

  function storageRead(kind, key) {
    const store = getStorage(kind);
    if (store) {
      try {
        const value = store.getItem(key);
        if (value !== null) return value;
      } catch (error) {
        /* Private mode or blocked storage: fall back to memory. */
      }
    }
    return memoryStore.has(memoryKey(kind, key)) ? memoryStore.get(memoryKey(kind, key)) : null;
  }

  function storageWrite(kind, key, value) {
    memoryStore.set(memoryKey(kind, key), value);
    const store = getStorage(kind);
    if (store) {
      try {
        store.setItem(key, value);
      } catch (error) {
        /* The in-memory copy still keeps the session usable. */
      }
    }
  }

  function readJSON(kind, key) {
    const raw = storageRead(kind, key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function writeJSON(kind, key, value) {
    storageWrite(kind, key, JSON.stringify(value));
  }

  function readThemePreference() {
    const stored = storageRead('localStorage', STORAGE_KEYS.theme);
    return stored && Object.prototype.hasOwnProperty.call(THEMES, stored) ? stored : null;
  }

  /* ---------- Random ---------- */

  function randomUnit() {
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        return buffer[0] / 4294967296;
      }
    } catch (error) {
      /* Use Math.random only if Web Crypto is unavailable. */
    }
    return Math.random();
  }

  /* ---------- State and order ---------- */

  function freshState() {
    return {
      schema: STATE_SCHEMA,
      angle: 0,
      hasResult: false,
      lastSinId: null,
      launchCount: 0,
      cycleRemaining: E.SIN_IDS.slice()
    };
  }

  function sanitizeState(raw) {
    const clean = freshState();
    if (!raw || typeof raw !== 'object') return clean;

    clean.cycleRemaining = E.sanitizeCycleRemaining(raw.cycleRemaining);

    const validSin = E.SIN_IDS.indexOf(raw.lastSinId) !== -1;
    const validAngle = typeof raw.angle === 'number' && Number.isFinite(raw.angle);
    if (raw.hasResult === true && validSin && validAngle) {
      clean.hasResult = true;
      clean.lastSinId = raw.lastSinId;
      clean.angle = E.normalizeAngle(raw.angle);
      clean.launchCount = Number.isInteger(raw.launchCount) && raw.launchCount > 0 ? raw.launchCount : 1;
    }
    return clean;
  }

  function saveState() {
    writeJSON('localStorage', STORAGE_KEYS.state, state);
  }

  function readSessionOrder() {
    const raw = readJSON('sessionStorage', STORAGE_KEYS.order);
    if (!raw || raw.schema !== ORDER_SCHEMA || !Array.isArray(raw.order) || raw.order.length !== E.SECTOR_COUNT) {
      return null;
    }
    const unique = new Set(raw.order);
    const valid = unique.size === E.SECTOR_COUNT && raw.order.every(function (id) {
      return E.SIN_IDS.indexOf(id) !== -1;
    });
    return valid ? raw.order.slice() : null;
  }

  function saveSessionOrder(order) {
    writeJSON('sessionStorage', STORAGE_KEYS.order, { schema: ORDER_SCHEMA, order: order });
  }

  /* ---------- Colour helpers ---------- */

  function hexToRgb(hex) {
    let value = String(hex).replace('#', '');
    if (value.length === 3) {
      value = value.split('').map(function (char) { return char + char; }).join('');
    }
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function rgbString(hex) {
    const rgb = hexToRgb(hex);
    return rgb.r + ', ' + rgb.g + ', ' + rgb.b;
  }

  function rgbaFromHex(hex, alpha) {
    const rgb = hexToRgb(hex);
    return 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + alpha + ')';
  }

  function mixHex(baseHex, accentHex, amount) {
    const base = hexToRgb(baseHex);
    const accent = hexToRgb(accentHex);
    const t = Math.max(0, Math.min(1, amount));
    const channel = function (a, b) { return Math.round(a + (b - a) * t); };
    return 'rgb(' + channel(base.r, accent.r) + ', ' + channel(base.g, accent.g) + ', ' + channel(base.b, accent.b) + ')';
  }

  /* ---------- Theme, ambient and wheel ---------- */

  function activeThemeId() {
    return preferredTheme || settings.theme;
  }

  function makeAmbient(themeId, sinId) {
    const theme = THEMES[themeId];
    const base = theme.ambient;
    let bgA = base.bgA;
    let bgB = base.bgB;
    let glowA = base.glowA;
    let glowB = base.glowB;

    if (sinId && theme.sins[sinId]) {
      const palette = theme.sins[sinId];
      bgA = mixHex(base.bgA, palette.main, base.blendA);
      bgB = mixHex(base.bgB, palette.light, base.blendB);
      glowA = rgbaFromHex(palette.main, base.sinGlowA);
      glowB = rgbaFromHex(palette.light, base.sinGlowB);
    }

    return [
      'radial-gradient(900px 720px at 78% 18%, ' + glowA + ' 0%, rgba(0, 0, 0, 0) 62%)',
      'radial-gradient(820px 700px at 12% 88%, ' + glowB + ' 0%, rgba(0, 0, 0, 0) 64%)',
      'linear-gradient(140deg, ' + bgA + ' 0%, ' + bgB + ' 100%)'
    ].join(', ');
  }

  function setAmbient(sinId, immediate) {
    if (!els.ambientLayers[0] || !els.ambientLayers[1]) return;
    const background = makeAmbient(activeThemeId(), sinId);
    if (immediate) {
      els.ambientLayers.forEach(function (layer) { layer.classList.remove('is-active'); });
      els.ambientLayers[ambientActive].style.background = background;
      els.ambientLayers[ambientActive].classList.add('is-active');
      return;
    }

    const next = 1 - ambientActive;
    els.ambientLayers[next].style.background = background;
    els.ambientLayers[next].classList.add('is-active');
    els.ambientLayers[ambientActive].classList.remove('is-active');
    ambientActive = next;
  }

  function updateAura(sinId) {
    const theme = THEMES[activeThemeId()];
    const rgb = sinId && theme.sins[sinId]
      ? rgbString(theme.sins[sinId].main)
      : theme.ambient.neutralAuraRgb;
    root.style.setProperty('--aura-rgb', rgb);
    root.dataset.sin = sinId || '';
  }

  function isReducedMotionActive() {
    const mode = settings && settings.accessibility ? settings.accessibility.reducedMotion : 'auto';
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return Boolean(mediaReducedMotion && mediaReducedMotion.matches);
  }

  function applyReducedMotion() {
    root.dataset.reducedMotion = isReducedMotionActive() ? 'true' : 'false';
  }

  function applyThemeTokens() {
    const themeId = activeThemeId();
    const theme = THEMES[themeId];
    root.dataset.theme = themeId;
    root.style.setProperty('--aura-alpha', String(theme.ambient.auraAlpha));
    els.themeLabel.textContent = theme.label;
    if (els.themeTrigger) {
      els.themeTrigger.setAttribute('aria-label', 'Тема оформления: ' + theme.label + '. Выбрать тему.');
    }
    syncThemeMenuState();
    applyReducedMotion();
  }

  function polar(radius, angleDegrees) {
    const radians = angleDegrees * Math.PI / 180;
    return {
      x: WHEEL.center + radius * Math.sin(radians),
      y: WHEEL.center - radius * Math.cos(radians)
    };
  }

  function wedgePath(radius, startAngle, endAngle) {
    const start = polar(radius, startAngle);
    const end = polar(radius, endAngle);
    return 'M ' + WHEEL.center + ' ' + WHEEL.center +
      ' L ' + start.x.toFixed(2) + ' ' + start.y.toFixed(2) +
      ' A ' + radius + ' ' + radius + ' 0 ' + (endAngle - startAngle > 180 ? 1 : 0) + ' 1 ' +
      end.x.toFixed(2) + ' ' + end.y.toFixed(2) + ' Z';
  }

  function buildWheel() {
    const theme = THEMES[activeThemeId()];
    const sectorSpan = E.SECTOR_ANGLE;
    let defs = '';
    let sectors = '';
    let art = '';

    currentOrder.forEach(function (sinId, index) {
      const sin = E.SIN_BY_ID[sinId];
      const palette = theme.sins[sinId];
      const startAngle = index * sectorSpan;
      const endAngle = (index + 1) * sectorSpan;
      const midAngle = (startAngle + endAngle) / 2;
      const labelClass = sin.name.length >= 10 ? ' sector__label--long' : '';
      const radialTransform = 'translate(300 300) rotate(' + midAngle.toFixed(4) + ') translate(0 ' +
        (-WHEEL.labelRadius) + ')';

      defs += '<linearGradient id="sector-grad-' + index + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="' + palette.main + '"></stop>' +
        '<stop offset="100%" stop-color="' + palette.light + '"></stop>' +
        '</linearGradient>';

      sectors += '<path class="sector" data-index="' + index + '" data-sin="' + sinId + '" d="' +
        wedgePath(WHEEL.radius, startAngle, endAngle) + '" fill="url(#sector-grad-' + index + ')"></path>';

      art += '<g class="sector-art" data-sin="' + sinId + '" style="color:' + palette.ink + '">' +
        '<text class="sector__label' + labelClass + '" transform="' + radialTransform + '" ' +
        'text-anchor="middle" dominant-baseline="central">' + sin.name + '</text>' +
        '<g class="sector__icon" transform="translate(300 300) rotate(' + midAngle.toFixed(4) + ') ' +
        'translate(0 ' + (-WHEEL.iconRadius) + ')' +
        ' scale(' + WHEEL.iconScale + ') translate(-12 -12)" aria-hidden="true">' +
        ICONS[sin.icon] + '</g>' +
        '</g>';
    });

    let rimDecor = '';
    for (let index = 0; index < E.SECTOR_COUNT; index += 1) {
      const dot = polar(269, index * sectorSpan);
      rimDecor += '<circle class="rim-dot" cx="' + dot.x.toFixed(2) + '" cy="' + dot.y.toFixed(2) + '" r="2.05"></circle>';
    }

    els.wheelDefs.innerHTML = defs;
    els.sectorGroup.innerHTML = sectors;
    els.artGroup.innerHTML = art;
    els.rimDecor.innerHTML = rimDecor;
    els.winnerGroup.innerHTML = '';
  }

  function showWinner(sinId) {
    const index = currentOrder.indexOf(sinId);
    if (index === -1) {
      els.winnerGroup.innerHTML = '';
      return;
    }
    const startAngle = index * E.SECTOR_ANGLE;
    const endAngle = (index + 1) * E.SECTOR_ANGLE;
    const path = wedgePath(WHEEL.radius - 1.4, startAngle, endAngle);
    els.winnerGroup.innerHTML = '<path class="winner-outline" d="' + path + '"></path>';
  }

  function fitHubWord() {
    const word = els.hubWord;
    word.style.fontSize = '';
    if (els.hub.dataset.state !== 'result' || !word.textContent) return;

    const computed = parseFloat(window.getComputedStyle(word).fontSize);
    let size = Number.isFinite(computed) ? computed : 32;
    const minimum = 10;

    for (let step = 0; step < 100 && word.scrollWidth > word.clientWidth && size > minimum; step += 1) {
      size = Math.max(minimum, size - Math.max(0.5, size * 0.04));
      word.style.fontSize = size.toFixed(2) + 'px';
    }
  }

  function applyRotation(angleDegrees) {
    els.wheelRotor.style.transform = 'rotate(' + angleDegrees + 'deg)';
  }

  /* ---------- Theme picker ---------- */

  function buildThemeMenu() {
    if (!els.themeMenu) return;
    els.themeMenu.innerHTML = THEME_ORDER.map(function (themeId) {
      const theme = THEMES[themeId];
      return '<button class="theme-option" type="button" role="menuitemradio" aria-checked="false" data-theme-id="' +
        themeId + '" tabindex="-1">' +
        '<span class="theme-option__swatch" aria-hidden="true"></span>' +
        '<span class="theme-option__label">' + theme.label + '</span>' +
        '</button>';
    }).join('');
  }

  function syncThemeMenuState() {
    if (!els.themeMenu) return;
    const active = activeThemeId();
    const options = els.themeMenu.querySelectorAll('.theme-option');
    options.forEach(function (option) {
      const selected = option.dataset.themeId === active;
      option.setAttribute('aria-checked', selected ? 'true' : 'false');
      option.tabIndex = selected ? 0 : -1;
    });
  }

  function isThemeMenuOpen() {
    return Boolean(els.themeMenu && !els.themeMenu.hidden);
  }

  function openThemeMenu(focusSelected) {
    if (!els.themeMenu || isSpinning || !els.themeTrigger || els.themeTrigger.disabled) return;
    syncThemeMenuState();
    els.themeMenu.hidden = false;
    els.themeTrigger.setAttribute('aria-expanded', 'true');
    if (focusSelected === false) return;
    const selected = els.themeMenu.querySelector('.theme-option[aria-checked="true"]') ||
      els.themeMenu.querySelector('.theme-option');
    if (selected) selected.focus();
  }

  function closeThemeMenu(returnFocus) {
    if (!isThemeMenuOpen()) return;
    els.themeMenu.hidden = true;
    els.themeTrigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) els.themeTrigger.focus();
  }

  function toggleThemeMenu() {
    if (isThemeMenuOpen()) closeThemeMenu(false);
    else openThemeMenu(true);
  }

  function setThemePreference(themeId) {
    if (!Object.prototype.hasOwnProperty.call(THEMES, themeId)) return;
    const previousTheme = activeThemeId();
    preferredTheme = themeId;
    storageWrite('localStorage', STORAGE_KEYS.theme, themeId);

    if (activeThemeId() !== previousTheme) {
      applyThemeTokens();
      buildWheel();
      if (isSpinning) {
        const sinId = state.hasResult ? state.lastSinId : null;
        updateAura(sinId);
        setAmbient(sinId, false);
      } else {
        renderSettled({ ambientImmediate: false });
      }
    } else {
      syncThemeMenuState();
    }
  }

  function focusThemeOption(options, index) {
    options.forEach(function (option) { option.tabIndex = -1; });
    options[index].tabIndex = 0;
    options[index].focus();
  }

  function handleThemeMenuKeydown(event) {
    const options = Array.prototype.slice.call(els.themeMenu.querySelectorAll('.theme-option'));
    if (options.length === 0) return;
    const current = options.indexOf(document.activeElement);
    let next = null;

    if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % options.length;
    else if (event.key === 'ArrowUp') next = current < 0 ? options.length - 1 : (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else if (event.key === 'Escape') {
      event.preventDefault();
      closeThemeMenu(true);
      return;
    }

    if (next !== null) {
      event.preventDefault();
      focusThemeOption(options, next);
    }
  }

  function handleThemeOptionClick(event) {
    const option = event.target.closest ? event.target.closest('.theme-option') : null;
    if (!option || !els.themeMenu.contains(option)) return;
    setThemePreference(option.dataset.themeId);
    closeThemeMenu(true);
  }

  /* ---------- Crimson poster: seven independent figure cutouts ---------- */

  const SCATTER_COUNT = 7;
  const SCATTER_ASPECTS = Object.freeze([
    258 / 345, 277 / 349, 276 / 348, 262 / 269, 286 / 292, 265 / 324, 273 / 260
  ]);
  let scatterSeed = null;
  let scatterResizeTimer = null;

  function scatterRng(seed) {
    let value = seed >>> 0;
    return function () {
      value = (value + 0x6D2B79F5) >>> 0;
      let t = Math.imul(value ^ (value >>> 15), value | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function scatterRange(rng, min, max) {
    return min + rng() * (max - min);
  }

  function scatterInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function shuffledScatterFigures(rng) {
    const items = [1, 2, 3, 4, 5, 6, 7];
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    return items;
  }

  function readScatterSeed() {
    const stored = readJSON('sessionStorage', STORAGE_KEYS.scatter);
    if (stored && stored.schema === 1 && Number.isFinite(stored.seed)) return stored.seed >>> 0;
    return null;
  }

  function ensureScatter(reshuffle) {
    if (!els.ambientScatter) return;
    let seed = reshuffle ? null : readScatterSeed();
    if (seed === null) {
      seed = Math.floor(randomUnit() * 4294967296) >>> 0;
      writeJSON('sessionStorage', STORAGE_KEYS.scatter, { schema: 1, seed: seed });
    }
    scatterSeed = seed;
    layoutScatter();
  }

  function reshuffleScatter() {
    ensureScatter(true);
  }

  function scheduleScatterLayout() {
    if (!els.ambientScatter || scatterSeed === null) return;
    if (scatterResizeTimer !== null) window.clearTimeout(scatterResizeTimer);
    scatterResizeTimer = window.setTimeout(function () {
      scatterResizeTimer = null;
      layoutScatter();
    }, 140);
  }

  function scatterFigureNode(figure, placement, rng) {
    const img = document.createElement('img');
    const aspect = SCATTER_ASPECTS[figure - 1];
    const h = placement.height;
    const w = h * aspect;
    img.className = 'ambient__figure ambient__figure--' + placement.depth;
    img.src = 'assets/bg/crimson/figure-' + figure + '.webp';
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.dataset.figure = String(figure);
    img.dataset.depth = placement.depth;
    img.style.setProperty('--fig-x', placement.x.toFixed(1) + 'px');
    img.style.setProperty('--fig-y', placement.y.toFixed(1) + 'px');
    img.style.setProperty('--fig-w', w.toFixed(1) + 'px');
    img.style.setProperty('--fig-h', h.toFixed(1) + 'px');
    img.style.setProperty('--fig-rot', placement.rotation.toFixed(2) + 'deg');
    img.style.setProperty('--fig-dx', scatterRange(rng, -8, 8).toFixed(1) + 'px');
    img.style.setProperty('--fig-dy', scatterRange(rng, -11, 11).toFixed(1) + 'px');
    img.style.setProperty('--fig-sway', scatterRange(rng, -2.6, 2.6).toFixed(2) + 'deg');
    const duration = scatterRange(rng, 16, 29);
    img.style.setProperty('--fig-duration', duration.toFixed(1) + 's');
    img.style.setProperty('--fig-delay', (-scatterRange(rng, 0, duration)).toFixed(1) + 's');
    img.style.setProperty('--fig-opacity', scatterRange(rng, placement.depth === 'far' ? 0.3 : 0.76, placement.depth === 'far' ? 0.46 : 0.9).toFixed(2));
    return img;
  }

  function layoutScatter() {
    const scatter = els.ambientScatter;
    if (!scatter || scatterSeed === null) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (W < 100 || H < 100) return;

    const wheel = els.wheelBox.getBoundingClientRect();
    const brandRect = document.querySelector('.brand').getBoundingClientRect();
    const newGameRect = els.newGameBtn.getBoundingClientRect();
    const spinRect = els.spinBtn.getBoundingClientRect();
    const metaEl = document.querySelector('.meta-group');
    const metaRect = metaEl ? metaEl.getBoundingClientRect() : null;
    const rng = scatterRng((scatterSeed ^ Math.imul(W, 73856093) ^ Math.imul(H, 19349663)) >>> 0);
    const edge = Math.max(10, Math.min(26, W * 0.018));
    const headerBottom = Math.max(brandRect.bottom, newGameRect.bottom);
    const topBandTop = headerBottom + 16;
    const topBandBottom = wheel.top - 8;
    const bottomBandTop = spinRect.bottom + 8;
    const bottomBandBottom = Math.min(H - edge, metaRect ? metaRect.top - 18 : H - edge);
    const topBand = topBandBottom - topBandTop;
    const bottomBand = bottomBandBottom - bottomBandTop;
    const sideSpace = Math.min(wheel.left, W - wheel.right) - edge;
    const sideTop = headerBottom + 24;
    const sideBottom = Math.min(spinRect.top - 24, H - edge);
    const sideUsable = sideBottom - sideTop;
    const sideMode = sideSpace >= 125 && sideUsable >= 185 && wheel.width < W * 0.78;

    let count;
    if (sideMode) {
      count = W >= 1200 ? scatterInt(rng, 4, 6) : scatterInt(rng, 3, 4);
    } else {
      count = scatterInt(rng, 2, 3);
    }
    count = Math.max(1, Math.min(count, SCATTER_COUNT));
    const figures = shuffledScatterFigures(rng).slice(0, count);
    const placements = [];
    let cursor = 0;

    function place(figure, x, y, height, depth) {
      if (height < 46) return false;
      const aspect = SCATTER_ASPECTS[figure - 1];
      const width = height * aspect;
      if (x + width < 6 || x > W - 6 || y + height < 6 || y > H - 6) return false;
      const rotation = scatterRange(rng, depth === 'far' ? -11 : -7.5, depth === 'far' ? 11 : 7.5);
      placements.push({ figure: figure, x: x, y: y, height: height, depth: depth, rotation: rotation });
      return true;
    }

    if (sideMode) {
      let leftCount = Math.floor(count / 2);
      let rightCount = count - leftCount;
      if (rng() < 0.5) {
        const tmp = leftCount;
        leftCount = rightCount;
        rightCount = tmp;
      }
      const sides = [{ name: 'left', count: leftCount }, { name: 'right', count: rightCount }];
      sides.forEach(function (side) {
        if (side.count <= 0) return;
        const slotHeight = sideUsable / side.count;
        for (let i = 0; i < side.count; i += 1) {
          if (cursor >= figures.length) return;
          const figure = figures[cursor];
          cursor += 1;
          const aspect = SCATTER_ASPECTS[figure - 1];
          const slotCap = Math.min(360, slotHeight * 0.96);
          let height = scatterRange(rng, Math.max(62, slotHeight * 0.66), slotCap);
          height = Math.min(height, Math.max(76, sideSpace * 1.12 / aspect));
          if (height < 62) continue;
          const width = height * aspect;
          let xMin;
          let xMax;
          if (side.name === 'left') {
            xMin = Math.max(-width * 0.12, edge - width * 0.09);
            xMax = wheel.left - width * 0.84;
          } else {
            xMin = wheel.right - width * 0.16;
            xMax = W - edge - width * 0.92;
          }
          if (xMax < xMin) xMax = xMin;
          const x = scatterRange(rng, xMin, xMax);
          const slotTop = sideTop + slotHeight * i;
          const y = slotTop + Math.max(0, slotHeight - height) * scatterRange(rng, 0.2, 0.8);
          const depth = rng() < 0.36 ? 'far' : 'near';
          place(figure, x, y, height, depth);
        }
      });
    } else {
      const topOk = topBand >= 40;
      const bottomOk = bottomBand >= 40;
      let topCount = 0;
      let bottomCount = 0;
      if (topOk && bottomOk) {
        topCount = Math.ceil(count / 2);
        bottomCount = count - topCount;
      } else if (topOk) {
        topCount = count;
      } else if (bottomOk) {
        bottomCount = count;
      }
      const bands = [
        { top: topBandTop, bottom: topBandBottom, count: topCount, anchor: 'top' },
        { top: bottomBandTop, bottom: bottomBandBottom, count: bottomCount, anchor: 'bottom' }
      ];
      bands.forEach(function (band) {
        if (band.count <= 0 || band.bottom - band.top < 40) return;
        const bh = band.bottom - band.top;
        for (let i = 0; i < band.count; i += 1) {
          if (cursor >= figures.length) return;
          const figure = figures[cursor];
          cursor += 1;
          const aspect = SCATTER_ASPECTS[figure - 1];
          const hHigh = Math.min(Math.max(bh * 1.15, 82), W < 600 ? 150 : 190);
          const hLow = Math.max(54, Math.min(hHigh, bh * 0.68));
          const height = scatterRange(rng, hLow, Math.max(hLow, hHigh));
          const width = height * aspect;
          const lane = (W - edge * 2) / band.count;
          const laneStart = edge + lane * i;
          const laneEnd = Math.min(W - edge, laneStart + lane);
          const x = scatterRange(rng, laneStart, Math.max(laneStart, laneEnd - width));
          const freeY = Math.max(0, bh - height);
          const y = band.anchor === 'top'
            ? band.top + scatterRange(rng, 0, freeY)
            : band.bottom - height - scatterRange(rng, 0, freeY);
          const depth = rng() < 0.32 ? 'far' : 'near';
          place(figure, x, y, height, depth);
        }
      });
    }

    if (placements.length >= 3) {
      const firstFar = placements.findIndex(function (p) { return p.depth === 'far'; });
      const farIndex = firstFar === -1 ? 0 : firstFar;
      placements.forEach(function (p, index) { p.depth = index === farIndex ? 'far' : 'near'; });
    }
    if (placements.length > 0 && !placements.some(function (p) { return p.depth === 'near'; })) {
      placements[placements.length - 1].depth = 'near';
    }

    scatter.textContent = '';
    // Placement order is back-to-front: distant figures first, closest last.
    placements.slice().sort(function (a, b) { return (a.depth === 'far' ? 0 : 1) - (b.depth === 'far' ? 0 : 1); })
      .forEach(function (placement) {
        scatter.appendChild(scatterFigureNode(placement.figure, placement, rng));
      });
    scatter.dataset.seed = String(scatterSeed);
    scatter.dataset.layout = W + 'x' + H + '/' + placements.length;
  }

  /* ---------- UI state ---------- */

  function syncControls() {
    const spinningNow = isSpinning;
    els.spinBtn.disabled = spinningNow;
    els.spinBtn.classList.toggle('is-spinning', spinningNow);
    els.spinBtn.setAttribute('aria-busy', spinningNow ? 'true' : 'false');
    els.spinLabel.textContent = spinningNow ? 'Колесо вращается…' : 'Запустить колесо';
    els.newGameBtn.disabled = spinningNow;
    if (els.themeTrigger) els.themeTrigger.disabled = spinningNow;
    if (spinningNow) closeThemeMenu(false);
  }

  function renderSettled(options) {
    const opts = options || {};
    const sinId = state.hasResult && state.lastSinId ? state.lastSinId : null;
    const sin = sinId ? E.SIN_BY_ID[sinId] : null;

    els.ambient.classList.remove('is-dimmed');
    els.wheelBox.classList.remove('is-spinning');

    updateAura(sinId);
    setAmbient(sinId, Boolean(opts.ambientImmediate));

    if (sin) {
      els.hub.dataset.state = 'result';
      els.hubWord.textContent = sin.name;
      fitHubWord();
      showWinner(sinId);
    } else {
      els.hub.dataset.state = 'idle';
      els.hubWord.textContent = '';
      els.winnerGroup.innerHTML = '';
    }

    root.dataset.result = sinId || '';
    syncControls();
  }

  function beginSpinVisuals() {
    els.winnerGroup.innerHTML = '';
    els.hub.dataset.state = 'spinning';
    els.hubWord.textContent = '';
    els.ambient.classList.add('is-dimmed');
    els.wheelBox.classList.add('is-spinning');
    syncControls();
  }

  /* ---------- Toast ---------- */

  function showToast(message, tone, duration) {
    if (!els.toast) return;
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.dataset.tone = tone || 'info';
    els.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, typeof duration === 'number' ? duration : 4500);
  }

  /* ---------- Settings ---------- */

  function isServedOverHttp() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function adoptSettings(values) {
    const previousTheme = settings ? activeThemeId() : null;
    settings = values;
    const themeChanged = previousTheme !== activeThemeId();
    applyThemeTokens();

    if (themeChanged) {
      buildWheel();
    }

    const sinId = state.hasResult && state.lastSinId ? state.lastSinId : null;
    if (isSpinning) {
      updateAura(sinId);
      setAmbient(sinId, false);
    } else {
      renderSettled({ ambientImmediate: false });
    }
  }

  async function reloadSettingsFromServer() {
    if (!isServedOverHttp()) return;

    try {
      const response = await window.fetch('settings.js?refresh=' + Date.now(), { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);

      const source = await response.text();
      const sandbox = {};
      const reader = new Function('window', source + '\n;return window.SEVEN_SETTINGS;');
      const raw = reader(sandbox);
      const validated = E.validateSettings(raw);
      adoptSettings(validated.values);

      if (validated.warnings.length > 0) {
        console.warn('Настройки:', validated.warnings);
        const extra = validated.warnings.length > 1
          ? ' И ещё предупреждений: ' + (validated.warnings.length - 1) + '.'
          : '';
        showToast('Настройки: ' + validated.warnings[0] + extra, 'warning', 5500);
      }
    } catch (error) {
      console.warn('Не удалось перечитать settings.js:', error);
      showToast('Не удалось перечитать settings.js — используются последние удачные настройки.', 'warning', 4500);
    }
  }

  /* ---------- Spinning ---------- */

  function animateSpin(plan, durationMs, easePower) {
    return new Promise(function (resolve) {
      const startedAt = window.performance.now();
      const from = plan.startAngle;
      const delta = plan.deltaDegrees;

      function frame(now) {
        const elapsed = Math.max(0, now - startedAt);
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, easePower);
        wheelAngle = from + delta * eased;
        applyRotation(wheelAngle);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(frame);
        } else {
          rafId = null;
          wheelAngle = E.normalizeAngle(plan.finalAngle);
          applyRotation(wheelAngle);
          resolve();
        }
      }

      rafId = window.requestAnimationFrame(frame);
    });
  }

  function finishSpin(plan) {
    state.angle = E.normalizeAngle(plan.finalAngle);
    state.hasResult = true;
    state.lastSinId = plan.targetSinId;
    state.launchCount = Math.max(1, (state.launchCount || 0) + 1);
    state.cycleRemaining = E.sanitizeCycleRemaining(plan.nextCycleRemaining);
    wheelAngle = state.angle;
    applyRotation(wheelAngle);
    saveState();
    isSpinning = false;
    renderSettled({ ambientImmediate: false });
  }

  async function handleSpinClick() {
    if (isSpinning) return;
    isSpinning = true;
    beginSpinVisuals();
    let completed = false;

    try {
      await reloadSettingsFromServer();

      const plan = E.planSpin({
        currentAngle: E.normalizeAngle(wheelAngle),
        orderIds: currentOrder,
        settings: settings,
        lastSinId: state.hasResult ? state.lastSinId : null,
        cycleRemaining: state.cycleRemaining,
        rng: randomUnit
      });

      const durationSeconds = E.pickDurationSeconds(settings.durationSeconds, randomUnit);
      const reduced = isReducedMotionActive();
      const effectiveSeconds = reduced ? Math.min(durationSeconds, 0.8) : durationSeconds;
      const durationMs = Math.max(250, effectiveSeconds * 1000);
      const easePower = E.pickEasingPower(settings.speedVariation, randomUnit);

      await animateSpin(plan, durationMs, easePower);
      finishSpin(plan);
      completed = true;
    } catch (error) {
      console.error('Не удалось выполнить вращение:', error);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      isSpinning = false;
      wheelAngle = state.angle;
      applyRotation(wheelAngle);
      buildWheel();
      renderSettled({ ambientImmediate: false });
      showToast('Не удалось выполнить вращение. Попробуйте ещё раз.', 'error', 5000);
    } finally {
      if (!completed) {
        isSpinning = false;
        syncControls();
      }
    }
  }

  /* ---------- New game ---------- */

  function startNewGame() {
    if (isSpinning) return;
    currentOrder = E.shuffle(E.SIN_IDS, randomUnit);
    saveSessionOrder(currentOrder);
    state = freshState();
    state.angle = E.angleForSinAtPointer(currentOrder, currentOrder[0]);
    wheelAngle = state.angle;
    applyRotation(wheelAngle);
    saveState();
    buildWheel();
    renderSettled({ ambientImmediate: false });
    reshuffleScatter();
    showToast('Новая игра начата: сектора перемешаны заново.', 'info', 3200);
  }

  function requestNewGame() {
    if (isSpinning) return;

    if (state.launchCount > 0) {
      if (els.dialog && typeof els.dialog.showModal === 'function') {
        els.dialog.returnValue = 'cancel';
        els.dialog.showModal();
        return;
      }
      if (window.confirm('Начать новую игру? Текущее положение и история повторов будут сброшены.')) {
        startNewGame();
      }
      return;
    }

    startNewGame();
  }

  function handleDialogClose() {
    if (els.dialog && els.dialog.returnValue === 'confirm') {
      startNewGame();
    }
  }

  function bindEvents() {
    els.spinBtn.addEventListener('click', handleSpinClick);
    els.newGameBtn.addEventListener('click', requestNewGame);
    if (els.themeTrigger && els.themeMenu) {
      els.themeTrigger.addEventListener('click', toggleThemeMenu);
      els.themeTrigger.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          openThemeMenu(true);
        } else if (event.key === 'Escape') {
          closeThemeMenu(false);
        }
      });
      els.themeMenu.addEventListener('click', handleThemeOptionClick);
      els.themeMenu.addEventListener('keydown', handleThemeMenuKeydown);
      if (els.themePicker) {
        els.themePicker.addEventListener('focusout', function () {
          window.setTimeout(function () {
            if (isThemeMenuOpen() && !els.themePicker.contains(document.activeElement)) closeThemeMenu(false);
          }, 0);
        });
      }
      document.addEventListener('pointerdown', function (event) {
        if (isThemeMenuOpen() && !els.themePicker.contains(event.target)) closeThemeMenu(false);
      });
    }
    if (els.dialog) {
      els.dialog.addEventListener('close', handleDialogClose);
      els.dialog.addEventListener('click', function (event) {
        if (event.target === els.dialog) els.dialog.close('cancel');
      });
    }

    window.addEventListener('resize', function () {
      fitHubWord();
      scheduleScatterLayout();
    });

    if (mediaReducedMotion) {
      const onMediaChange = function () { applyReducedMotion(); };
      if (typeof mediaReducedMotion.addEventListener === 'function') {
        mediaReducedMotion.addEventListener('change', onMediaChange);
      } else if (typeof mediaReducedMotion.addListener === 'function') {
        mediaReducedMotion.addListener(onMediaChange);
      }
    }
  }

  /* ---------- Initialisation ---------- */

  function init() {
    const bootSettings = E.validateSettings(window.SEVEN_SETTINGS);
    settings = bootSettings.values;
    preferredTheme = readThemePreference();
    buildThemeMenu();

    const storedOrder = readSessionOrder();
    const orderRestored = storedOrder !== null;
    if (orderRestored) {
      currentOrder = storedOrder;
    } else {
      currentOrder = E.shuffle(E.SIN_IDS, randomUnit);
      saveSessionOrder(currentOrder);
    }

    state = sanitizeState(readJSON('localStorage', STORAGE_KEYS.state));

    if (state.hasResult) {
      const resultIndex = currentOrder.indexOf(state.lastSinId);
      const angleMatches = resultIndex !== -1 && E.sectorIndexAtPointer(state.angle) === resultIndex;
      if (!orderRestored || !angleMatches) {
        state.angle = E.angleForSinAtPointer(currentOrder, state.lastSinId);
      }
    } else {
      state.angle = E.angleForSinAtPointer(currentOrder, currentOrder[0]);
    }
    saveState();

    applyThemeTokens();
    buildWheel();
    wheelAngle = state.angle;
    applyRotation(wheelAngle);
    renderSettled({ ambientImmediate: true });
    bindEvents();
    ensureScatter(false);

    if (bootSettings.warnings.length > 0) {
      console.warn('Настройки:', bootSettings.warnings);
      const extra = bootSettings.warnings.length > 1
        ? ' И ещё предупреждений: ' + (bootSettings.warnings.length - 1) + '.'
        : '';
      showToast('Настройки: ' + bootSettings.warnings[0] + extra, 'warning', 6000);
    }

    console.info('Seven v1.1 · движок и интерфейс готовы.');
  }

  init();
}());
