// Scenario analysis of the rule table (run: node tests/scenario_analysis.js)
// Enumerates every device x age band x condition (warranty = no) and counts the recommended actions.
// This describes how the RULES behave; it is not real-world usage data.
const R = require("../js/rules.js");
const bandAge = { young: 0.25, mid: 0.75, old: 1.5 }; // multiples of useful life
const counts = { repair: 0, resell: 0, donate: 0, recycle: 0 };
const byCond = {};
let total = 0;
Object.keys(R.DEVICES).forEach(function (d) {
  Object.keys(bandAge).forEach(function (b) {
    Object.keys(R.CONDITIONS).forEach(function (c) {
      const age = +(bandAge[b] * R.DEVICES[d].usefulLife).toFixed(2);
      const o = R.advise({ device: d, age: age, condition: c, warranty: "no" });
      if (!o.ok || R.ageBand(d, age) !== b) throw new Error("bad scenario " + d + b + c);
      counts[o.action]++; total++;
      byCond[c] = byCond[c] || { repair: 0, resell: 0, donate: 0, recycle: 0 };
      byCond[c][o.action]++;
    });
  });
});
console.log("Scenarios:", total);
Object.keys(counts).forEach(function (k) { console.log(k.padEnd(8), String(counts[k]).padStart(3), (100 * counts[k] / total).toFixed(1) + "%"); });
const reuse = counts.repair + counts.resell + counts.donate;
console.log("Repair/resell/donate before recycling:", reuse, (100 * reuse / total).toFixed(1) + "%");
console.log("By condition:", JSON.stringify(byCond));
// Only devices that are working or have a minor fault
let workable = 0, workableReuse = 0;
Object.keys(byCond).filter(function (c) { return c === "good" || c === "minor"; }).forEach(function (c) {
  Object.keys(byCond[c]).forEach(function (a) { workable += byCond[c][a]; if (a !== "recycle") workableReuse += byCond[c][a]; });
});
console.log("Working or minor-fault scenarios routed to reuse/repair:", workableReuse + "/" + workable);
