/* ============================================================
   中国机器人进行时 · 渲染引擎（原生JS，无依赖）
   数据来源见 assets/js/data.js
   ============================================================ */
(function () {
  "use strict";

  var D = window.CRP;
  var $ = function (sel) { return document.querySelector(sel); };

  var CATS = (D.ui && D.ui.cats) || {
    embodied: { name: "人形·具身", ico: "🤖" },
    home: { name: "家用服务", ico: "🏠" },
    service: { name: "商用服务", ico: "🍜" },
    logistics: { name: "城市物流·低空", ico: "🚚" },
    extreme: { name: "极限·专业", ico: "🏗️" },
    global: { name: "出海·全球", ico: "🌐" }
  };

  var LEVELS = (D.ui && D.ui.levels) || [
    { rank: "L1", name: "概念验证", color: "#7c8598", desc: "实验室、发布会、赛事与极限任务——证明能做出来" },
    { rank: "L2", name: "试点落地", color: "#8b7cff", desc: "进入真实场景小批量试运行，跑通商业闭环" },
    { rank: "L3", name: "规模商用", color: "#38e1ff", desc: "跨城市、成千上万台部署，客户主动买单" },
    { rank: "L4", name: "常态基建", color: "#34d399", desc: "像水电一样日常运转，用户几乎意识不到它是机器人" }
  ];

  var UI = D.ui || {};

  /* ---------- 工具 ---------- */
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fallbackImg(cat) {
    var c = CATS[cat] || CATS.extreme;
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='400'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='#0b1120'/><stop offset='1' stop-color='#131b33'/></linearGradient></defs>" +
      "<rect width='640' height='400' fill='url(#g)'/>" +
      "<circle cx='320' cy='168' r='86' fill='none' stroke='#38e1ff' stroke-opacity='.35' stroke-width='2'/>" +
      "<circle cx='320' cy='168' r='60' fill='none' stroke='#8b7cff' stroke-opacity='.35' stroke-width='2'/>" +
      "<text x='320' y='192' font-size='72' text-anchor='middle'>" + c.ico + "</text>" +
      "<text x='320' y='298' font-size='20' fill='#8b94a8' text-anchor='middle' font-family='sans-serif'>" + c.name + " · 场景示意图</text></svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  /* ---------- Hero 快报 ---------- */
  function renderHeroChips() {
    var box = $("#heroChips");
    if (!box) return;
    box.innerHTML = (D.heroChips || []).map(function (c) {
      return '<div class="hero-chip"><b>' + c.num + '</b><span>' + c.label + '</span></div>';
    }).join("");
  }

  /* ---------- 数据总览（数字滚动） ---------- */
  function renderStats() {
    var grid = $("#statsGrid");
    if (!grid) return;
    grid.innerHTML = (D.stats || []).map(function (s, i) {
      return '<div class="stat-card rv" style="transition-delay:' + (i % 3) * 0.08 + 's">' +
        '<div class="stat-num" data-target="' + s.target + '" data-decimals="' + (s.decimals || 0) + '">' +
        '<span class="val">' + (0).toFixed(s.decimals || 0) + '</span><span class="unit">' + s.unit + '</span></div>' +
        '<div class="stat-label">' + s.label + '</div>' +
        '<div class="stat-note">' + (s.note || "") + '</div></div>';
    }).join("");
  }

  var counted = false;
  function countUp() {
    if (counted) return;
    var els = document.querySelectorAll("#statsGrid .stat-num");
    if (!els.length) return;
    counted = true;
    els.forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-target"));
      var dec = parseInt(el.getAttribute("data-decimals"), 10) || 0;
      var dur = 1400, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.querySelector(".val").textContent = fmt((target * eased).toFixed(dec));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ---------- 场景卡片 ---------- */
  var activeCat = "all";

  function cardHTML(s, idx) {
    var cat = CATS[s.cat] || CATS.extreme;
    var lvl = LEVELS[s.level - 1];
    var imgBase = UI.imgBase || "assets/img/";
    var img = s.img ? (imgBase + s.img) : "";
    var stats = (s.stats || []).map(function (st) {
      return '<div class="stat-pill"><b>' + st[0] + '</b><span>' + st[1] + '</span></div>';
    }).join("");
    return '<article class="card rv" id="card-' + s.id + '" data-cat="' + s.cat + '" data-level="' + s.level + '" style="transition-delay:' + (idx % 3) * 0.07 + 's">' +
      '<div class="card-media" data-id="' + s.id + '">' +
      '<span class="badge lvl' + s.level + '">' + lvl.rank + " " + lvl.name + '</span>' +
      '<span class="cat-tag">' + cat.name + '</span>' +
      (img ? '<img loading="lazy" src="' + img + '" alt="' + s.title + '" data-fb="' + s.cat + '">' : '<div class="media-fallback">' + cat.ico + '</div>') +
      ((s.video || s.yt || s.ig) ? '<button class="play-btn" data-bv="' + (s.video || "") + '" data-yt="' + (s.yt || "") + '" data-tw="' + (s.tw || "") + '" data-ig="' + (s.ig || "") + '" data-vt="' + (s.videoTitle || s.title) + '" data-nb="' + (s.videoEn || "") + '" data-ny="' + (s.ytNote || "") + '" data-nt="' + (s.twNote || "") + '" data-ni="' + (s.igNote || "") + '">▶ ' + (UI.watchVideo || "看视频") + '</button>' : "") +
      '</div>' +
      '<div class="card-body">' +
      '<h3 class="card-title">' + s.title + '</h3>' +
      '<div class="card-meta"><span>' + s.company + '</span><span class="sep">·</span><span>' + s.place + '</span><span class="sep">·</span><span>' + s.date + '</span></div>' +
      '<p class="card-desc">' + s.desc + '</p>' +
      (stats ? '<div class="card-stats">' + stats + '</div>' : "") +
      '<div class="card-foot"><span>' + (s.levelNote || "") + '</span>' +
      (s.source ? '<a href="' + s.source + '" target="_blank" rel="noopener">来源 ↗</a>' : "") + '</div>' +
      '</div></article>';
  }

  function renderCards() {
    var grid = $("#cardsGrid");
    if (!grid) return;
    var list = (D.scenarios || []).slice().sort(function (a, b) { return (b.weight || 0) - (a.weight || 0); });
    grid.innerHTML = list.map(cardHTML).join("");

    // 图片加载失败 → 分类占位图
    grid.querySelectorAll("img[data-fb]").forEach(function (img) {
      img.addEventListener("error", function () {
        var fb = document.createElement("div");
        fb.className = "media-fallback";
        fb.innerHTML = (CATS[img.getAttribute("data-fb")] || CATS.extreme).ico;
        img.replaceWith(fb);
      });
    });

    // 视频弹窗
    grid.querySelectorAll(".play-btn").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        openModal({
          bv: btn.getAttribute("data-bv"),
          yt: btn.getAttribute("data-yt"),
          tw: btn.getAttribute("data-tw"),
          ig: btn.getAttribute("data-ig"),
          title: btn.getAttribute("data-vt"),
          videoEn: btn.getAttribute("data-nb"),
          ytNote: btn.getAttribute("data-ny"),
          twNote: btn.getAttribute("data-nt"),
          igNote: btn.getAttribute("data-ni")
        });
      });
    });
    // 点图片也可看视频
    grid.querySelectorAll(".card-media").forEach(function (m) {
      var bv = m.querySelector(".play-btn");
      if (bv) m.addEventListener("click", function () {
        openModal({
          bv: bv.getAttribute("data-bv"),
          yt: bv.getAttribute("data-yt"),
          tw: bv.getAttribute("data-tw"),
          ig: bv.getAttribute("data-ig"),
          title: bv.getAttribute("data-vt"),
          videoEn: bv.getAttribute("data-nb"),
          ytNote: bv.getAttribute("data-ny"),
          twNote: bv.getAttribute("data-nt"),
          igNote: bv.getAttribute("data-ni")
        });
      });
    });

    renderFilter();
  }

  /* ---------- 分类筛选 ---------- */
  function renderFilter() {
    var bar = $("#filterBar");
    var grid = $("#cardsGrid");
    if (!bar || !grid) return;
    var counts = { all: D.scenarios.length };
    D.scenarios.forEach(function (s) { counts[s.cat] = (counts[s.cat] || 0) + 1; });

    bar.innerHTML = '<button class="filter-chip active" data-cat="all">' + (UI.filterAll || "全部") + ' ' + counts.all + '</button>' +
      Object.keys(CATS).filter(function (k) { return counts[k]; }).map(function (k) {
        return '<button class="filter-chip" data-cat="' + k + '">' + CATS[k].ico + " " + CATS[k].name + ' ' + counts[k] + '</button>';
      }).join("") +
      '<span class="filter-count" id="filterCount">' + counts.all + ' ' + (UI.scenariosLive || "SCENARIOS / LIVE") + '</span>';

    bar.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCat = chip.getAttribute("data-cat");
        bar.querySelectorAll(".filter-chip").forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        applyFilter();
      });
    });
  }

  function applyFilter() {
    var shown = 0;
    document.querySelectorAll("#cardsGrid .card").forEach(function (card) {
      var ok = activeCat === "all" || card.getAttribute("data-cat") === activeCat;
      card.classList.toggle("hidden", !ok);
      if (ok) {
        shown++;
        // 筛选切换后立即显现可见卡片，避免依赖滚动观察器
        card.classList.add("in");
      }
    });
    var fc = $("#filterCount");
    if (fc) fc.textContent = shown + ' ' + (UI.scenariosLive || "SCENARIOS / LIVE");
  }

  /* ---------- 成熟度光谱 ---------- */
  function renderSpectrum() {
    var box = $("#spectrum");
    if (!box) return;
    box.innerHTML = LEVELS.map(function (lv, i) {
      var items = (D.scenarios || []).filter(function (s) { return s.level === i + 1; });
      return '<div class="level-card rv" style="--lc:' + lv.color + ';transition-delay:' + i * 0.08 + 's">' +
        '<div class="level-rank">' + lv.rank + " / MATURITY</div>" +
        '<div class="level-name">' + lv.name + '</div>' +
        '<div class="level-desc">' + lv.desc + '</div>' +
        '<div class="level-count">' + items.length + '<small>' + (UI.sceneUnit || "个场景") + '</small></div>' +
        '<div class="level-items">' + items.map(function (s) {
          return '<button class="level-item" data-target="card-' + s.id + '">' + s.title + '</button>';
        }).join("") + '</div></div>';
    }).join("");

    box.querySelectorAll(".level-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-target");
        var card = document.getElementById(id);
        if (!card) return;
        // 若被过滤隐藏，先恢复“全部”
        if (card.classList.contains("hidden")) {
          activeCat = "all";
          var allChip = document.querySelector('.filter-chip[data-cat="all"]');
          if (allChip) allChip.click();
        }
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.remove("flash");
        void card.offsetWidth;
        card.classList.add("flash");
      });
    });
  }

  /* ---------- 时间线 ---------- */
  function renderTimeline() {
    var box = $("#timelineList");
    if (!box) return;
    box.innerHTML = (D.timeline || []).map(function (t, i) {
      return '<div class="tl-item rv" style="transition-delay:' + Math.min(i, 4) * 0.06 + 's">' +
        '<div class="tl-date">' + t.date + '</div>' +
        '<div class="tl-title">' + t.title + '</div>' +
        '<div class="tl-desc">' + t.desc + '</div></div>';
    }).join("");
  }

  /* ---------- 深度观察 ---------- */
  function renderInsights() {
    var box = $("#insightGrid");
    if (!box) return;
    box.innerHTML = (D.insights || []).map(function (x, i) {
      return '<div class="insight-card rv' + (x.warn ? " warn" : "") + '" style="transition-delay:' + (i % 3) * 0.08 + 's">' +
        '<div class="ico">' + x.ico + '</div><h3>' + x.title + '</h3><p>' + x.desc + '</p></div>';
    }).join("");
  }

  /* ---------- 视频弹窗（多源：B站 / YouTube / X） ---------- */
  var modal = null, curSources = [], curMeta = {};

  function videoFrame(src, id) {
    if (src === "bv") return '<iframe src="https://player.bilibili.com/player.html?bvid=' + id +
      '&autoplay=0&danmaku=0&high_quality=1" allowfullscreen scrolling="no" frameborder="0"></iframe>';
    if (src === "yt") return '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '?rel=0&cc_load_policy=1&cc_lang_pref=en" allowfullscreen frameborder="0" style="border:0"></iframe>';
    if (src === "tw") return '<iframe src="https://platform.twitter.com/embed/Tweet.html?id=' + id +
      '&theme=dark" frameborder="0" style="border:0"></iframe>';
    if (src === "ig") return '<iframe src="https://www.instagram.com/reel/' + id +
      '/embed" frameborder="0" style="border:0" scrolling="no"></iframe>';
    return "";
  }

  function noteFor(src) {
    if (src === "yt") return curMeta.ytNote || curMeta.videoEn || "";
    if (src === "tw") return curMeta.twNote || "";
    if (src === "ig") return curMeta.igNote || "";
    return curMeta.videoEn || "";
  }

  function pickSource() {
    if (curSources.indexOf(UI.defaultVideo) >= 0) return UI.defaultVideo;
    return curSources[0];
  }

  function renderSourceUI() {
    var tabs = $("#modalTabs");
    var box = $("#modalVideo");
    var names = { bv: UI.srcBV || "B站", yt: UI.srcYT || "YouTube", tw: UI.srcX || "X", ig: UI.srcIG || "Instagram" };
    var labels = { bv: "📺 " + (UI.srcBV || "B站"), yt: "▶ " + (UI.srcYT || "YouTube"), tw: "𝕏 " + (UI.srcX || "X"), ig: "📸 " + (UI.srcIG || "Instagram") };
    if (!tabs) return;
    var active = pickSource();
    if (curSources.length > 1) {
      tabs.style.display = "flex";
      tabs.innerHTML = curSources.map(function (s) {
        return '<button class="src-tab' + (s === active ? " active" : "") + '" data-src="' + s + '">' + labels[s] + '</button>';
      }).join("");
      tabs.querySelectorAll(".src-tab").forEach(function (b) {
        b.addEventListener("click", function () {
          var s = b.getAttribute("data-src");
          tabs.querySelectorAll(".src-tab").forEach(function (x) { x.classList.remove("active"); });
          b.classList.add("active");
          showSource(s);
        });
      });
    } else {
      tabs.style.display = "none";
      tabs.innerHTML = "";
    }
  }

  function showSource(s) {
    var box = $("#modalVideo");
    var noteEl = $("#modalNote");
    var id = s === "bv" ? curMeta.bv : s === "yt" ? curMeta.yt : s === "tw" ? curMeta.tw : curMeta.ig;
    box.classList.toggle("tweet", s === "tw");
    box.innerHTML = videoFrame(s, id);
    if (noteEl) {
      var note = noteFor(s);
      noteEl.textContent = note ? "💡 " + (UI.enNotePrefix || "What you're seeing (EN)") + ": " + note : "";
      noteEl.style.display = note ? "block" : "none";
    }
  }

  function openModal(o) {
    if (!modal) return;
    curMeta = o || {};
    curSources = [];
    if (o.bv) curSources.push("bv");
    if (o.yt) curSources.push("yt");
    if (o.tw) curSources.push("tw");
    if (o.ig) curSources.push("ig");
    if (!curSources.length) return;
    $("#modalTitle").textContent = o.title || (UI.videoLabel || "视频");
    renderSourceUI();
    showSource(pickSource());
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    $("#modalVideo").innerHTML = "";
    document.body.style.overflow = "";
  }
  function initModal() {
    modal = $("#videoModal");
    if (!modal) return;
    $("#modalClose").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }

  /* ---------- 滚动体验 ---------- */
  function initScrollFx() {
    var bar = $("#progressBar");
    var toTop = $("#toTop");
    window.addEventListener("scroll", function () {
      var h = document.documentElement;
      var p = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
      if (bar) bar.style.width = p + "%";
      if (toTop) toTop.classList.toggle("show", h.scrollTop > 600);
    }, { passive: true });
    if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    // 显现动画 + 数字滚动触发（IO + 滚动扫描双保险）
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          if (en.target.closest("#statsGrid")) countUp();
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    function observeAll() {
      document.querySelectorAll(".rv:not(.in)").forEach(function (el) { io.observe(el); });
    }
    observeAll();
    // 卡片是动态渲染的，渲染后再观察一次
    setTimeout(observeAll, 60);

    // 兜底：视口内的未显现元素直接显现（防止 IO 失灵导致内容不可见）
    function sweepReveal() {
      document.querySelectorAll(".rv:not(.in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.96 && r.bottom > -40) {
          el.classList.add("in");
          if (el.closest("#statsGrid")) countUp();
        }
      });
    }
    window.addEventListener("scroll", sweepReveal, { passive: true });
    window.addEventListener("resize", sweepReveal, { passive: true });
    var sweepTimer = setInterval(sweepReveal, 900);
    setTimeout(function () { clearInterval(sweepTimer); sweepReveal(); }, 12000);
    sweepReveal();

    // 导航高亮
    var links = document.querySelectorAll("#navLinks a");
    var secs = ["data", "levels", "scenes", "timeline", "insight"].map(function (id) { return document.getElementById(id); });
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    secs.forEach(function (s) { if (s) io2.observe(s); });

    // 时钟
    var clock = $("#navClock");
    if (clock) {
      setInterval(function () {
        var d = new Date();
        var pad = function (x) { return (x < 10 ? "0" : "") + x; };
        clock.textContent = "SYS.ONLINE " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
      }, 1000);
    }
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var updated = $("#updatedDate");
    if (updated) updated.textContent = D.updated || "2026-11";
    renderHeroChips();
    renderStats();
    renderSpectrum();
    renderCards();
    renderTimeline();
    renderInsights();
    initModal();
    initScrollFx();
  });
})();
