// Çok küçük bir test düzeneği: hem tarayıcıda (tests/index.html) hem macOS jsc'de çalışır.
export const results = [];

export function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (e) {
    results.push({ name, ok: false, error: String((e && e.message) || e) });
  }
}

export function eq(actual, expected, msg = '') {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${msg} beklenen ${b}, gelen ${a}`);
}

export function ok(cond, msg = 'koşul sağlanmadı') {
  if (!cond) throw new Error(msg);
}

export function near(actual, expected, eps = 1e-3, msg = '') {
  if (Math.abs(actual - expected) > eps) throw new Error(`${msg} beklenen ≈${expected}, gelen ${actual}`);
}
