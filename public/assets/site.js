/* aurora coletivo — chrome behaviors (onlook rebuild)
   portado do layout Gazeta.astro + LeitorTools, sem dependências. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ tema (claro/escuro, reflete o OS na primeira visita) ============ */
  function initTema() {
    var btn = document.getElementById("tema-toggle");
    if (!btn || btn.dataset.ready === "1") return;
    btn.dataset.ready = "1";
    var mqDark = matchMedia("(prefers-color-scheme: dark)");
    var modo = localStorage.getItem("aurora_tema");
    if (modo !== "claro" && modo !== "escuro") {
      modo = mqDark.matches ? "escuro" : "claro";
      document.documentElement.setAttribute("data-theme", mqDark.matches ? "dark" : "light");
    }
    var aplicar = function () {
      btn.textContent = modo;
      btn.setAttribute("aria-label", "tema: " + modo + " — clique para alternar");
    };
    aplicar();
    btn.addEventListener("click", function () {
      modo = modo === "claro" ? "escuro" : "claro";
      localStorage.setItem("aurora_tema", modo);
      document.documentElement.setAttribute("data-theme", modo === "claro" ? "light" : "dark");
      aplicar();
    });
  }

  /* ============ painel de nav (mobile) ============ */
  function initPainel() {
    var painel = document.getElementById("painel");
    var burger = document.getElementById("burger");
    if (!painel || !burger || burger.dataset.ready === "1") return;
    burger.dataset.ready = "1";
    var lastFocus = null;
    var setPainel = function (open, origin) {
      var backdrop = [document.getElementById("conteudo"), document.querySelector(".pe"), document.getElementById("marquee"), document.querySelector(".cabeca")].filter(Boolean);
      painel.classList.toggle("aberto", open);
      painel.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
      backdrop.forEach(function (el) { open ? el.setAttribute("inert", "") : el.removeAttribute("inert"); });
      if (open) {
        lastFocus = origin || document.activeElement;
        var first = painel.querySelector("a, button");
        if (first) first.focus();
      } else if (lastFocus) {
        lastFocus.focus();
        lastFocus = null;
      }
    };
    burger.addEventListener("click", function () { setPainel(true, burger); });
    document.getElementById("painel-fechar")?.addEventListener("click", function () { setPainel(false); });
    painel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setPainel(false); });
    });
    addEventListener("keydown", function (e) {
      if (!painel.classList.contains("aberto")) return;
      if (e.key === "Escape") { setPainel(false); return; }
      if (e.key !== "Tab") return;
      var f = [...painel.querySelectorAll("a, button")];
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ============ ticker/marquee: fill + idle + pausa ============ */
  var idleIO = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        for (const e of entries) e.target.classList.toggle("fora", !e.isIntersecting);
      })
    : null;

  function fillTrack(track) {
    if (reduce || !track || !track.children.length) return;
    var w = track.children[0].getBoundingClientRect().width;
    if (!w) return;
    var bar = track.closest(".ticker, .marquee") || track.parentElement;
    var b = (bar && bar.getBoundingClientRect().width) || innerWidth;
    var n = 2;
    while (n * w < 2 * b + w / 2) n += 2;
    if (track.dataset.n !== String(n)) {
      var base = track.children[0];
      track.textContent = "";
      for (var i = 0; i < n; i++) {
        var c = base.cloneNode(true);
        if (i % 2 === 1) c.setAttribute("aria-hidden", "true");
        track.appendChild(c);
      }
      track.dataset.n = String(n);
      var copies = n / 2;
      var dur = 36 * copies;
      track.style.animationDuration = dur + "s";
    }
  }

  function initStrips() {
    if (!idleIO) return;
    ["ticker", "marquee"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.dataset.idle !== "1") { el.dataset.idle = "1"; idleIO.observe(el); }
    });
    document.querySelectorAll(".ticker-trilha, .marquee-trilha").forEach(fillTrack);
  }

  function initMarqueePausa() {
    var marquee = document.getElementById("marquee");
    var mpause = document.getElementById("marquee-pausa");
    if (!marquee || !mpause || mpause.dataset.ready === "1") return;
    mpause.dataset.ready = "1";
    mpause.addEventListener("click", function () {
      var paused = marquee.classList.toggle("pausado");
      mpause.setAttribute("aria-pressed", String(paused));
      mpause.textContent = paused ? "retomar" : "pausar";
    });
  }

  /* ============ rádio aurora ============ */
  function initRadio() {
    var box = document.getElementById("radio-box");
    var nowEl = document.getElementById("radio-now");
    var btn = document.getElementById("radio-btn");
    var aud = document.getElementById("radio-audio");
    if (!box || !nowEl || !btn || !aud || box.dataset.ready === "1") return;
    box.dataset.ready = "1";

    var list = [];
    try { list = (window.AURORA_RADIO || []).filter(function (x) { return x && typeof x.src === "string" && x.src.trim() !== ""; }); } catch (e) {}
    if (!list.length) {
      nowEl.textContent = "nenhuma faixa disponível";
      return;
    }

    var canal = localStorage.getItem("aurora_radio_canal") || "genz";
    if (canal !== "genz" && canal !== "millennials") canal = "genz";

    var getPlayList = function () {
      var filtrada = list.filter(function (t) { return (t.canal || "genz") === canal; });
      return filtrada.length ? filtrada : list;
    };
    var playList = getPlayList();

    var canalBtns = [...box.querySelectorAll(".radio-controles [data-canal]")];
    var renderCanais = function () {
      canalBtns.forEach(function (b) {
        var ativo = b.dataset.canal === canal;
        b.setAttribute("aria-pressed", String(ativo));
      });
    };
    renderCanais();

    var criarFilaAleatoria = function (items, evitarArtista) {
      evitarArtista = evitarArtista || "";
      var idxs = items.map(function (_, i) { return i; });
      for (var i = idxs.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = idxs[i]; idxs[i] = idxs[j]; idxs[j] = t;
      }
      if (idxs.length > 1 && evitarArtista) {
        var firstArt = (items[idxs[0]]?.artista || "").trim().toLowerCase();
        if (firstArt === evitarArtista) {
          var alt = idxs.findIndex(function (ix) { return (items[ix]?.artista || "").trim().toLowerCase() !== evitarArtista; });
          if (alt > 0) { var t2 = idxs[0]; idxs[0] = idxs[alt]; idxs[alt] = t2; }
        }
      }
      for (var k = 1; k < idxs.length; k++) {
        var prevArt = (items[idxs[k - 1]]?.artista || "").trim().toLowerCase();
        var curArt = (items[idxs[k]]?.artista || "").trim().toLowerCase();
        if (prevArt && curArt === prevArt) {
          for (var m = k + 1; m < idxs.length; m++) {
            var candArt = (items[idxs[m]]?.artista || "").trim().toLowerCase();
            if (candArt !== prevArt) { var t3 = idxs[k]; idxs[k] = idxs[m]; idxs[m] = t3; break; }
          }
        }
      }
      return idxs;
    };

    var getQueueState = function (items, evitarArtista) {
      var key = "aurora_radio_q_" + canal;
      try {
        var saved = JSON.parse(sessionStorage.getItem(key) || "null");
        if (saved && Array.isArray(saved.order) && saved.order.length === items.length &&
            typeof saved.pos === "number" && saved.pos >= 0 && saved.pos < items.length) {
          return saved;
        }
      } catch (e) {}
      var fresh = { order: criarFilaAleatoria(items, evitarArtista), pos: 0 };
      sessionStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    };
    var saveQueueState = function (st) { sessionStorage.setItem("aurora_radio_q_" + canal, JSON.stringify(st)); };

    var qState = getQueueState(playList);
    var loadedOnce = false;
    var on = false;
    var vols = [1, 0.6, 0.25, 0];
    var vIdx = Math.max(0, vols.indexOf(parseFloat(localStorage.getItem("aurora_radio_vol") ?? "1")));
    var volBtn = document.getElementById("radio-vol");

    var renderPlayBtn = function (playing) {
      btn.textContent = playing ? "❚❚ pause" : "▶\uFE0E play";
      btn.setAttribute("aria-pressed", String(!!playing));
      btn.setAttribute("data-cursor-label", playing ? "pause" : "play");
    };
    var playAudio = function () {
      if (!aud.src) return;
      renderPlayBtn(true);
      aud.play().catch(function () { on = false; renderPlayBtn(false); });
    };
    var applyVol = function () {
      var v = vols[vIdx];
      aud.volume = v;
      if (volBtn) volBtn.textContent = v === 0 ? "vol: mudo" : "vol: " + Math.round(v * 100) + "%";
    };
    if (volBtn) volBtn.addEventListener("click", function () {
      vIdx = (vIdx + 1) % vols.length;
      localStorage.setItem("aurora_radio_vol", String(vols[vIdx]));
      applyVol();
    });
    applyVol();

    var tempo = document.getElementById("radio-tempo");
    var prog = document.getElementById("radio-prog");
    var progBar = document.getElementById("radio-prog-bar");
    var fmtTempo = function (sec) {
      if (!Number.isFinite(sec) || sec < 0) return "00:00";
      var t = Math.floor(sec);
      return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
    };
    var relogio = function () {
      var cur = fmtTempo(aud.currentTime || 0);
      var dur = fmtTempo(aud.duration);
      var pct = Number.isFinite(aud.duration) && aud.duration > 0
        ? Math.min(100, Math.max(0, (100 * aud.currentTime) / aud.duration)) : 0;
      if (tempo) tempo.textContent = cur + " / " + dur;
      if (prog) prog.style.width = pct + "%";
      if (progBar) {
        progBar.setAttribute("aria-valuenow", String(Math.round(pct)));
        progBar.setAttribute("aria-valuetext", cur + " de " + dur);
      }
    };
    aud.addEventListener("timeupdate", relogio);
    aud.addEventListener("loadedmetadata", relogio);
    aud.addEventListener("durationchange", relogio);
    aud.addEventListener("emptied", relogio);

    if (progBar && progBar.dataset.scrubBound !== "1") {
      progBar.dataset.scrubBound = "1";
      var dragging = false;
      var seekAt = function (clientX) {
        if (!Number.isFinite(aud.duration) || aud.duration <= 0) return;
        var rect = progBar.getBoundingClientRect();
        if (!rect.width) return;
        var ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        aud.currentTime = ratio * aud.duration;
        relogio();
      };
      progBar.addEventListener("pointerdown", function (e) {
        dragging = true;
        progBar.setPointerCapture?.(e.pointerId);
        seekAt(e.clientX);
      });
      progBar.addEventListener("pointermove", function (e) { if (dragging) seekAt(e.clientX); });
      var stopDrag = function () { dragging = false; };
      progBar.addEventListener("pointerup", stopDrag);
      progBar.addEventListener("pointercancel", stopDrag);
      progBar.addEventListener("keydown", function (e) {
        if (!Number.isFinite(aud.duration) || aud.duration <= 0) return;
        if (e.key === "ArrowRight") { e.preventDefault(); aud.currentTime = Math.min(aud.duration, aud.currentTime + 5); relogio(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); aud.currentTime = Math.max(0, aud.currentTime - 5); relogio(); }
      });
    }

    aud.addEventListener("play", function () { renderPlayBtn(true); });
    aud.addEventListener("playing", function () { resumePendente = false; anunciarPlay(); box.classList.add("tocando"); renderPlayBtn(true); });
    ["pause", "emptied"].forEach(function (e) {
      aud.addEventListener(e, function () {
        box.classList.remove("tocando");
        if (aud.paused && !aud.ended) {
          on = false;
          resumePendente = false;
          renderPlayBtn(false);
          sessionStorage.removeItem("aurora_radio_pos");
        }
      });
    });
    aud.addEventListener("timeupdate", function () {
      if (aud.src && !aud.paused) {
        sessionStorage.setItem("aurora_radio_pos", JSON.stringify({ src: aud.getAttribute("src"), t: aud.currentTime }));
      }
    });

    var loadCurrentFromQueue = function (autoPlay, restoreTime) {
      restoreTime = restoreTime || 0;
      playList = getPlayList();
      if (!playList.length) return;
      if (!qState || qState.order.length !== playList.length) qState = getQueueState(playList);
      saveQueueState(qState);
      var trackIdx = qState.order[qState.pos] ?? 0;
      var item = playList[trackIdx];
      loadedOnce = true;
      var trackText = item.faixa + " — " + item.artista;
      nowEl.textContent = trackText;
      document.querySelectorAll(".telemetria-faixa").forEach(function (el) { el.textContent = trackText; });
      if (item.src) {
        if (aud.getAttribute("src") !== item.src) aud.src = item.src;
        if (restoreTime > 0) {
          aud.addEventListener("loadedmetadata", function () {
            if (restoreTime < aud.duration) aud.currentTime = restoreTime;
          }, { once: true });
        }
        if (on || autoPlay) { on = true; playAudio(); } else { renderPlayBtn(false); }
      } else {
        aud.removeAttribute("src");
        aud.load();
        on = false;
        renderPlayBtn(false);
      }
    };

    var avancar = function (passo, autoPlay) {
      if (autoPlay === undefined) autoPlay = on;
      playList = getPlayList();
      if (!playList.length) return;
      sessionStorage.removeItem("aurora_radio_pos");
      if (passo > 0) {
        if (qState.pos + 1 < qState.order.length) qState.pos += 1;
        else {
          var ultimoIdx = qState.order[qState.pos];
          var ultimoArt = (playList[ultimoIdx]?.artista || "").trim().toLowerCase();
          qState = { order: criarFilaAleatoria(playList, ultimoArt), pos: 0 };
        }
      } else if (passo < 0) {
        if (qState.pos > 0) qState.pos -= 1;
        else qState.pos = qState.order.length - 1;
      }
      loadCurrentFromQueue(autoPlay, 0);
    };

    document.getElementById("radio-prev")?.addEventListener("click", function () { on = true; avancar(-1, true); });
    document.getElementById("radio-next")?.addEventListener("click", function () { on = true; avancar(1, true); });

    if (!aud.dataset.seqBound) {
      aud.dataset.seqBound = "1";
      aud.addEventListener("ended", function () { on = true; avancar(1, true); });
      aud.addEventListener("error", function () { if (on && playList.length > 1) avancar(1, true); });
    }

    var ID_FILA = Math.random().toString(36).slice(2);
    var meuPlayTs = 0;
    var cdlCanal = null;
    try { cdlCanal = new BroadcastChannel("aurora-radio"); } catch (e) {}
    var cederFila = function (ts, idRemoto) {
      if (!(ts > meuPlayTs || (ts === meuPlayTs && idRemoto > ID_FILA))) return;
      meuPlayTs = 0;
      resumePendente = false;
      if (!aud.paused) aud.pause();
      on = false;
      renderPlayBtn(false);
      box.classList.remove("tocando");
      sessionStorage.removeItem("aurora_radio_pos");
    };
    if (cdlCanal) {
      cdlCanal.addEventListener("message", function (ev) {
        var d = ev.data || {};
        if (d && d.type === "play" && d.id !== ID_FILA) cederFila(d.ts || 0, d.id || "");
      });
    } else {
      window.addEventListener("storage", function (ev) {
        if (ev.key !== "aurora_radio_play_ts" || !ev.newValue) return;
        var partes = String(ev.newValue).split(":");
        cederFila(parseInt(partes[0], 10) || 0, partes[1] || "");
      });
    }
    var anunciarPlay = function () {
      meuPlayTs = Date.now();
      if (cdlCanal) { try { cdlCanal.postMessage({ type: "play", id: ID_FILA, ts: meuPlayTs }); } catch (e) {} }
      else { try { localStorage.setItem("aurora_radio_play_ts", meuPlayTs + ":" + ID_FILA); } catch (e) {} }
    };

    var resumePendente = false;
    var aoTocarRetomar = function () {
      if (!resumePendente) return;
      resumePendente = false;
      document.removeEventListener("pointerdown", aoTocarRetomar, true);
      document.removeEventListener("keydown", aoTocarRetomar, true);
      if (aud.paused) { on = true; playAudio(); }
    };

    var sync = function (forcePlay) {
      if (!loadedOnce) {
        var restoreT = 0;
        var retomar = false;
        try {
          var saved = JSON.parse(sessionStorage.getItem("aurora_radio_pos") || "null");
          var curItem = playList[qState.order[qState.pos]];
          if (saved && curItem && saved.src === curItem.src && saved.t > 0) { restoreT = saved.t; retomar = true; }
        } catch (e) {}
        var autoRetomar = retomar && document.visibilityState === "visible";
        loadCurrentFromQueue(on || autoRetomar || !!forcePlay, restoreT);
        if (retomar) {
          resumePendente = true;
          var tentarAuto = function () {
            if (!resumePendente || !aud.paused) return;
            if (document.visibilityState !== "visible") return;
            on = true;
            playAudio();
          };
          if (document.visibilityState === "visible") setTimeout(tentarAuto, 250);
          document.addEventListener("visibilitychange", function () {
            if (document.visibilityState === "visible") tentarAuto();
          });
          setTimeout(function () {
            if (resumePendente && aud.paused) {
              document.addEventListener("pointerdown", aoTocarRetomar, true);
              document.addEventListener("keydown", aoTocarRetomar, true);
            }
          }, 800);
        }
      } else if (on || forcePlay) playAudio();
      renderPlayBtn(on);
    };

    canalBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var novo = b.dataset.canal;
        if (!novo || novo === canal) return;
        canal = novo;
        localStorage.setItem("aurora_radio_canal", canal);
        sessionStorage.removeItem("aurora_radio_pos");
        renderCanais();
        playList = getPlayList();
        qState = getQueueState(playList);
        loadCurrentFromQueue(on, 0);
      });
    });

    btn.addEventListener("click", function () {
      if (aud.paused) {
        on = true;
        if (!loadedOnce) loadCurrentFromQueue(true, 0);
        else playAudio();
      } else {
        on = false;
        aud.pause();
        renderPlayBtn(false);
      }
    });

    sync(false);
  }

  /* ============ referências (mortos rotator) ============ */
  function initRotator() {
    var rot = document.getElementById("rot");
    if (!rot || rot.dataset.ready === "1") return;
    rot.dataset.ready = "1";
    if (window._rotTimer) clearInterval(window._rotTimer);
    var items;
    try { items = JSON.parse(rot.dataset.items); } catch (e) { return; }
    if (!items || !items.length) return;
    var idx = 0, manualPaused = false, hoverPaused = false;
    var face = rot.querySelector("img");
    var nome = rot.querySelector(".rotator-nome");
    var anos = rot.querySelector(".rotator-anos");
    var linha = rot.querySelector(".rotator-linha");
    var link = rot.querySelector(".rotator-ficha");
    var txt = rot.querySelector(".rotator-txt");
    var show = function (i) {
      var it = items[i];
      var troca = function () {
        face.src = it.img; face.alt = it.name;
        nome.textContent = it.name;
        anos.textContent = it.years;
        linha.textContent = it.line;
        link.href = it.url;
        if (txt) txt.classList.remove("trocando");
      };
      if (reduce || !txt) { troca(); return; }
      txt.classList.add("trocando");
      setTimeout(troca, 180);
    };
    var tick = function () {
      if (!manualPaused && !hoverPaused) { idx = (idx + 1) % items.length; show(idx); }
    };
    rot.addEventListener("mouseenter", function () { hoverPaused = true; });
    rot.addEventListener("mouseleave", function () { hoverPaused = false; });
    rot.addEventListener("focusin", function () { hoverPaused = true; });
    rot.addEventListener("focusout", function () { hoverPaused = false; });
    var rpause = document.getElementById("rpause");
    if (rpause) rpause.addEventListener("click", function (e) {
      e.stopPropagation();
      manualPaused = !manualPaused;
      rpause.setAttribute("aria-pressed", String(manualPaused));
      rpause.textContent = manualPaused ? "retomar" : "pausar";
    });
    if (!reduce) window._rotTimer = setInterval(tick, 3000);
  }

  /* ============ amanhecer (canvas pixel) ============ */
  function initAmanhecer() {
    var tela = document.getElementById("amanhecer");
    if (!tela || tela.dataset.ativo === "1") return;
    tela.dataset.ativo = "1";
    var W = 240, H = 96, HZ = 66;
    var BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(function (v) { return (v + 0.5) / 16; });
    var NOITE = [[13,0,40],[22,0,62],[32,0,105],[58,14,120],[88,30,130]];
    var DIA = [[46,12,120],[104,40,150],[190,70,140],[245,130,100],[255,196,90]];
    function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
    function suave(a, b, x) { var k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }
    function ruido(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
    function quadro(px, t) {
      var c = t % 24;
      var p = suave(2, 15, c) * (1 - suave(21, 24, c));
      var ceu = NOITE.map(function (n, i) { return mix(n, DIA[i], p); });
      var sx = 120, sy = HZ + 16 - 40 * p;
      var nx = (t * 6) % (W + 40) - 20;
      var falha = ruido(Math.floor(t * 8)) > 0.9;
      for (var y = 0; y < H; y++) {
        var desvio = (falha && ruido(Math.floor(y / 3) + Math.floor(t * 8)) > 0.86) ? Math.round(ruido(y + t) * 12 - 6) : 0;
        for (var x0 = 0; x0 < W; x0++) {
          var x = x0 - desvio;
          var d = BAYER[(y & 3) * 4 + (x0 & 3)];
          var mar = y >= HZ;
          var yy = mar ? HZ - (y - HZ) * 1.8 : y;
          var idxFaixa = Math.min(4, Math.max(0, Math.floor((yy / HZ) * 4 + d)));
          var cor = ceu[idxFaixa];
          if (!mar) {
            if (p < 0.5 && ruido(x * 13 + y * 71) > 0.992 && ruido(x + Math.floor(t * 2)) > 0.25) cor = [255, 246, 224];
            for (var k = 0; k < 2; k++) {
              var base = 20 + k * 13 + 7 * Math.sin(x / (23 + k * 9) + t * (0.7 - k * 0.25)) + 3 * Math.sin(x / 7 - t);
              var alt = base - y;
              var f = alt > 0 && alt < 22 ? (1 - alt / 22) * (0.55 + 0.45 * Math.sin(x / 3 + t * 2 + k)) * (1 - p * 0.8) : 0;
              if (f > d) cor = k ? [178, 102, 255] : [96, 240, 190];
            }
          }
          var dx = x - sx, dy = yy - sy, r = Math.hypot(dx, dy);
          if (p > 0.05 && r > 16 && r < 16 + 46 * p && Math.sin(Math.atan2(dy, dx) * 24 + t * 0.8) > 0.55 && 1 - (r - 16) / (46 * p) > d) cor = [255, 183, 3];
          if (r < 15 && !(dy > 3 && y % 4 === 0)) cor = r < 7 ? [255, 246, 224] : [255, 213, 74];
          if (mar) {
            var onda = Math.sin(y * 2.3 + t * 3 + Math.sin(x / 11 + y));
            var brilho = Math.abs(x - sx) < 5 + (y - HZ) * 0.8 && onda > 0.35 && p > d * 0.6;
            cor = brilho ? [255, 206, 100] : mix(cor, [13, 0, 40], onda > 0.7 ? 0.25 : 0.55);
            if (y === HZ) cor = mix(ceu[4], [255, 246, 224], p * 0.5);
          }
          var bx = x - Math.round(nx);
          var by = y - (HZ + 3 + Math.round(Math.sin(t * 2)));
          var casco = by >= 0 && by < 4 && Math.abs(bx) < 11 - by * 2;
          var mastro = (bx === -3 || bx === 4) && by < 0 && by > -15;
          var vela = by < -2 && by > -13 && [-3, 4].some(function (m) { return bx > m && bx < m + 3 + 3 * Math.sin(((by + 13) / 10) * Math.PI); });
          if (casco || mastro || vela) cor = [13, 0, 40];
          var i = (y * W + x0) * 4;
          px[i] = cor[0]; px[i+1] = cor[1]; px[i+2] = cor[2]; px[i+3] = 255;
        }
      }
    }
    var ctx = tela.getContext("2d");
    if (!ctx) return;
    var img = ctx.createImageData(W, H);
    var inicio = Date.now();
    // o desenho vem sempre do relógio de parede: o ciclo de 24s roda em loop
    // sozinho e nunca pausa — nem com a janela escondida (o Chrome só reduz a
    // frequência do timer em segundo plano; ao voltar, o quadro já está no
    // ponto certo do ciclo, sem salto nem deriva).
    function desenhar() {
      quadro(img.data, (Date.now() - inicio) / 1000);
      ctx.putImageData(img, 0, 0);
    }
    desenhar();
    if (reduce) {
      inicio = Date.now() - 16000; // frame do meio-dia, estático
      desenhar();
      return;
    }
    setInterval(desenhar, 110); // sempre ligado, para sempre
    var toqueY = 0, toqueX = 0;
    tela.addEventListener("pointerdown", function (e) { toqueX = e.clientX; toqueY = e.clientY; }, { passive: true });
    tela.addEventListener("click", function (e) {
      if (e.pointerType === "touch" && (Math.abs(e.clientX - toqueX) > 10 || Math.abs(e.clientY - toqueY) > 10)) return;
      inicio = Date.now(); // clique/toque reinicia o amanhecer
      desenhar();
    });
  }

  /* ============ dateline: hoje client-side ============ */
  function initHoje() {
    var hoje = document.getElementById("hoje");
    if (hoje) {
      var d = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "long", year: "numeric" });
      hoje.textContent = (hoje.dataset.prefixo || "aurora ·") + " " + d;
    }
  }

  /* ============ manifesto: jump + hash ============ */
  function initManifesto() {
    var gatilho = document.getElementById("abrir-manifesto");
    var manif = document.getElementById("manifesto");
    if (gatilho && manif && gatilho.dataset.ligado !== "1") {
      gatilho.dataset.ligado = "1";
      gatilho.addEventListener("click", function () {
        manif.open = true;
        manif.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    }
    if (manif && location.hash === "#manifesto") manif.open = true;
  }

  /* ============ emblema: gira só no clique ============ */
  function initSol() {
    var sun = document.getElementById("sun");
    if (!sun || sun.dataset.ready === "1") return;
    sun.dataset.ready = "1";
    var turns = 0;
    sun.addEventListener("click", function () {
      if (reduce) return;
      turns += 1;
      sun.style.setProperty("--crest-turn", turns * 360 + "deg");
    });
  }

  /* ============ recibo de sessão (rodapé) ============ */
  function initSessao() {
    var inicio = Number(sessionStorage.getItem("aurora_sessao_inicio") || "0");
    if (!inicio || Number.isNaN(inicio)) {
      inicio = Date.now();
      sessionStorage.setItem("aurora_sessao_inicio", String(inicio));
    }
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var atualizar = function () {
      var tempoEl = document.getElementById("sessao-tempo");
      var agoraEl = document.getElementById("sessao-agora");
      if (tempoEl) {
        var diff = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
        tempoEl.textContent = "SESSÃO: " + pad(Math.floor(diff / 60)) + "m" + pad(diff % 60) + "s";
      }
      if (agoraEl) {
        var d = new Date();
        agoraEl.textContent = pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear() + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
      }
    };
    atualizar();
    if (window._sessaoTimer) clearInterval(window._sessaoTimer);
    window._sessaoTimer = setInterval(atualizar, 1000);
  }

  /* ============ contador de visitantes (y2k) ============ */
  function initContador() {
    var el = document.getElementById("contador");
    if (!el || el.dataset.ready === "1") return;
    el.dataset.ready = "1";
    var valor;
    var contar = async function () {
      try {
        if (new URLSearchParams(location.search).has("dev")) localStorage.setItem("aurora_dev", "1");
        if (valor === undefined) {
          var oficial = location.hostname.endsWith("ligaurora.com.br");
          var dev = localStorage.getItem("aurora_dev") === "1";
          var novo = oficial && !dev && !sessionStorage.getItem("aurora_visita");
          var r = await fetch("https://abacus.jasoncameron.dev/" + (novo ? "hit" : "get") + "/ligaurora.com.br/visitantes2");
          if (!r.ok) return;
          valor = (await r.json()).value;
          if (novo) sessionStorage.setItem("aurora_visita", "1");
        }
        el.textContent = "";
        for (const d of String(valor).padStart(6, "0")) {
          var b = document.createElement("b");
          b.textContent = d;
          el.appendChild(b);
        }
      } catch (e) {}
    };
    contar();
  }

  /* ============ publicações: ordenar arquivo ============ */
  function initOrdenar() {
    var ordenar = document.getElementById("ordenar");
    var arquivo = document.querySelector(".ledger");
    if (!ordenar || !arquivo || ordenar.dataset.ready === "1") return;
    ordenar.dataset.ready = "1";
    var desc = true;
    ordenar.addEventListener("click", function () {
      desc = !desc;
      var rows = [...arquivo.querySelectorAll(".row")];
      rows.sort(function (a, b) {
        var da = Number(a.dataset.ordem || 0), db = Number(b.dataset.ordem || 0);
        return desc ? db - da : da - db;
      });
      rows.forEach(function (r) { arquivo.appendChild(r); });
      ordenar.textContent = desc ? "ordem ↓" : "ordem ↑";
      ordenar.setAttribute("aria-pressed", String(!desc));
    });
  }

  /* ============ acervo: filtros + busca ============ */
  function initAcervo() {
    var filtros = document.getElementById("acervo-filtros");
    var lista = document.getElementById("acervo-lista");
    if (!filtros || !lista || filtros.dataset.ready === "1") return;
    filtros.dataset.ready = "1";
    var busca = document.getElementById("acervo-busca");
    var tipoAtivo = "todos";
    var aplicar = function () {
      var q = (busca?.value || "").trim().toLowerCase();
      lista.querySelectorAll(".picks").forEach(function (sem) {
        var visiveis = 0;
        sem.querySelectorAll(".pick").forEach(function (p) {
          var okTipo = tipoAtivo === "todos" || (p.dataset.tipo || "") === tipoAtivo;
          var okBusca = !q || (p.dataset.busca || "").toLowerCase().includes(q);
          var mostra = okTipo && okBusca;
          p.style.display = mostra ? "" : "none";
          if (mostra) visiveis++;
        });
        sem.style.display = visiveis ? "" : "none";
      });
    };
    filtros.querySelectorAll("[data-filtro]").forEach(function (b) {
      b.addEventListener("click", function () {
        tipoAtivo = b.dataset.filtro;
        filtros.querySelectorAll("[data-filtro]").forEach(function (x) {
          var ativo = x === b;
          x.classList.toggle("ativo", ativo);
          x.setAttribute("aria-pressed", String(ativo));
        });
        aplicar();
      });
    });
    busca?.addEventListener("input", aplicar);
  }

  /* ============ pré-lista (assine) ============ */
  function initPreLista() {
    var form = document.getElementById("prelista-form");
    if (!form || form.dataset.ready === "1") return;
    form.dataset.ready = "1";
    var estado = document.getElementById("prelista-estado");
    var endpoint = form.dataset.endpoint || "";
    var chave = form.dataset.chave || "";
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var email = String(fd.get("email") || "").trim();
      var consentimento = fd.get("consentimento");
      var honeypot = String(fd.get("site") || "");
      if (honeypot) return;
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        estado.textContent = "informe um e-mail válido.";
        return;
      }
      if (!consentimento) {
        estado.textContent = "o consentimento é preciso para entrar na pré-lista.";
        return;
      }
      var registro = {
        email: email,
        consentimento: true,
        consentimento_texto: String(fd.get("consentimento_texto") || ""),
        consentimento_versao: String(fd.get("consentimento_versao") || ""),
        origem: String(fd.get("origem") || ""),
        data: new Date().toISOString(),
      };
      if (!endpoint) {
        estado.textContent = "a captação ainda não está ligada a um serviço de envio — em breve.";
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var rotulo = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "enviando…"; }
      try {
        if (chave) registro.chave = chave;
        var resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(registro),
        });
        if (resp.ok) {
          estado.textContent = "registado: e-mail e consentimento guardados na pré-lista.";
          form.reset();
        } else {
          estado.textContent = "não foi possível registar agora — tente de novo em instantes.";
        }
      } catch (err) {
        estado.textContent = "falha de rede — tente de novo.";
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = rotulo; }
      }
    });
  }

  /* ============ leitor: sidenotes + citação ============ */
  function initLeitor() {
    var article = document.getElementById("leitor-artigo");
    var prose = article?.querySelector(".leitor-prosa");
    var floatBtn = document.getElementById("citar-trecho");
    var copyBtn = document.getElementById("copiar-citacao");
    if (!article || !prose) return;

    var titulo = article.dataset.titulo || document.title;
    var autor = article.dataset.autor || "Aurora Coletivo";

    var copyText = async function (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
      }
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    };

    // ---- sidenotes ----
    var mdSection = prose.querySelector("section[data-footnotes]");
    var collected = [];
    var hiddenBlocks = [];
    if (mdSection) {
      hiddenBlocks.push(mdSection);
      var refs = [...prose.querySelectorAll("sup a[data-footnote-ref], a[data-footnote-ref]")];
      refs.forEach(function (ref, index) {
        var href = ref.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        var targetId = href.slice(1);
        var li = mdSection.querySelector("#" + CSS.escape(targetId));
        if (!li) return;
        var clone = li.cloneNode(true);
        clone.querySelectorAll("[data-footnote-backref], .data-footnote-backref").forEach(function (b) { b.remove(); });
        var num = (ref.textContent || "").trim() || String(index + 1);
        collected.push({ ref: ref, num: num, html: clone.innerHTML.trim() });
      });
    }

    var mq = matchMedia("(min-width: 1100px)");
    var rail = null;
    var noteEls = [];
    var rafId = 0;

    var clearActive = function () { noteEls.forEach(function (n) { n.classList.remove("ativa"); }); };

    var renderSidenotes = function () {
      if (!collected.length) return;
      if (!mq.matches) {
        article.classList.remove("has-sidenotes");
        if (rail) { rail.remove(); rail = null; }
        noteEls = [];
        hiddenBlocks.forEach(function (el) { el.removeAttribute("hidden"); });
        return;
      }
      article.classList.add("has-sidenotes");
      hiddenBlocks.forEach(function (el) { el.setAttribute("hidden", ""); });
      if (!rail) rail = article.querySelector(":scope > .sidenotes-rail");
      if (!rail) {
        rail = document.createElement("aside");
        rail.className = "sidenotes-rail";
        rail.setAttribute("aria-label", "notas marginais");
        article.appendChild(rail);
      } else {
        rail.textContent = "";
      }
      var rotulo = document.createElement("h2");
      rotulo.className = "sidenotes-titulo";
      rotulo.textContent = "notas";
      rail.appendChild(rotulo);

      noteEls = [];
      var gap = 10;
      var articleTop = article.getBoundingClientRect().top + window.scrollY;
      var lastBottom = rotulo.offsetTop + rotulo.offsetHeight + gap;
      collected.forEach(function (item, i) {
        var note = document.createElement("div");
        note.className = "sidenote";
        note.dataset.fn = String(i);
        note.innerHTML = '<span class="sidenote-num">' + item.num + '</span><div class="sidenote-body">' + item.html + "</div>";
        rail.appendChild(note);
        var refRect = item.ref.getBoundingClientRect();
        var desiredTop = Math.max(0, refRect.top + window.scrollY - articleTop);
        var top = Math.max(desiredTop, lastBottom ? lastBottom + gap : 0);
        note.style.top = top + "px";
        lastBottom = top + note.offsetHeight;
        noteEls.push(note);
      });
    };

    var schedule = function () {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () { rafId = 0; renderSidenotes(); });
    };

    collected.forEach(function (item, i) {
      var highlight = function () { clearActive(); if (noteEls[i]) noteEls[i].classList.add("ativa"); };
      var onClick = function (e) {
        if (!mq.matches || !noteEls[i]) return;
        e.preventDefault();
        highlight();
        noteEls[i].scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      };
      item.ref.addEventListener("mouseenter", highlight);
      item.ref.addEventListener("focus", highlight);
      item.ref.addEventListener("mouseleave", clearActive);
      item.ref.addEventListener("blur", clearActive);
      item.ref.addEventListener("click", onClick);
    });

    window.addEventListener("resize", schedule);
    prose.addEventListener("load", function (e) { if (e.target instanceof HTMLImageElement) schedule(); }, true);
    if (mq.addEventListener) mq.addEventListener("change", schedule);
    // o layout assenta depois da primeira pintura (troca das fontes web Arimo,
    // imagens tardias) — e rAF/ResizeObserver não correm em aba oculta, então
    // além do agendamento por quadros também renderiza direto em passes de
    // temporizador (que disparam em qualquer contexto). Idempotente: a mesma
    // matemática, só que medindo o layout já assentado.
    var assentar = function () { renderSidenotes(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(assentar);
    if (document.readyState === "complete") assentar();
    else window.addEventListener("load", assentar, { once: true });
    [400, 1500, 4000].forEach(function (ms) { setTimeout(assentar, ms); });
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(schedule).observe(prose);
    renderSidenotes();

    // ---- citação ----
    var floatTimer = 0, copyTimer = 0;
    var getSelected = function () {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return "";
      var range = sel.getRangeAt(0);
      if (!prose.contains(range.commonAncestorContainer)) return "";
      return sel.toString().replace(/\s+/g, " ").trim();
    };
    var formatar = function (trecho) {
      var url = window.location.href;
      if (trecho) return '"' + trecho + '" — ' + autor + ', "' + titulo + '", Aurora Coletivo (' + url + ")";
      return autor + ', "' + titulo + '", Aurora Coletivo (' + url + ")";
    };
    var hideFloat = function () {
      if (!floatBtn) return;
      floatBtn.hidden = true;
      floatBtn.classList.remove("copiado");
      floatBtn.textContent = "citar trecho";
    };
    var positionFloat = function () {
      if (!floatBtn) return;
      var text = getSelected();
      if (!text) { hideFloat(); return; }
      var sel = window.getSelection();
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) { hideFloat(); return; }
      floatBtn.textContent = "citar trecho";
      floatBtn.classList.remove("copiado");
      floatBtn.hidden = false;
      var btnW = floatBtn.offsetWidth || 100;
      var btnH = floatBtn.offsetHeight || 28;
      var topAbove = rect.top - btnH - 8;
      var top = topAbove > 64 ? topAbove : rect.bottom + 8;
      var left = Math.min(window.innerWidth - btnW - 12, Math.max(12, rect.left + rect.width / 2 - btnW / 2));
      floatBtn.style.top = Math.round(top) + "px";
      floatBtn.style.left = Math.round(left) + "px";
    };
    var onSelectionCheck = function () { requestAnimationFrame(positionFloat); };
    document.addEventListener("mouseup", onSelectionCheck);
    document.addEventListener("keyup", onSelectionCheck);
    document.addEventListener("touchend", onSelectionCheck);
    document.addEventListener("mousedown", function (e) {
      if (floatBtn && e.target !== floatBtn && !floatBtn.hidden) {
        requestAnimationFrame(function () { if (!getSelected()) hideFloat(); });
      }
    });
    window.addEventListener("scroll", hideFloat, { passive: true });
    floatBtn?.addEventListener("mousedown", function (e) { e.preventDefault(); });
    floatBtn?.addEventListener("click", async function () {
      var text = getSelected();
      if (!text || !floatBtn) return;
      var ok = await copyText(formatar(text));
      if (!ok) return;
      floatBtn.textContent = "copiado";
      floatBtn.classList.add("copiado");
      clearTimeout(floatTimer);
      floatTimer = window.setTimeout(function () {
        hideFloat();
        window.getSelection()?.removeAllRanges();
      }, 1500);
    });
    copyBtn?.addEventListener("click", async function () {
      if (!copyBtn) return;
      var ok = await copyText(formatar(getSelected()));
      if (!ok) return;
      copyBtn.textContent = "copiado";
      copyBtn.classList.add("copiado");
      clearTimeout(copyTimer);
      copyTimer = window.setTimeout(function () {
        copyBtn.textContent = "copiar citação";
        copyBtn.classList.remove("copiado");
      }, 1800);
    });
  }

  /* ============ anel de cursor (pointer fine) ============ */
  function initAnel() {
    if (!matchMedia("(pointer: fine)").matches) return;
    var anel = document.getElementById("anel");
    if (!anel || anel.dataset.ready === "1") return;
    anel.dataset.ready = "1";
    var label = anel.querySelector("span");
    var rotulos = [
      ["#radio-box", "ouvir"],
      [".pick[href]", "abrir"],
      [".ledger .row", "ler"],
      [".marquee-trilha a", "abrir"],
    ];
    var x = 0, y = 0, ax = 0, ay = 0, quadro = 0;
    var loop = function () {
      ax += (x - ax) * (reduce ? 1 : 0.22);
      ay += (y - ay) * (reduce ? 1 : 0.22);
      anel.style.transform = "translate(" + ax + "px," + ay + "px)";
      quadro = requestAnimationFrame(loop);
    };
    document.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY;
      if (!anel.classList.contains("visivel")) {
        anel.classList.add("visivel");
        ax = x; ay = y;
        if (!quadro) loop();
      }
      var alvo = e.target.closest?.("a, button, [data-cursor-label], input, [role='slider']");
      anel.classList.toggle("ativo", !!alvo);
      var txt = "";
      if (alvo) {
        txt = alvo.getAttribute("data-cursor-label") || "";
        if (!txt) {
          for (const [sel, rot] of rotulos) {
            if (alvo.matches?.(sel) || alvo.closest?.(sel)) { txt = rot; break; }
          }
        }
      }
      if (label) label.textContent = txt;
    }, { passive: true });
    document.addEventListener("mouseleave", function () {
      anel.classList.remove("visivel");
      if (quadro) { cancelAnimationFrame(quadro); quadro = 0; }
    });
  }

  /* ============ boot ============ */
  function boot() {
    initTema();
    initPainel();
    initStrips();
    initMarqueePausa();
    initRadio();
    initRotator();
    initAmanhecer();
    initHoje();
    initManifesto();
    initSol();
    initSessao();
    initContador();
    initOrdenar();
    initAcervo();
    initPreLista();
    initLeitor();
    initAnel();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  var rt;
  addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { document.querySelectorAll(".ticker-trilha, .marquee-trilha").forEach(fillTrack); }, 200);
  });
})();