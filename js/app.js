/* E-Waste Advisor - user interface (talks to EwasteRules in rules.js, text from i18n.js) */
(function () {
  "use strict";
  var R = window.EwasteRules;
  var HI = window.EwasteI18n.HI;
  var $ = function (id) { return document.getElementById(id); };
  var lang = "en";
  var lastInput = null;

  // English text of every data-i18n element, read once from the page.
  var EN_UI = {};
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
    EN_UI[el.getAttribute("data-i18n")] = el.textContent;
  });
  var EN_PLACEHOLDER = $("age").placeholder;

  function tr(group, key, fallback) {
    if (lang === "hi" && HI[group] && HI[group][key]) return HI[group][key];
    return fallback;
  }

  function fillSelect(select, map, group, labelOf) {
    var keep = select.value;
    while (select.options.length > 1) select.remove(1);
    Object.keys(map).forEach(function (key) {
      var o = document.createElement("option");
      o.value = key;
      o.textContent = tr(group, key, labelOf(map[key]));
      select.appendChild(o);
    });
    select.value = keep;
  }

  function applyStaticText() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var key = el.getAttribute("data-i18n");
      el.textContent = tr("ui", key, EN_UI[key]);
    });
    $("age").placeholder = lang === "hi" ? "जैसे 3" : EN_PLACEHOLDER;
    document.documentElement.lang = lang;
    document.title = tr("ui", "title", "E-Waste Advisor");
    fillSelect($("device"), R.DEVICES, "devices", function (d) { return d.label; });
    fillSelect($("condition"), R.CONDITIONS, "conditions", function (c) { return c; });
    $("lang-en").setAttribute("aria-pressed", String(lang === "en"));
    $("lang-hi").setAttribute("aria-pressed", String(lang === "hi"));
  }

  function show(out, moveFocus) {
    var err = $("errors");
    if (!out.ok) {
      err.textContent = out.errors.map(function (e) { return tr("errors", e, e); }).join(" ");
      err.hidden = false;
      $("result").hidden = true;
      return;
    }
    err.hidden = true;
    var ruleText = HI.rules[out.ruleId];
    $("r-action").textContent = tr("actions", out.action, R.ACTIONS[out.action].label);
    $("r-why").textContent = lang === "hi" && ruleText ? ruleText.why : out.why;

    var warn = $("r-warn");
    warn.hidden = out.warnings.length === 0;
    warn.textContent = out.warnings.map(function (w) { return tr("steps", w, w); }).join(" ");

    $("r-alts").textContent = out.alts.length
      ? tr("ui", "other", "Other option: ") + out.alts.map(function (a) {
          var label = tr("actions", a, R.ACTIONS[a].label);
          return lang === "hi" ? label : label.toLowerCase();
        }).join(", ") + (lang === "hi" ? "।" : ".")
      : "";

    var ol = $("r-steps");
    ol.innerHTML = "";
    out.steps.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = tr("steps", s, s);
      ol.appendChild(li);
    });
    $("r-rule").textContent = out.ruleId;
    $("r-basis").textContent = lang === "hi" && ruleText ? ruleText.basis : out.basis;
    $("result").className = "card result " + out.action;
    $("result").hidden = false;
    if (moveFocus) {
      $("result").focus({ preventScroll: true });
      $("result").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function readForm() {
    return { device: $("device").value, age: $("age").value,
             condition: $("condition").value, warranty: $("warranty").value };
  }

  $("go").addEventListener("click", function () {
    lastInput = readForm();
    show(R.advise(lastInput), true);
  });

  $("again").addEventListener("click", function () {
    $("device").value = ""; $("age").value = ""; $("condition").value = ""; $("warranty").value = "no";
    $("errors").hidden = true; $("result").hidden = true; lastInput = null;
    $("device").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Pressing Enter in the age box submits, so keyboard users do not need to tab to the button.
  $("age").addEventListener("keydown", function (e) { if (e.key === "Enter") $("go").click(); });

  function setLang(next) {
    lang = next;
    applyStaticText();
    if (lastInput && !$("result").hidden) show(R.advise(lastInput), false);
    else if (!$("errors").hidden) show(R.advise(readForm()), false);
  }
  $("lang-en").addEventListener("click", function () { setLang("en"); });
  $("lang-hi").addEventListener("click", function () { setLang("hi"); });

  applyStaticText();
})();
