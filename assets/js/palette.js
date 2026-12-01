/* palette.js — command palette (Ctrl+K / Cmd+K) for every page. Needs data.js (PROJ, EMAIL). */
(function () {
  "use strict";
  if (!window.HTMLDialogElement) return;
  var root = new URL("../../", document.currentScript.src);
  var isHome = !!document.getElementById("hero");
  var TEXT = {
    en: {
      label: "Command palette",
      hint: "Search pages and actions…",
      none: "No match.",
      go: "Go to",
      project: "Project",
      action: "Action",
      theme: "Theme",
      sections: ["Home", "About", "Skills", "Projects", "Certifications", "Contact"],
      copy: "Copy email",
      copied: "Email copied: ",
      manual: "Copy manually: ",
      lang: "Ganti ke Bahasa Indonesia",
    },
    id: {
      label: "Palet perintah",
      hint: "Cari halaman dan aksi…",
      none: "Tidak ada yang cocok.",
      go: "Buka",
      project: "Proyek",
      action: "Aksi",
      theme: "Tema",
      sections: ["Beranda", "Tentang", "Keahlian", "Proyek", "Sertifikasi", "Kontak"],
      copy: "Salin email",
      copied: "Email disalin: ",
      manual: "Salin manual: ",
      lang: "Switch to English",
    },
  };
  var IDS = ["hero", "about", "skills", "projects", "certs", "contact"];
  var THEMES = ["lime", "cyan", "orange", "pink", "mint", "lavender"];

  function lang() {
    return document.documentElement.lang === "id" ? "id" : "en";
  }
  // a real <a> click, so the site's own page transition still applies
  function follow(href) {
    var a = document.createElement("a");
    a.href = href;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function notify(msg) {
    if (window.toast) return window.toast(msg);
    var t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
      t.offsetWidth; // let the first fade-in animate
    }
    t.textContent = msg;
    t.classList.add("on");
    setTimeout(function () {
      t.classList.remove("on");
    }, 2200);
  }
  function copyEmail() {
    var T = TEXT[lang()];
    var fail = function () {
      notify(T.manual + EMAIL);
    };
    try {
      navigator.clipboard.writeText(EMAIL).then(function () {
        notify(T.copied + EMAIL);
      }, fail);
    } catch (e) {
      fail();
    }
  }
  function click(selector) {
    var b = document.querySelector(selector);
    if (b) b.click();
  }
  function external(url) {
    window.open(url, "_blank", "noopener");
  }

  function commands() {
    var T = TEXT[lang()];
    var list = IDS.map(function (id, i) {
      return {
        group: T.go,
        label: T.sections[i],
        keys: id + " " + TEXT.en.sections[i],
        run: function () {
          var sec = isHome && document.getElementById(id);
          if (sec) sec.scrollIntoView();
          else follow(new URL("index.html#" + id, root).href);
        },
      };
    });
    PROJ.forEach(function (p) {
      var slug = p.n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      list.push({
        group: T.project,
        label: p.n,
        keys: p.t.join(" "),
        run: function () {
          follow(new URL("projects/" + slug + ".html", root).href);
        },
      });
    });
    list.push(
      { group: T.action, label: T.copy, keys: "email", run: copyEmail },
      {
        group: T.action,
        label: "GitHub",
        keys: "repo code",
        run: function () {
          external("https://github.com/geronimoeee");
        },
      },
      {
        group: T.action,
        label: "WhatsApp",
        keys: "chat contact",
        run: function () {
          external("https://wa.me/6283845756294");
        },
      },
      {
        group: T.action,
        label: T.lang,
        keys: "language bahasa english indonesia",
        run: function () {
          click('.lang-btn[data-lang="' + (lang() === "id" ? "en" : "id") + '"]');
        },
      },
    );
    THEMES.forEach(function (id) {
      var name = id.charAt(0).toUpperCase() + id.slice(1);
      list.push({
        group: T.theme,
        label: name,
        keys: "color warna theme tema",
        run: function () {
          click('.fx-swatch[data-theme="' + id + '"]');
        },
      });
    });
    return list;
  }

  var dlg = document.createElement("dialog");
  dlg.className = "cp";
  var input = document.createElement("input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-controls", "cp-list");
  input.setAttribute("aria-expanded", "true");
  var ul = document.createElement("ul");
  ul.id = "cp-list";
  ul.setAttribute("role", "listbox");
  dlg.appendChild(input);
  dlg.appendChild(ul);
  document.body.appendChild(dlg);

  var all = [],
    shown = [],
    cur = 0;
  function mark(i) {
    if (!shown.length) return input.removeAttribute("aria-activedescendant");
    cur = (i + shown.length) % shown.length;
    [].forEach.call(ul.children, function (li, j) {
      li.setAttribute("aria-selected", j === cur);
    });
    input.setAttribute("aria-activedescendant", "cp-" + cur);
    ul.children[cur].scrollIntoView({ block: "nearest" });
  }
  function pick(i) {
    var cmd = shown[i];
    if (!cmd) return;
    dlg.close();
    cmd.run();
  }
  function filter() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = all.filter(function (c) {
      var hay = (c.group + " " + c.label + " " + c.keys).toLowerCase();
      return words.every(function (w) {
        return hay.indexOf(w) !== -1;
      });
    });
    ul.textContent = "";
    shown.forEach(function (c, i) {
      var li = document.createElement("li");
      li.id = "cp-" + i;
      li.setAttribute("role", "option");
      var name = document.createElement("span");
      name.textContent = c.label;
      var group = document.createElement("small");
      group.textContent = c.group;
      li.appendChild(name);
      li.appendChild(group);
      li.addEventListener("click", function () {
        pick(i);
      });
      li.addEventListener("pointermove", function () {
        if (cur !== i) mark(i);
      });
      ul.appendChild(li);
    });
    if (!shown.length) {
      var none = document.createElement("li");
      none.className = "cp-none";
      none.textContent = TEXT[lang()].none;
      ul.appendChild(none);
    }
    mark(0);
  }
  function open() {
    var T = TEXT[lang()];
    dlg.setAttribute("aria-label", T.label);
    input.setAttribute("aria-label", T.hint);
    input.placeholder = T.hint;
    input.value = "";
    all = commands();
    dlg.showModal();
    filter();
    input.focus();
  }

  input.addEventListener("input", filter);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      mark(cur + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      mark(cur - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(cur);
    }
  });
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) dlg.close();
  });
  document.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    if (e.key.toLowerCase() !== "k") return;
    if (dlg.open) {
      e.preventDefault();
      return dlg.close();
    }
    // another dialog (certificate, image zoom) is already on screen
    if (document.querySelector("dialog[open], .md.on")) return;
    e.preventDefault();
    open();
  });
})();
