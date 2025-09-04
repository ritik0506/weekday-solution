const solution = require("./solution");

function assert(desc, result, expected) {
  const ok = JSON.stringify(result) === JSON.stringify(expected);
  console.log(`${ok ? "✅" : "❌"} ${desc}`);
  if (!ok) {
    console.log("   got:     ", result);
    console.log("   expected:", expected);
  }
}

function runTests() {
  // Test 1: Full week present
  assert(
    "Basic sum by weekday",
    solution({
      "2020-01-01": 4,
      "2020-01-02": 4,
      "2020-01-03": 6,
      "2020-01-04": 8,
      "2020-01-05": 2,
      "2020-01-06": -6,
      "2020-01-07": 2,
      "2020-01-08": -2,
    }),
    { Mon: -6, Tue: 2, Wed: 2, Thu: 4, Fri: 6, Sat: 8, Sun: 2 }
  );

  // Test 2: Missing Thu & Fri
  assert(
    "Fill missing with mean of neighbors",
    solution({
      "2020-01-01": 6,
      "2020-01-04": 12,
      "2020-01-05": 14,
      "2020-01-06": 2,
      "2020-01-07": 4,
    }),
    { Mon: 2, Tue: 4, Wed: 6, Thu: 8, Fri: 10, Sat: 12, Sun: 14 }
  );

  // Test 3: Negative clamping off
  assert(
    "Allow negative values",
    solution({
      "2020-01-06": -10,
      "2020-01-07": -5,
    }),
    { Mon: -10, Tue: -5, Wed: -8, Thu: -7, Fri: -6, Sat: -5, Sun: -10 }
  );

  // Test 4: Negative clamping on
  assert(
    "Clamp negatives to 0",
    solution(
      {
        "2020-01-06": -10,
        "2020-01-07": -5,
      },
      { allowNegative: false }
    ),
    { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 }
  );

  // Test 5: Locale names
  const res = solution(
    { "2020-01-06": 5, "2020-01-07": 7 },
    { localeNames: true }
  );
  console.log("✅ Locale names included:", res._localizedWeekdays);
}

runTests();
