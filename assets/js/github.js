/* github.js — live GitHub activity under the project list (home page only).
   Uses the public API without a token (60 requests per hour per visitor), cached for one hour.
   If GitHub cannot be reached and there is no cache, the block simply stays hidden. */
(function () {
  "use strict";
  var USER = "geronimoeee";
  var APP_REPO = "geronimoeee/kurasi"; // its latest release holds the APK
  var HIDE = ["kaka-anditya-portfolio", "Portofolio"]; // this website itself
  var KEY = "gh-activity-2";
  var TTL = 60 * 60 * 1000;
  var TEXT = {
    en: {
      title: "Latest on GitHub",
      all: "All repositories ↗",
      updated: "Updated ",
      empty: "No description yet.",
      apk: "Download Kurasi APK ",
    },
    id: {
      title: "Terbaru di GitHub",
      all: "Semua repositori ↗",
      updated: "Diperbarui ",
      empty: "Belum ada deskripsi.",
      apk: "Unduh APK Kurasi ",
    },
  };
  var box = document.getElementById("gha");
  if (!box || !window.fetch) return;
  var data = null;

  function readCache() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      return null;
    }
  }
  function safeUrl(u) {
    return typeof u === "string" && u.indexOf("https://github.com/") === 0
      ? u
      : "https://github.com/" + USER;
  }
  // repository text comes from the network: only ever inserted with textContent
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function link(cls, href, text) {
    var a = el("a", cls, text);
    a.href = safeUrl(href);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  function render() {
    if (!data || !data.repos.length) return;
    var lang = document.documentElement.lang === "id" ? "id" : "en";
    var T = TEXT[lang];
    var head = el("div", "gha-head");
    head.appendChild(el("h3", "", T.title));
    head.appendChild(
      link("gha-all mono", "https://github.com/" + USER + "?tab=repositories", T.all),
    );
    var list = el("div", "gha-list");
    data.repos.forEach(function (r) {
      var card = link("gc gha-card", r.url, "");
      card.appendChild(el("b", "", r.name));
      card.appendChild(el("p", "", r.desc || T.empty));
      var date = new Date(r.pushed).toLocaleDateString(
        lang === "id" ? "id-ID" : "en-GB",
        { day: "numeric", month: "short", year: "numeric" },
      );
      card.appendChild(
        el(
          "span",
          "mono",
          (r.lang ? r.lang + " · " : "") + T.updated + date,
        ),
      );
      list.appendChild(card);
    });
    box.textContent = "";
    box.appendChild(head);
    if (data.release)
      box.appendChild(
        link("btn r gha-apk", data.release.url, T.apk + data.release.tag + " ↓"),
      );
    box.appendChild(list);
    box.hidden = false;
  }

  function getJSON(path) {
    return fetch("https://api.github.com/" + path, {
      headers: { Accept: "application/vnd.github+json" },
    }).then(function (res) {
      if (!res.ok) throw new Error("GitHub " + res.status);
      return res.json();
    });
  }

  async function load() {
    var cached = readCache();
    if (cached && cached.repos) {
      data = cached;
      render();
      if (Date.now() - cached.at < TTL) return;
    }
    try {
      var results = await Promise.all([
        getJSON("users/" + USER + "/repos?sort=pushed&per_page=20"),
        // no release yet answers 404: not an error for this block
        getJSON("repos/" + APP_REPO + "/releases/latest").catch(
          function () {
            return null;
          },
        ),
      ]);
      var release = results[1];
      data = {
        at: Date.now(),
        repos: results[0]
          .filter(function (r) {
            return !r.fork && !r.archived && HIDE.indexOf(r.name) === -1;
          })
          .slice(0, 4)
          .map(function (r) {
            return {
              name: r.name,
              desc: r.description,
              lang: r.language,
              pushed: r.pushed_at,
              url: r.html_url,
            };
          }),
        release: release ? { tag: release.tag_name, url: release.html_url } : null,
      };
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch (e) {}
      render();
    } catch (err) {
      console.warn("[github] activity unavailable:", err.message);
    }
  }

  // app.js switches <html lang> first (its listener is registered earlier)
  document.addEventListener("click", function (e) {
    if (e.target.closest(".lang-btn")) render();
  });
  load();
})();
