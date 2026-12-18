(function (global) {
  'use strict';

  const SINS = Object.freeze([
    { id: 'pride', name: 'Гордыня', icon: 'crown' },
    { id: 'envy', name: 'Зависть', icon: 'eye' },
    { id: 'wrath', name: 'Гнев', icon: 'flame' },
    { id: 'sloth', name: 'Уныние', icon: 'hourglass' },
    { id: 'greed', name: 'Алчность', icon: 'coin' },
    { id: 'gluttony', name: 'Чревоугодие', icon: 'goblet' },
    { id: 'lust', name: 'Похоть', icon: 'rose' }
  ]);

  const SIN_IDS = Object.freeze(SINS.map(function (sin) { return sin.id; }));
  const SIN_BY_ID = Object.freeze(SINS.reduce(function (map, sin) {
    map[sin.id] = sin;
    return map;
  }, {}));

  const SECTOR_COUNT = 7;
  const SECTOR_ANGLE = 360 / SECTOR_COUNT;
  const EDGE_GUARD_DEGREES = 1.2;

  const THEME_IDS = Object.freeze(['minimal', 'mystic', 'book', 'party', 'crimson']);
  const DIRECTIONS = Object.freeze(['cw', 'ccw']);
  const REPEAT_MODES = Object.freeze(['equal', 'noRepeatConsecutive', 'noRepeatCycle']);
  const REDUCED_MOTION_MODES = Object.freeze(['auto', 'always', 'never']);

  const DEFAULT_SETTINGS = Object.freeze({
    theme: 'minimal',
    direction: 'cw',
    repeatMode: 'equal',
    fullTurns: 5,
    durationSeconds: Object.freeze({ min: 5, max: 6 }),
    stopSpread: 0.82,
    speedVariation: 0.18,
    sound: Object.freeze({ enabled: false, volume: 0.65 }),
    accessibility: Object.freeze({ reducedMotion: 'auto' })
  });

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function cloneDefaults() {
    return {
      theme: DEFAULT_SETTINGS.theme,
      direction: DEFAULT_SETTINGS.direction,
      repeatMode: DEFAULT_SETTINGS.repeatMode,
      fullTurns: DEFAULT_SETTINGS.fullTurns,
      durationSeconds: {
        min: DEFAULT_SETTINGS.durationSeconds.min,
        max: DEFAULT_SETTINGS.durationSeconds.max
      },
      stopSpread: DEFAULT_SETTINGS.stopSpread,
      speedVariation: DEFAULT_SETTINGS.speedVariation,
      sound: {
        enabled: DEFAULT_SETTINGS.sound.enabled,
        volume: DEFAULT_SETTINGS.sound.volume
      },
      accessibility: {
        reducedMotion: DEFAULT_SETTINGS.accessibility.reducedMotion
      }
    };
  }

  /**
   * Accepts any value and returns complete, safe settings plus human-readable warnings.
   * Missing properties are filled with defaults silently; invalid provided values warn.
   */
  function validateSettings(raw) {
    const values = cloneDefaults();
    const warnings = [];

    if (!isPlainObject(raw)) {
      warnings.push('Настройки не являются объектом — используются значения по умолчанию.');
      return { values: values, warnings: warnings };
    }

    function readEnum(key, allowed, label) {
      if (!hasOwn(raw, key)) return;
      if (typeof raw[key] === 'string' && allowed.indexOf(raw[key]) !== -1) {
        values[key] = raw[key];
      } else {
        warnings.push(label + ': недопустимое значение, используется «' + values[key] + '».');
      }
    }

    readEnum('theme', THEME_IDS, 'theme');
    readEnum('direction', DIRECTIONS, 'direction');
    readEnum('repeatMode', REPEAT_MODES, 'repeatMode');

    if (hasOwn(raw, 'fullTurns')) {
      if (Number.isInteger(raw.fullTurns) && raw.fullTurns >= 1 && raw.fullTurns <= 15) {
        values.fullTurns = raw.fullTurns;
      } else {
        warnings.push('fullTurns: нужно целое число от 1 до 15, используется 5.');
      }
    }

    if (hasOwn(raw, 'stopSpread')) {
      if (isFiniteNumber(raw.stopSpread) && raw.stopSpread >= 0.05 && raw.stopSpread <= 1) {
        values.stopSpread = raw.stopSpread;
      } else {
        warnings.push('stopSpread: нужно число от 0.05 до 1, используется 0.82.');
      }
    }

    if (hasOwn(raw, 'speedVariation')) {
      if (isFiniteNumber(raw.speedVariation) && raw.speedVariation >= 0 && raw.speedVariation <= 0.6) {
        values.speedVariation = raw.speedVariation;
      } else {
        warnings.push('speedVariation: нужно число от 0 до 0.6, используется 0.18.');
      }
    }

    if (hasOwn(raw, 'durationSeconds')) {
      if (!isPlainObject(raw.durationSeconds)) {
        warnings.push('durationSeconds: ожидается объект { min, max }, используются 5–6 секунд.');
      } else {
        const duration = raw.durationSeconds;
        let min = values.durationSeconds.min;
        let max = values.durationSeconds.max;
        let minValid = true;
        let maxValid = true;

        if (hasOwn(duration, 'min')) {
          if (isFiniteNumber(duration.min) && duration.min >= 0.5 && duration.min <= 30) {
            min = duration.min;
          } else {
            minValid = false;
            warnings.push('durationSeconds.min: нужно число от 0.5 до 30, используется 5.');
          }
        }

        if (hasOwn(duration, 'max')) {
          if (isFiniteNumber(duration.max) && duration.max >= 0.5 && duration.max <= 30) {
            max = duration.max;
          } else {
            maxValid = false;
            warnings.push('durationSeconds.max: нужно число от 0.5 до 30, используется 6.');
          }
        }

        if (minValid && maxValid && min <= max) {
          values.durationSeconds = { min: min, max: max };
        } else if (minValid && maxValid) {
          warnings.push('durationSeconds: min больше max, используются 5–6 секунд.');
        }
      }
    }

    if (hasOwn(raw, 'sound')) {
      if (!isPlainObject(raw.sound)) {
        warnings.push('sound: ожидается объект, используются значения по умолчанию.');
      } else {
        if (hasOwn(raw.sound, 'enabled')) {
          if (typeof raw.sound.enabled === 'boolean') {
            values.sound.enabled = raw.sound.enabled;
          } else {
            warnings.push('sound.enabled: ожидается true или false.');
          }
        }
        if (hasOwn(raw.sound, 'volume')) {
          if (isFiniteNumber(raw.sound.volume) && raw.sound.volume >= 0 && raw.sound.volume <= 1) {
            values.sound.volume = raw.sound.volume;
          } else {
            warnings.push('sound.volume: нужно число от 0 до 1.');
          }
        }
      }
    }

    if (hasOwn(raw, 'accessibility')) {
      if (!isPlainObject(raw.accessibility)) {
        warnings.push('accessibility: ожидается объект, используются значения по умолчанию.');
      } else if (hasOwn(raw.accessibility, 'reducedMotion')) {
        if (REDUCED_MOTION_MODES.indexOf(raw.accessibility.reducedMotion) !== -1) {
          values.accessibility.reducedMotion = raw.accessibility.reducedMotion;
        } else {
          warnings.push('accessibility.reducedMotion: доступны auto, always и never.');
        }
      }
    }

    return { values: values, warnings: warnings };
  }

  function clamp01(value) {
    if (!isFiniteNumber(value)) return 0;
    if (value <= 0) return 0;
    if (value >= 1) return 0.9999999999999999;
    return value;
  }

  function randomInt(maxExclusive, rng) {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new RangeError('maxExclusive must be a positive integer');
    }
    const source = typeof rng === 'function' ? rng : Math.random;
    return Math.min(maxExclusive - 1, Math.floor(clamp01(source()) * maxExclusive));
  }

  function shuffle(items, rng) {
    if (!Array.isArray(items)) throw new TypeError('items must be an array');
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomInt(i + 1, rng);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function normalizeAngle(degrees) {
    if (!isFiniteNumber(degrees)) return 0;
    const normalized = ((degrees % 360) + 360) % 360;
    return normalized === 0 ? 0 : normalized;
  }

  /** Returns the geometric index (0..6) of the sector under the top pointer. */
  function sectorIndexAtPointer(angleDegrees) {
    const wheelCoordinate = normalizeAngle(-normalizeAngle(angleDegrees));
    return Math.min(SECTOR_COUNT - 1, Math.floor(wheelCoordinate / SECTOR_ANGLE));
  }

  function findSinIndex(orderIds, sinId) {
    if (!Array.isArray(orderIds)) throw new TypeError('orderIds must be an array');
    const index = orderIds.indexOf(sinId);
    if (index === -1) throw new Error('Unknown sin in sector order: ' + String(sinId));
    return index;
  }

  /** Rotation angle that puts the centre of sinId directly under the top pointer. */
  function angleForSinAtPointer(orderIds, sinId) {
    const index = findSinIndex(orderIds, sinId);
    return normalizeAngle(-(index * SECTOR_ANGLE + SECTOR_ANGLE / 2));
  }

  function sanitizeCycleRemaining(value) {
    if (!Array.isArray(value) || value.length === 0) return SIN_IDS.slice();
    const seen = new Set();
    for (let i = 0; i < value.length; i += 1) {
      const id = value[i];
      if (SIN_IDS.indexOf(id) === -1 || seen.has(id)) return SIN_IDS.slice();
      seen.add(id);
    }
    return SIN_IDS.filter(function (id) { return seen.has(id); });
  }

  function removeFromCycle(cycleRemaining, sinId) {
    const remaining = cycleRemaining.filter(function (id) { return id !== sinId; });
    return remaining.length > 0 ? remaining : SIN_IDS.slice();
  }

  /**
   * Picks the target sin according to the repeat policy.
   * cycleRemaining always tracks the not-yet-seen sins of the current seven-item lap,
   * even in other modes, so switching modes mid-game stays coherent.
   */
  function selectTargetSinId(options) {
    const opts = options || {};
    const mode = REPEAT_MODES.indexOf(opts.repeatMode) !== -1 ? opts.repeatMode : 'equal';
    const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    const remaining = sanitizeCycleRemaining(opts.cycleRemaining);
    const lastSinId = SIN_IDS.indexOf(opts.lastSinId) !== -1 ? opts.lastSinId : null;
    let pool;

    if (mode === 'noRepeatConsecutive' && lastSinId !== null) {
      pool = SIN_IDS.filter(function (id) { return id !== lastSinId; });
    } else if (mode === 'noRepeatCycle') {
      pool = remaining.slice();
    } else {
      pool = SIN_IDS.slice();
    }

    const sinId = pool[randomInt(pool.length, rng)];
    return {
      sinId: sinId,
      nextCycleRemaining: removeFromCycle(remaining, sinId)
    };
  }

  function pickOffsetDegrees(stopSpread, rng) {
    const spread = isFiniteNumber(stopSpread) ? Math.max(0, Math.min(1, stopSpread)) : DEFAULT_SETTINGS.stopSpread;
    const source = typeof rng === 'function' ? rng : Math.random;
    const maxOffset = (SECTOR_ANGLE / 2 - EDGE_GUARD_DEGREES) * spread;
    return (clamp01(source()) * 2 - 1) * maxOffset;
  }

  /**
   * Computes the exact continuous rotation path for a pre-selected target sin.
   * The random extra rotation is determined by the chosen landing point in [0, 360).
   */
  function computeSpin(options) {
    const opts = options || {};
    const direction = opts.direction === 'ccw' ? 'ccw' : 'cw';
    const sign = direction === 'ccw' ? -1 : 1;
    const fullTurns = Number.isInteger(opts.fullTurns) && opts.fullTurns >= 1 ? opts.fullTurns : DEFAULT_SETTINGS.fullTurns;
    const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    const startAngle = isFiniteNumber(opts.currentAngle) ? opts.currentAngle : 0;
    const targetIndex = findSinIndex(opts.orderIds, opts.targetSinId);
    const offset = pickOffsetDegrees(opts.stopSpread, rng);
    const pointerWheelCoordinate = normalizeAngle(targetIndex * SECTOR_ANGLE + SECTOR_ANGLE / 2 + offset);
    const finalAngle = normalizeAngle(-pointerWheelCoordinate);
    const extraDegrees = normalizeAngle((finalAngle - startAngle) * sign);
    const deltaDegrees = sign * (fullTurns * 360 + extraDegrees);
    const endAngle = startAngle + deltaDegrees;

    return {
      startAngle: startAngle,
      endAngle: endAngle,
      deltaDegrees: deltaDegrees,
      finalAngle: normalizeAngle(endAngle),
      extraDegrees: extraDegrees,
      fullTurns: fullTurns,
      direction: direction,
      targetIndex: targetIndex,
      targetSinId: opts.targetSinId,
      stopOffsetDegrees: offset
    };
  }

  /** Selects the target by policy and prepares the continuous rotation path. */
  function planSpin(options) {
    const opts = options || {};
    const settings = isPlainObject(opts.settings) ? opts.settings : {};
    const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    const selection = selectTargetSinId({
      repeatMode: settings.repeatMode,
      lastSinId: opts.lastSinId,
      cycleRemaining: opts.cycleRemaining,
      rng: rng
    });
    const spin = computeSpin({
      currentAngle: opts.currentAngle,
      orderIds: opts.orderIds,
      targetSinId: selection.sinId,
      direction: settings.direction,
      fullTurns: settings.fullTurns,
      stopSpread: settings.stopSpread,
      rng: rng
    });
    spin.nextCycleRemaining = selection.nextCycleRemaining;
    return spin;
  }

  function pickDurationSeconds(durationRange, rng) {
    const source = typeof rng === 'function' ? rng : Math.random;
    const range = isPlainObject(durationRange) ? durationRange : DEFAULT_SETTINGS.durationSeconds;
    const min = isFiniteNumber(range.min) ? Math.max(0, range.min) : DEFAULT_SETTINGS.durationSeconds.min;
    const max = isFiniteNumber(range.max) ? Math.max(min, range.max) : Math.max(min, DEFAULT_SETTINGS.durationSeconds.max);
    return min + (max - min) * clamp01(source());
  }

  /** Slightly varies the deceleration curve; full turns, target and fairness are unaffected. */
  function pickEasingPower(speedVariation, rng) {
    const source = typeof rng === 'function' ? rng : Math.random;
    const variation = isFiniteNumber(speedVariation)
      ? Math.max(0, Math.min(0.6, speedVariation))
      : DEFAULT_SETTINGS.speedVariation;
    return 4.8 * (1 + (clamp01(source()) * 2 - 1) * variation * 0.55);
  }

  const api = {
    SINS: SINS,
    SIN_IDS: SIN_IDS,
    SIN_BY_ID: SIN_BY_ID,
    SECTOR_COUNT: SECTOR_COUNT,
    SECTOR_ANGLE: SECTOR_ANGLE,
    EDGE_GUARD_DEGREES: EDGE_GUARD_DEGREES,
    THEME_IDS: THEME_IDS,
    DIRECTIONS: DIRECTIONS,
    REPEAT_MODES: REPEAT_MODES,
    REDUCED_MOTION_MODES: REDUCED_MOTION_MODES,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    validateSettings: validateSettings,
    shuffle: shuffle,
    randomInt: randomInt,
    normalizeAngle: normalizeAngle,
    sectorIndexAtPointer: sectorIndexAtPointer,
    angleForSinAtPointer: angleForSinAtPointer,
    sanitizeCycleRemaining: sanitizeCycleRemaining,
    selectTargetSinId: selectTargetSinId,
    pickOffsetDegrees: pickOffsetDegrees,
    computeSpin: computeSpin,
    planSpin: planSpin,
    pickDurationSeconds: pickDurationSeconds,
    pickEasingPower: pickEasingPower
  };

  global.SevenEngine = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
}(typeof window !== 'undefined' ? window : globalThis));
