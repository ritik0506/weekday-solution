function solution(D, options = {}) {
  const {
    tz = 'UTC',
    rounding = 'trunc',
    allowNegative = true,
    localeNames = false,
  } = options;

  // WEEK array in order Mon → Sun
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Initialize sums
  const sumsByWeekday = Object.fromEntries(WEEK.map((k) => [k, 0]));
  const seenWeekdays = new Set();

  // Rounding 
  const ROUNDERS = {
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    trunc: (x) =>
      Math.trunc ? Math.trunc(x) : (x < 0 ? Math.ceil(x) : Math.floor(x)),
  };
  const R = ROUNDERS[rounding] || ROUNDERS.trunc;

  const parseYMD = (ymd) =>
    tz === 'UTC' ? new Date(ymd + 'T00:00:00Z') : new Date(ymd);

  // Map JS getDay() (0=Sun..6=Sat) to WEEK index (Mon=0..Sun=6)
  const getWeekdayName = (date) => WEEK[(date.getDay() + 6) % 7];

  // Validators
  const isValidDateKey = (k) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
    const y = +k.slice(0, 4);
    if (y < 1970 || y > 2100) return false;
    const d = parseYMD(k);
    return Number.isFinite(d.getTime());
  };

  const isValidValue = (v) =>
    Number.isInteger(v) && v >= -1_000_000 && v <= 1_000_000;

  // 1) Aggregate
  for (const [dateStr, val] of Object.entries(D)) {
    if (!isValidDateKey(dateStr)) throw new Error(`Invalid date: ${dateStr}`);
    if (!isValidValue(val))
      throw new Error(`Invalid value for ${dateStr}: ${val}`);

    const d = parseYMD(dateStr);
    const wd = getWeekdayName(d);
    sumsByWeekday[wd] += val;
    seenWeekdays.add(wd);
  }

  // 2) Fill missing weekdays with circular interpolation
  const result = { ...sumsByWeekday };

  const getNextKnown = (start) => {
    for (let k = 1; k <= WEEK.length; k++) {
      const idx = (start + k) % WEEK.length;
      if (seenWeekdays.has(WEEK[idx])) return { idx, val: result[WEEK[idx]] };
    }
    return null;
  };

  const getPrevKnown = (start) => {
    for (let k = 1; k <= WEEK.length; k++) {
      const idx = (start - k + WEEK.length) % WEEK.length;
      if (seenWeekdays.has(WEEK[idx])) return { idx, val: result[WEEK[idx]] };
    }
    return null;
  };

  for (let i = 0; i < WEEK.length; i++) {
    if (seenWeekdays.has(WEEK[i])) continue;

    // find start of missing run
    let start = i;
    while (i < WEEK.length && !seenWeekdays.has(WEEK[i])) i++;
    let end = i - 1;

    const missingCount = end - start + 1;
    const prev = getPrevKnown(start);
    const next = getNextKnown(end);

    if (prev && next) {
      const totalSteps = (next.idx - prev.idx + WEEK.length) % WEEK.length;
      for (let j = 1; j <= missingCount; j++) {
        const idx = (prev.idx + j) % WEEK.length;
        const interp = prev.val + ((next.val - prev.val) * j) / totalSteps;
        result[WEEK[idx]] = R(interp);
      }
    } else if (prev) {
      for (let j = 0; j < missingCount; j++) {
        const idx = (start + j) % WEEK.length;
        result[WEEK[idx]] = prev.val;
      }
    } else if (next) {
      for (let j = 0; j < missingCount; j++) {
        const idx = (start + j) % WEEK.length;
        result[WEEK[idx]] = next.val;
      }
    } else {
      for (let j = 0; j < missingCount; j++) {
        const idx = (start + j) % WEEK.length;
        result[WEEK[idx]] = 0;
      }
    }
  }

  // 3) Clamp
  for (const k of WEEK) {
    let v = result[k];
    if (!allowNegative && v < 0) v = 0;
    result[k] = Number.isInteger(v) ? v : R(v);
  }

  const ordered = {
    Mon: result.Mon | 0,
    Tue: result.Tue | 0,
    Wed: result.Wed | 0,
    Thu: result.Thu | 0,
    Fri: result.Fri | 0,
    Sat: result.Sat | 0,
    Sun: result.Sun | 0,
  };

  if (!localeNames) return ordered;

  // Localized weekday names
  const baseUTC = new Date('2021-11-01T00:00:00Z');
  const fmt = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    timeZone: tz === 'UTC' ? 'UTC' : undefined,
  });

  const localized = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseUTC.getTime() + i * 86400000);
    localized[WEEK[i]] = fmt.format(d);
  }

  return { ...ordered, _localizedWeekdays: localized };
}

module.exports = solution;
