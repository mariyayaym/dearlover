(function () {
  "use strict";
  var config = window.SITE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- visit counting ---------- */
  function store(key, value) {
    try {
      if (value !== undefined) localStorage.setItem(key, value);
      return localStorage.getItem(key);
    } catch (e) { return null; }
  }

  var params = new URLSearchParams(location.search);
  // Open yoursite/?me=1 once on your own devices so your visits are not counted.
  if (params.get("me") === "1") store("ddl-owner", "yes");

  var url = (config.supabaseUrl || "").replace(/\/+$/, "");
  var key = config.supabaseKey || "";
  var trackingOn = Boolean(url && key && key.indexOf("sb_secret_") !== 0);
  var hashParams = new URLSearchParams(location.hash.slice(1));
var tag = (params.get("k") || hashParams.get("k") || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  var visitorId;

  function randomId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, function () {
      return Math.floor(Math.random() * 16).toString(16);
    });
  }

  function record(event) {
    if (!trackingOn || store("ddl-owner") === "yes") return;
    visitorId = visitorId || store("ddl-visitor") || randomId();
    store("ddl-visitor", visitorId);
    fetch(url + "/rest/v1/visits", {
      method: "POST",
      keepalive: true,
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ visitor_id: visitorId, event: event, tag: tag || null })
    }).then(function (res) {
      if (!res.ok) console.warn("Visit not saved. Status " + res.status);
    }).catch(function () { console.warn("Visit not saved: no connection."); });
  }

  if (trackingOn) $("trackingNote").hidden = false;
  record("load");

  /* ---------- opening the sealed note ---------- */
  var page = $("page");
  var intro = $("intro");
  var music = $("music");
  var musicBtn = $("musicBtn");
  page.inert = true;
  window.scrollTo(0, 0);

  $("openBtn").addEventListener("click", function () {
    intro.classList.add("gone");
    page.inert = false;
    setTimeout(function () { document.body.classList.add("opened"); }, 400);
    $("letterBtn").focus({ preventScroll: true });
    if (config.music) { musicBtn.hidden = false; playMusic(); }
    record("open");
  }, { once: true });

  /* ---------- music ---------- */
  function showMusicState() {
    var playing = !music.paused;
    musicBtn.textContent = playing ? "pause music" : "play music";
    musicBtn.setAttribute("aria-pressed", String(playing));
  }
  function playMusic() {
    var attempt = music.play();
    if (attempt) attempt.catch(showMusicState);
  }
  if (config.music) {
    music.src = config.music;
    music.addEventListener("play", showMusicState);
    music.addEventListener("pause", showMusicState);
    music.addEventListener("error", function () { musicBtn.hidden = true; });
    musicBtn.addEventListener("click", function () {
      if (music.paused) playMusic(); else music.pause();
    });
  }

  /* ---------- letter ---------- */
  var letterBtn = $("letterBtn");
  function setLetter(open) {
    $("letterBody").classList.toggle("open", open);
    letterBtn.setAttribute("aria-expanded", String(open));
    $("letterHint").textContent = open ? "close" : "open";
  }
  letterBtn.addEventListener("click", function () {
    setLetter(letterBtn.getAttribute("aria-expanded") !== "true");
  });
  document.querySelector('a[href="#letter"]').addEventListener("click", function () { setLetter(true); });

  /* ---------- keepsakes and hidden messages ---------- */
  document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () { $(button.dataset.open).showModal(); });
  });
  document.querySelectorAll("[data-secret]").forEach(function (button) {
    button.addEventListener("click", function () {
      $("secretText").textContent = button.dataset.secret;
      $("note-secret").showModal();
    });
  });
  document.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.querySelector(".close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) {
      if (e.target !== dialog) return;
      var box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  });

  /* ---------- photo gallery ---------- */
  var photos = config.photos || [];
  if (photos.length) {
    var gallery = $("gallery");
    var index = 0;
    var img = document.createElement("img");
    var count = document.createElement("span");
    var show = function (step) {
      index = (index + step + photos.length) % photos.length;
      img.src = photos[index];
      img.alt = "Photo " + (index + 1) + " of " + photos.length;
      count.textContent = (index + 1) + " / " + photos.length;
    };
    gallery.textContent = "";
    gallery.appendChild(img);
    if (photos.length > 1) {
      var nav = document.createElement("div");
      nav.className = "gallery-nav";
      var makeButton = function (label, step) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", function () { show(step); });
        return b;
      };
      nav.append(makeButton("← back", -1), count, makeButton("next →", 1));
      gallery.appendChild(nav);
    }
    show(0);
  }

  /* ---------- reply button (opens an empty message) ---------- */
  var reply = $("replyBtn");
  var phone = String(config.whatsapp || "").replace(/\D/g, "");
  if (phone) { reply.href = "https://wa.me/" + phone; reply.hidden = false; }
  else if (config.email) { reply.href = "mailto:" + config.email; reply.removeAttribute("target"); reply.hidden = false; }

  /* ---------- gentle reveal on scroll ---------- */
  var sections = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.05 });
    sections.forEach(function (s) { observer.observe(s); });
  } else {
    sections.forEach(function (s) { s.classList.add("in"); });
  }

  // YOUR STICKERS. Each line is one sticker.
// file   = picture name (PNG with a see-through background works best)
// place  = "top", "window", "keepsakes" or "ending"
// left   = 0 (left edge) to 100 (right edge)
// top    = 0 (top of that area) to 100 (bottom)
// size   = width in pixels
// tilt   = rotation in degrees (minus tilts left)
var STICKERS = [
  { file: "sticker1.png", place: "top",       left: 100, top: 4,  size: 90, tilt: 12, width: 200},
  { file: "sticker2.png", place: "window",    left: 68, top: 32, size: 90, tilt: 0 },
  { file: "sticker3.png", place: "keepsakes", left: -10,  top: 132, size: 100, tilt: 8 },
  { file: "sticker4.png", place: "ending",    left: 76, top: 85, size: 200, tilt: 0 }
];

(function () {
  var places = { top: ".arch", window: "#window", keepsakes: "#keepsakes", ending: "#ending" };
  STICKERS.forEach(function (s) {
    var box = document.querySelector(places[s.place]);
    if (!box) return;
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    var img = document.createElement("img");
    img.alt = "";
    img.onerror = function () { img.remove(); };
    img.src = s.file;
    img.style.cssText = "position:absolute;z-index:3;pointer-events:none;height:auto;" +
      "left:min(" + s.left + "%, calc(100% - " + s.size + "px));top:" + s.top + "%;" +
      "width:" + s.size + "px;transform:rotate(" + s.tilt + "deg)";
    box.appendChild(img);
  });
})();
})();
