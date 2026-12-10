/* =========================================================
   Клиринг — екран с парола преди показване на сайта
   Забележка: това е защита само в браузъра (за преглед/демо),
   не е истинска сигурност — кодът се вижда в изходния код.
   ========================================================= */
(function () {
  var PIN = "0910";
  var KEY = "kliring-unlocked";
  var unlocked = false;
  try { unlocked = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
  if (unlocked) return;

  var root = document.documentElement;
  root.classList.add("locked");
  var st = document.createElement("style");
  st.textContent =
    "html.locked body>*:not(.gate){visibility:hidden!important}" +
    "html.locked body{overflow:hidden}" +
    ".gate{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:20px;background:#15171a;overflow:hidden;font-family:Manrope,system-ui,sans-serif;font-feature-settings:'locl' 0;transition:opacity .6s cubic-bezier(.2,.8,.2,1),visibility .6s}" +
    ".gate.out{opacity:0;visibility:hidden}" +
    ".gate::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 31px,rgba(246,241,231,.05) 31px 32px);pointer-events:none}" +
    ".gate::after{content:'';position:absolute;width:560px;height:560px;border-radius:50%;background:#7b1e2b;filter:blur(90px);opacity:.35;top:-220px;right:-160px;pointer-events:none}" +
    ".gate-box{position:relative;z-index:1;width:min(420px,100%);background:#ffffff;border-radius:0;padding:44px 32px 34px;text-align:center;box-shadow:0 40px 90px -30px rgba(0,0,0,.6);animation:gin .8s cubic-bezier(.2,.8,.2,1) both}" +
    "" +
    "@keyframes gin{from{opacity:0;transform:translateY(30px) scale(.97)}}" +
    ".gate-logo{width:64px;height:64px;margin:0 auto 18px;display:block}" +
    ".gate small{display:block;font:600 .72rem Manrope,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#858991;margin-bottom:8px}" +
    ".gate h1{margin:0 0 8px;font-family:Spectral,Georgia,serif;font-weight:600;font-size:1.9rem;color:#15171a;letter-spacing:-.015em;line-height:1.1}" +
    ".gate p{margin:0 0 26px;color:#50545b;font-size:.95rem;line-height:1.5}" +
    ".gate-pins{display:flex;justify-content:center;gap:12px}" +
    ".gate-pins input{width:58px;height:66px;border-radius:0;border:1.5px solid #d8d4ca;background:#fff;text-align:center;font:600 1.6rem Manrope,system-ui,sans-serif;color:#15171a;outline:none;transition:border-color .25s,box-shadow .25s,background .25s,transform .25s;-webkit-text-security:disc}" +
    ".gate-pins input:focus{border-color:#7b1e2b;background:#fff;box-shadow:0 0 0 5px rgba(123,30,43,.16);transform:translateY(-2px)}" +
    ".gate.err .gate-pins input{border-color:#c0392b;background:#fdf0ee}" +
    ".gate.err .gate-pins{animation:gshake .4s}" +
    "@keyframes gshake{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}" +
    ".gate-msg{min-height:22px;margin-top:14px;font-size:.88rem;font-weight:600;color:#c0392b}" +
    ".gate.ok .gate-pins input{border-color:#7b1e2b;background:#f4f2ed}";
  document.head.appendChild(st);

  function build() {
    var g = document.createElement("div");
    g.className = "gate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-modal", "true");
    g.setAttribute("aria-labelledby", "gate-title");
    g.innerHTML =
      '<form class="gate-box" autocomplete="off">' +
      '<svg class="gate-logo" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" fill="#15171a"/><rect y="32" width="36" height="4" fill="#7b1e2b"/><path d="M12.5 8.5v17M12.5 17.5l10.5-9M15.800 14.700l8 10.800" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="square"/></svg>' +
      "<small>Преглед · достъп с код</small>" +
      '<h1 id="gate-title">Клиринг</h1>' +
      "<p>Сайтът е в процес на разработка.<br>Въведете код за достъп.</p>" +
      '<div class="gate-pins">' +
      [0, 1, 2, 3].map(function (i) {
        return '<input inputmode="numeric" pattern="[0-9]*" aria-label="Цифра ' + (i + 1) + '">';
      }).join("") +
      "</div>" +
      '<div class="gate-msg" aria-live="polite"></div>' +
      "</form>";
    document.body.appendChild(g);

    var ins = [].slice.call(g.querySelectorAll("input"));
    var msg = g.querySelector(".gate-msg");
    ins[0].focus();

    function check() {
      var v = ins.map(function (i) { return i.value; }).join("");
      if (v.length < 4) return;
      if (v === PIN) {
        g.classList.add("ok");
        try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
        setTimeout(function () {
          root.classList.remove("locked");
          g.classList.add("out");
          setTimeout(function () { g.remove(); }, 700);
        }, 250);
      } else {
        g.classList.remove("err"); void g.offsetWidth; g.classList.add("err");
        msg.textContent = "Грешен код. Опитайте отново.";
        setTimeout(function () { ins.forEach(function (i) { i.value = ""; }); ins[0].focus(); }, 400);
      }
    }

    ins.forEach(function (inp, i) {
      inp.addEventListener("input", function () {
        g.classList.remove("err");
        msg.textContent = "";
        var d = inp.value.replace(/\D/g, "");
        if (d.length > 1) {
          d.split("").slice(0, 4 - i).forEach(function (c, k) { ins[i + k].value = c; });
          ins[Math.min(i + d.length, 3)].focus();
        } else {
          inp.value = d;
          if (d && i < 3) ins[i + 1].focus();
        }
        check();
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !inp.value && i > 0) { ins[i - 1].value = ""; ins[i - 1].focus(); e.preventDefault(); }
        if (e.key === "ArrowLeft" && i > 0) ins[i - 1].focus();
        if (e.key === "ArrowRight" && i < 3) ins[i + 1].focus();
      });
      inp.addEventListener("paste", function (e) {
        var t = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 4);
        if (!t) return;
        e.preventDefault();
        t.split("").forEach(function (c, k) { if (ins[k]) ins[k].value = c; });
        ins[Math.min(t.length, 3)].focus();
        check();
      });
    });
    g.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); check(); });
  }

  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
