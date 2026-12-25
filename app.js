(function () {
  "use strict";
  var GOLD = ["#d4af37", "#f5d67b", "#ffe9a8", "#9b1b4a", "#c21847", "#fff6ec"];

  /* ---------- نجوم ذهبية متحركة ---------- */
  var canvas = document.getElementById("stars");
  var ctx = canvas.getContext("2d");
  var stars = [];
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = [];
    var n = Math.min(150, Math.floor((canvas.width * canvas.height) / 12000));
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.4,
        s: Math.random() * 0.35 + 0.08,
        p: Math.random() * Math.PI * 2,
        gold: Math.random() > 0.35
      });
    }
  }
  resize();
  window.addEventListener("resize", resize);
  function drawStars(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      st.y -= st.s;
      if (st.y < -4) { st.y = canvas.height + 4; st.x = Math.random() * canvas.width; }
      var tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + st.p));
      ctx.globalAlpha = tw;
      ctx.fillStyle = st.gold ? "#f5d67b" : "#e8a7c3";
      ctx.shadowBlur = st.gold ? 8 : 4;
      ctx.shadowColor = st.gold ? "#d4af37" : "#9b1b4a";
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    requestAnimationFrame(drawStars);
  }
  requestAnimationFrame(drawStars);

  /* ---------- احتفال: قصاصات + ألعاب نارية ---------- */
  function celebrate(big) {
    if (typeof confetti === "undefined") return;
    var defaults = { colors: GOLD, disableForReducedMotion: true, zIndex: 80 };
    confetti(Object.assign({}, defaults, {
      particleCount: big ? 160 : 90, spread: big ? 100 : 75, origin: { y: 0.65 }
    }));
    if (big) {
      var end = Date.now() + 1800;
      (function frame() {
        confetti(Object.assign({}, defaults, { particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.8 } }));
        confetti(Object.assign({}, defaults, { particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.8 } }));
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
      setTimeout(function () {
        confetti(Object.assign({}, defaults, { particleCount: 120, spread: 120, startVelocity: 38, origin: { y: 0.4 } }));
      }, 500);
    }
  }

  /* ---------- تنبيه ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, ms || 4200);
  }

  /* ---------- مشغل الأغنية ---------- */
  var audio = document.getElementById("song");
  var playBtn = document.getElementById("playBtn");
  var playIcon = document.getElementById("playIcon");
  var pauseIcon = document.getElementById("pauseIcon");
  var disc = document.getElementById("disc");
  var eq = document.getElementById("equalizer");
  var statusEl = document.getElementById("playerStatus");
  var fill = document.getElementById("progressFill");
  var curEl = document.getElementById("currentTime");
  var durEl = document.getElementById("durationTime");
  var track = document.getElementById("progressTrack");
  var audioReady = false;

  function fmt(s) {
    if (!isFinite(s) || s < 0) return "0:00";
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + (r < 10 ? "0" : "") + r;
  }
  function setPlayingUI(playing) {
    if (!playIcon || !pauseIcon) return;
    playIcon.style.display = playing ? "none" : "";
    pauseIcon.style.display = playing ? "" : "none";
    if (disc) disc.classList.toggle("playing", playing);
    if (eq) eq.classList.toggle("on", playing);
    playBtn.setAttribute("aria-label", playing ? "إيقاف الأغنية" : "تشغيل الأغنية");
  }
  if (audio) {
    audio.addEventListener("loadedmetadata", function () {
      audioReady = true;
      if (durEl) durEl.textContent = fmt(audio.duration);
      if (statusEl) statusEl.textContent = "الأغنية جاهزة… اضغطي تشغيل واستمعي عاد ✦";
    });
    audio.addEventListener("error", function () {
      audioReady = false;
      if (statusEl) statusEl.textContent = "صارت مشكلة بتحميل الأغنية، جرّبي مرة ثانية عاد";
    });
    audio.addEventListener("play", function () { setPlayingUI(true); if (statusEl) statusEl.textContent = "تستمعين الحين لأغنيتك… ✦"; });
    audio.addEventListener("pause", function () { setPlayingUI(false); if (audioReady && statusEl) statusEl.textContent = "اضغطي تشغيل عشان تكمّلين الأغنية"; });
    audio.addEventListener("timeupdate", function () {
      if (audio.duration && fill) fill.style.width = (audio.currentTime / audio.duration * 100) + "%";
      if (curEl) curEl.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener("ended", function () { if (fill) fill.style.width = "0%"; if (curEl) curEl.textContent = "0:00"; });
  }

  function togglePlay() {
    if (!audio) return;
    if (!audioReady && audio.networkState !== 2) {
      audio.load();
    }
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) {
        p.catch(function () {
          setPlayingUI(false);
          if (statusEl) statusEl.textContent = "يلا اضغطي زر التشغيل مرة ثانية عشان تسمعين أغنيتك";
          toast("يلا اضغطي زر التشغيل عشان تسمعين أغنيتك ✦");
        });
      }
    } else {
      audio.pause();
    }
  }
  if (playBtn) playBtn.addEventListener("click", togglePlay);
  if (track) track.addEventListener("click", function (e) {
    if (!audio || !audio.duration) return;
    var rect = track.getBoundingClientRect();
    var ratio = (e.clientX - rect.left) / rect.width;
    if (document.dir === "rtl") ratio = 1 - ratio;
    audio.currentTime = Math.max(0, Math.min(1, ratio)) * audio.duration;
  });

  /* ---------- فتح البطاقة ---------- */
  var intro = document.getElementById("intro");
  var main = document.getElementById("mainCard");
  var openBtn = document.getElementById("openBtn");
  if (openBtn) openBtn.addEventListener("click", function () {
    if (intro) intro.classList.add("opened");
    if (main) { main.classList.remove("hidden-start"); main.classList.add("revealed"); }
    celebrate(true);
    toast("يا هلا… كل سنة وانتي أجمل يا أمل ✦");
    setTimeout(function () { window.scrollTo({ top: 0, behavior: "smooth" }); }, 150);
  });

  /* ---------- العد التنازلي إلى 2027 ---------- */
  var target = new Date("2027-01-01T00:00:00+03:00").getTime();
  var elD = document.getElementById("cd-days"), elH = document.getElementById("cd-hours"),
      elM = document.getElementById("cd-mins"), elS = document.getElementById("cd-secs");
  var doneEl = document.getElementById("countDone");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    if (!elD) return;
    var diff = target - Date.now();
    if (diff <= 0) {
      elD.textContent = elH.textContent = elM.textContent = elS.textContent = "00";
      if (doneEl) doneEl.style.display = "";
      return;
    }
    elD.textContent = pad(Math.floor(diff / 86400000));
    elH.textContent = pad(Math.floor(diff / 3600000) % 24);
    elM.textContent = pad(Math.floor(diff / 60000) % 60);
    elS.textContent = pad(Math.floor(diff / 1000) % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- الأمنيات والاحتفال ---------- */
  var wishes = [
    "آمين… سنة حب وسعادة لأمل ✦",
    "آمين… نجاح يليق بأمل ✦",
    "آمين… ضحك على طول يا أمل ✦"
  ];
  document.querySelectorAll(".wish-card").forEach(function (card, i) {
    card.addEventListener("click", function () {
      celebrate(false);
      toast(wishes[i] || "كل سنة وانتي بخير يا أمل ✦");
    });
  });
  var celebBtn = document.getElementById("celebrateBtn");
  if (celebBtn) celebBtn.addEventListener("click", function () { celebrate(true); });
})();
