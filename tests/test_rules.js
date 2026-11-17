// Run with: node tests/test_rules.js
const R = require("../js/rules.js");
let pass = 0, fail = 0;
function t(name, input, expectAction, expectRule) {
  const out = R.advise(input);
  const ok = out.ok && out.action === expectAction && (!expectRule || out.ruleId === expectRule);
  console.log((ok ? "PASS" : "FAIL") + "  " + name + "  -> " + (out.ok ? out.action + " (" + out.ruleId + ")" : out.errors.join("; ")));
  ok ? pass++ : fail++;
}
function bad(name, input) {
  const out = R.advise(input);
  const ok = !out.ok;
  console.log((ok ? "PASS" : "FAIL") + "  " + name + "  -> " + (out.ok ? "accepted" : "rejected"));
  ok ? pass++ : fail++;
}
t("TC01 new phone, works",            {device:"smartphone", age:1,   condition:"good"},  "resell",  "R03");
t("TC02 mid-age laptop, works",       {device:"laptop",     age:4,   condition:"good"},  "resell",  "R04");
t("TC03 old laptop, works",           {device:"laptop",     age:8,   condition:"good"},  "donate",  "R05");
t("TC04 young tablet, minor issue",   {device:"tablet",     age:1,   condition:"minor"}, "repair",  "R06");
t("TC05 old desktop, minor issue",    {device:"desktop",    age:10,  condition:"minor"}, "recycle", "R07");
t("TC06 young phone, faulty",         {device:"smartphone", age:1,   condition:"major"}, "repair",  "R08");
t("TC07 mid TV, faulty",              {device:"tv",         age:6,   condition:"major"}, "repair",  "R09");
t("TC08 old phone, dead",             {device:"smartphone", age:7,   condition:"major"}, "recycle", "R10");
t("TC09 printer, faulty",             {device:"printer",    age:2,   condition:"major"}, "recycle", "R11");
t("TC10 charger, works",              {device:"accessory",  age:1,   condition:"good"},  "donate",  "R12");
t("TC11 swollen battery overrides",   {device:"smartphone", age:1,   condition:"hazard", warranty:"yes"}, "recycle", "R01");
t("TC12 warranty, faulty laptop",     {device:"laptop",     age:2,   condition:"major",  warranty:"yes"}, "repair",  "R02");
t("TC13 power bank hazard",           {device:"powerbank",  age:2,   condition:"hazard"}, "recycle", "R01");
t("TC14 boundary: age = lifespan",    {device:"smartphone", age:4,   condition:"good"},  "resell",  "R04");
t("TC15 boundary: just over lifespan",{device:"smartphone", age:4.1, condition:"good"},  "donate",  "R05");
bad("TC16 negative age rejected",     {device:"laptop", age:-1, condition:"good"});
bad("TC17 missing device rejected",   {age:2, condition:"good"});
bad("TC18 non-numeric age rejected",  {device:"laptop", age:"abc", condition:"good"});

// ---- Added edge cases and new device types ----
t("TC20 age 0 is accepted (brand new)",        {device:"laptop",     age:0,    condition:"good"},  "resell",  "R03");
t("TC21 age 30 is accepted (upper limit)",     {device:"tv",         age:30,   condition:"good"},  "donate",  "R05");
bad("TC22 age 30.1 rejected",                  {device:"tv", age:30.1, condition:"good"});
bad("TC23 empty age rejected",                 {device:"tv", age:"", condition:"good"});
bad("TC24 unknown condition rejected",         {device:"tv", age:2, condition:"broken-ish"});
t("TC25 warranty does not change a working device", {device:"laptop", age:1, condition:"good", warranty:"yes"}, "resell", "R03");
t("TC26 warranty, minor fault, old device",    {device:"tv",         age:12,  condition:"minor", warranty:"yes"}, "repair", "R02");
t("TC27 camera, mid-age, works",               {device:"camera",     age:4,   condition:"good"},  "resell",  "R04");
t("TC28 smartwatch (not repairable), works",   {device:"smartwatch", age:1,   condition:"good"},  "donate",  "R12");
t("TC29 router, old, faulty (R10 matches first)", {device:"router", age:9, condition:"major"}, "recycle", "R10");
t("TC29b router, young, faulty",                {device:"router",     age:1,   condition:"major"}, "recycle", "R11");
t("TC30 appliance, young, minor fault",        {device:"appliance",  age:1,   condition:"minor"}, "repair",  "R06");

