(function () {
  "use strict";
  var app = document.getElementById("app");
  var nav = document.getElementById("nav");
  var search = document.getElementById("search");
  var modal = document.getElementById("modal");
  var DATA = { genres: [], items: [] };

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var genreName = function (k) {
    var g = DATA.genres.filter(function (x) { return x.key === k; })[0];
    return g ? g.name : k;
  };
  var fmtDate = function (d) {
    if (!d) return "";
    var p = d.split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : d;
  };
  var byDate = function (a, b) { return (b.date || "").localeCompare(a.date || ""); };

  var card = function (it) {
    var style = it.poster ? ' style="background-image:url(\'' + esc(it.poster) + '\')"' : "";
    var sub = [it.creator, it.tool].filter(Boolean).join(" · ");
    return '<button class="card' + (it.poster ? "" : " noposter") + '" data-id="' + esc(it.id) + '"' + style + '>' +
      (it.tool ? '<span class="tag">' + esc(it.tool) + "</span>" : "") +
      (it.restricted ? '<span class="age">+18</span>' : "") +
      '<span class="shade"></span><span class="t">' + esc(it.title) +
      '<span class="s">' + esc(sub) + "</span></span></button>";
  };

  var row = function (title, items) {
    if (!items.length) return "";
    return '<section class="row"><h3>' + esc(title) + '</h3><div class="cards">' + items.map(card).join("") + "</div></section>";
  };

  var hero = function (it) {
    if (!it) return "";
    var bg = it.poster ? ' style="background-image:url(\'' + esc(it.poster) + '\')"' : "";
    var meta = [genreName(it.genre), it.tool ? "Hecho con " + it.tool : "", it.duration].filter(Boolean).join(" · ");
    return '<section class="hero"' + bg + "><div><h1>" + esc(it.title) + '</h1><p class="meta">' + esc(meta) +
      "</p><p>" + esc(it.description || "") + '</p><button class="btn play" data-id="' + esc(it.id) +
      '">▶ Reproducir</button><a class="btn more" href="#/creador/' + encodeURIComponent(it.creator) + '">Más de ' + esc(it.creatorName || it.creator) + "</a></div></section>";
  };

  var renderNav = function (route) {
    nav.innerHTML = '<a href="#/" class="' + (route === "" ? "on" : "") + '">Inicio</a>' +
      DATA.genres.filter(function (g) {
        return DATA.items.some(function (i) { return i.genre === g.key; });
      }).map(function (g) {
        return '<a href="#/genero/' + g.key + '" class="' + (route === "genero/" + g.key ? "on" : "") + '">' + esc(g.name) + "</a>";
      }).join("") +
      ((DATA.platforms || []).length ? '<a href="#/plataformas" class="' + (route === "plataformas" ? "on" : "") + '">Otras plataformas</a>' : "");
  };

  var platformsSection = function () {
    var ps = DATA.platforms || [];
    if (!ps.length) return "";
    return '<section class="row plats"><h3>Otras plataformas</h3><p class="note">Otros sitios que también reúnen cine hecho con IA. No tenemos relación con ellos.</p><div class="pgrid">' +
      ps.map(function (p) {
        return '<a class="plat" href="' + esc(p.url) + '" target="_blank" rel="noopener"><span class="kind">' + esc(p.kind) + "</span><strong>" + esc(p.name) + "</strong><span>" + esc(p.desc) + "</span></a>";
      }).join("") + "</div></section>";
  };

  var grid = function (head, sub, items) {
    return '<div class="page-head"><h2>' + esc(head) + "</h2><p>" + esc(sub) + "</p></div>" +
      (items.length ? '<section class="row"><div class="grid">' + items.map(card).join("") + "</div></section>"
        : '<p class="empty">No hay nada todavía.</p>');
  };

  var render = function () {
    var route = decodeURIComponent((location.hash || "#/").slice(2));
    var q = search.value.trim().toLowerCase();
    renderNav(route);
    var items = DATA.items.slice().sort(byDate);
    if (q) {
      var hits = items.filter(function (i) {
        return [i.title, i.creator, i.creatorName, i.tool, genreName(i.genre), i.description].join(" ").toLowerCase().indexOf(q) !== -1;
      });
      app.innerHTML = grid('Resultados para "' + search.value.trim() + '"', hits.length + " títulos", hits);
      return;
    }
    if (route.indexOf("genero/") === 0) {
      var k = route.slice(7);
      app.innerHTML = grid(genreName(k), "", items.filter(function (i) { return i.genre === k; }));
      return;
    }
    if (route === "plataformas") {
      app.innerHTML = platformsSection();
      return;
    }
    if (route.indexOf("creador/") === 0) {
      var c = route.slice(8);
      var mine = items.filter(function (i) { return i.creator === c; });
      var url = mine[0] ? mine[0].creatorUrl : "";
      app.innerHTML = grid(c, mine.length + " títulos en ArtiFlix", mine) +
        (url ? '<p class="empty"><a href="' + esc(url) + '" target="_blank" rel="noopener">Ver su perfil</a></p>' : "");
      return;
    }
    var feat = items.filter(function (i) { return i.featured; })[0] || items[0];
    var html = hero(feat) + row("Lo último", items.slice(0, 12));
    DATA.genres.forEach(function (g) {
      html += row(g.name, items.filter(function (i) { return i.genre === g.key; }));
    });
    app.innerHTML = html + platformsSection();
  };

  var open = function (id) {
    var it = DATA.items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    var player = document.getElementById("player");
    if (it.restricted) {
      player.innerHTML = '<div class="restricted"><span class="badge">+18 · Restricción de edad</span>' +
        "<p>Instagram marca este video con restricción de edad y no deja reproducirlo fuera de su app sin iniciar sesión.</p>" +
        '<a class="btn play" href="' + esc(it.url) + '" target="_blank" rel="noopener">Verlo en Instagram</a></div>';
    } else {
      var wide = it.platform === "youtube" || it.orientation === "landscape";
      player.innerHTML = '<iframe class="' + (wide ? "wide" : "tall") + '" src="' + esc(it.embed) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" scrolling="no" title="' + esc(it.title) + '"></iframe>';
    }
    document.getElementById("modal-title").textContent = it.title;
    document.getElementById("modal-meta").textContent = [it.creatorName || it.creator, genreName(it.genre), it.tool ? "Hecho con " + it.tool : "", it.duration, fmtDate(it.date)].filter(Boolean).join(" · ");
    document.getElementById("modal-desc").textContent = it.description || "";
    document.getElementById("modal-orig").href = it.url;
    document.getElementById("modal-creator").href = it.creatorUrl;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };
  var close = function () {
    modal.hidden = true;
    document.getElementById("player").innerHTML = "";
    document.body.style.overflow = "";
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-id]");
    if (t) { e.preventDefault(); open(t.getAttribute("data-id")); }
  });
  document.getElementById("close").addEventListener("click", close);
  modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
  window.addEventListener("hashchange", function () { search.value = ""; render(); window.scrollTo(0, 0); });
  search.addEventListener("input", render);

  fetch("catalog.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) { DATA = d; render(); })
    .catch(function () { app.innerHTML = '<p class="empty">No se pudo cargar el catálogo.</p>'; });
})();
