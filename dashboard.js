(function () {
  "use strict";
  var config = window.SITE_CONFIG || {};
  var url = (config.supabaseUrl || "").replace(/\/+$/, "");
  var key = config.supabaseKey || "";
  var $ = function (id) { return document.getElementById(id); };
  var token = "";   // kept in memory only: refreshing the page signs you out
  var visits = [];

  function say(text) { $("message").textContent = text; }

  if (!url || !key) { say("Add your Supabase URL and publishable key to config.js first."); $("login").hidden = true; return; }
  if (key.indexOf("sb_secret_") === 0) { say("STOP: that is a secret key. Delete it from config.js and revoke it in Supabase."); $("login").hidden = true; return; }

  try { $("tagInput").value = localStorage.getItem("ddl-tag") || ""; } catch (e) {}

  $("login").addEventListener("submit", async function (e) {
    e.preventDefault();
    say("Signing in…");
    try {
      var res = await fetch(url + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: $("email").value, password: $("password").value })
      });
      var data = await res.json();
      if (!res.ok) { say("Sign-in failed. Check your email and password."); return; }
      token = data.access_token;
      $("password").value = "";
      $("login").hidden = true;
      $("results").hidden = false;
      await load();
    } catch (err) { say("Could not reach Supabase. Is the project paused, or the URL wrong?"); }
  });

  async function load() {
    say("Loading…");
    try {
      var all = [];
      for (var from = 0; ; from += 1000) {
        var res = await fetch(url + "/rest/v1/visits?select=*&order=id.desc&limit=1000&offset=" + from, {
          headers: { apikey: key, Authorization: "Bearer " + token }
        });
        if (!res.ok) { say("Could not load (status " + res.status + "). Sign in again, or re-check setup.sql."); return; }
        var batch = await res.json();
        all = all.concat(batch);
        if (batch.length < 1000) break;
      }
      visits = all;
      render();
      say(visits.length ? "" : "No visits yet. If you expected some, check your email address in setup.sql.");
    } catch (err) { say("Connection problem. Try Refresh."); }
  }

  function render() {
    var tag = $("tagInput").value.trim();
    var loads = visits.filter(function (v) { return v.event === "load"; });
    $("views").textContent = loads.length;
    $("opens").textContent = visits.length - loads.length;
    $("unique").textContent = new Set(visits.map(function (v) { return v.visitor_id; })).size;
    $("private").textContent = tag ? loads.filter(function (v) { return v.tag === tag; }).length : 0;

    $("rows").textContent = "";
    visits.slice(0, 200).forEach(function (v) {
      var tr = document.createElement("tr");
      [new Date(v.created_at).toLocaleString(),
       v.event === "open" ? "opened seal" : "page view",
       v.tag || "(none)",
       v.visitor_id.slice(0, 6)].forEach(function (text) {
        var td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      $("rows").appendChild(tr);
    });
  }

  $("refresh").addEventListener("click", load);
  $("tagInput").addEventListener("input", function () {
    try { localStorage.setItem("ddl-tag", $("tagInput").value.trim()); } catch (e) {}
    render();
  });
})();
