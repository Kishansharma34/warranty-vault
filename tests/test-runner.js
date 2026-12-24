// Chhota sa test runner: describe / test / expect
const groups = [];
let current = null;

export function describe(name, fn) {
  current = { name, tests: [] };
  groups.push(current);
  fn();
}

export function test(name, fn) {
  try {
    fn();
    current.tests.push({ name, ok: true });
  } catch (err) {
    current.tests.push({ name, ok: false, error: err.message });
  }
}

export function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    toBeTruthy() {
      if (!actual) throw new Error(`Expected truthy, got ${JSON.stringify(actual)}`);
    },
    toBeFalsy() {
      if (actual) throw new Error(`Expected falsy, got ${JSON.stringify(actual)}`);
    },
  };
}

export function renderResults() {
  const list = document.getElementById("results");
  let pass = 0;
  let fail = 0;

  groups.forEach((group) => {
    const h = document.createElement("h2");
    h.textContent = group.name;
    list.appendChild(h);

    group.tests.forEach((t) => {
      const li = document.createElement("li");
      li.className = t.ok ? "pass" : "fail";
      li.textContent = (t.ok ? "✅ " : "❌ ") + t.name + (t.ok ? "" : "  →  " + t.error);
      list.appendChild(li);
      t.ok ? pass++ : fail++;
    });
  });

  const summary = document.getElementById("summary");
  summary.textContent = `${pass} passed, ${fail} failed`;
  summary.className = fail ? "fail" : "pass";
}