// Safety: a safety problem must route to recycling for EVERY device type, even with warranty.
let unsafe = 0;
Object.keys(R.DEVICES).forEach(function (d) {
  ["no", "yes"].forEach(function (w) {
    const o = R.advise({device: d, age: 2, condition: "hazard", warranty: w});
    if (!(o.ok && o.action === "recycle" && o.ruleId === "R01" && o.warnings.length === 1)) { unsafe++; console.log("UNSAFE", d, w); }
  });
});
console.log((unsafe === 0 ? "PASS" : "FAIL") + "  TC31 safety problem always -> recycle with warning (all devices)");
unsafe === 0 ? pass++ : fail++;

// Hazard devices that hold data must NOT be told to power on and factory-reset.
const hz = R.advise({device:"smartphone", age:1, condition:"hazard"});
const okHz = hz.steps.every(function (x) { return x.indexOf("factory reset") === -1; });
console.log((okHz ? "PASS" : "FAIL") + "  TC32 swollen-battery phone is not told to factory-reset");
okHz ? pass++ : fail++;

// Catalogue sanity: every device has a positive lifespan.
const badLife = Object.keys(R.DEVICES).filter(function (d) { return !(R.DEVICES[d].usefulLife > 0); });
console.log((badLife.length === 0 ? "PASS" : "FAIL") + "  TC33 every device has a positive useful life");
badLife.length === 0 ? pass++ : fail++;

// Hindi completeness: every label, rule, step and warning has Hindi text.
const HI = require("../js/i18n.js").HI;
let missing = [];
Object.keys(R.DEVICES).forEach(function (k) { if (!HI.devices[k]) missing.push("device " + k); });
Object.keys(R.CONDITIONS).forEach(function (k) { if (!HI.conditions[k]) missing.push("condition " + k); });
Object.keys(R.ACTIONS).forEach(function (k) { if (!HI.actions[k]) missing.push("action " + k); });
R.RULES.forEach(function (r) { if (!HI.rules[r.id] || !HI.rules[r.id].why || !HI.rules[r.id].basis) missing.push("rule " + r.id); });
const seen = {};
Object.keys(R.DEVICES).forEach(function (d) {
  [0.5, 3, 20].forEach(function (a) {
    Object.keys(R.CONDITIONS).forEach(function (c) {
      const o = R.advise({device: d, age: a, condition: c});
      o.steps.concat(o.warnings).forEach(function (x) { seen[x] = 1; });
    });
  });
});
Object.keys(seen).forEach(function (x) { if (!HI.steps[x]) missing.push("step: " + x.slice(0, 40)); });
R.validate({}).forEach(function (e) { if (!HI.errors[e]) missing.push("error: " + e); });
R.validate({device:"tv", age:99, condition:"good"}).forEach(function (e) { if (!HI.errors[e]) missing.push("error: " + e); });
console.log((missing.length === 0 ? "PASS" : "FAIL") + "  TC34 Hindi text complete" + (missing.length ? " - missing: " + missing.join("; ") : ""));
missing.length === 0 ? pass++ : fail++;

// Coverage: every device x age band x condition x warranty must match a real rule.
let gaps = 0, combos = 0;
Object.keys(R.DEVICES).forEach(function (d) {
  [0.5, 3, 20].forEach(function (a) {
    Object.keys(R.CONDITIONS).forEach(function (c) {
      ["no", "yes"].forEach(function (w) {
        combos++;
        const o = R.advise({device: d, age: a, condition: c, warranty: w});
        if (!o.ok || o.ruleId === "FALLBACK") { gaps++; console.log("GAP", d, a, c, w); }
      });
    });
  });
});
console.log((gaps === 0 ? "PASS" : "FAIL") + "  TC19 rule coverage: " + combos + " combinations, " + gaps + " gaps");
gaps === 0 ? pass++ : fail++;
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
