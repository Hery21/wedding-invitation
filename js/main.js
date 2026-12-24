(function () {
  "use strict";
  var W = window.WEDDING;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build elements with textContent only, so guest messages can never inject HTML.
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.entries(props || {}).forEach(function (p) {
      if (p[0] in n) n[p[0]] = p[1]; else n.setAttribute(p[0], p[1]);
    });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }

  /* ---------- reload when a newer version has been deployed ---------- */
  // The deploy adds ?v=... to this script. pageshow also fires for tabs the browser restores.
  var version = new URL(document.currentScript.src).searchParams.get("v");
  if (version) addEventListener("pageshow", function () {
    fetch(location.href, { cache: "reload" }).then(function (r) { return r.text(); }).then(function (html) {
      var latest = (html.match(/main\.js\?v=(\w+)/) || [])[1];
      // Never interrupt a guest who is already reading, and never reload twice for one version.
      if (!latest || latest === version || !$("#cover") || sessionStorage.reloadedFor === latest) return;
      sessionStorage.reloadedFor = latest;
      location.reload();
    }).catch(function () {}); // offline: keep the page we have
  });

  /* ---------- fill in content from config.js ---------- */
  $$("[data-photo]").forEach(function (i) { i.src = W.photos[i.dataset.photo]; });
  $$("[data-text]").forEach(function (n) { n.textContent = W[n.dataset.text]; });
  $$("[data-date]").forEach(function (n) { n.textContent = shortDate(W.date); });
  $$("[data-names]").forEach(function (n) {
    n.append(el("span", { textContent: W.bride.nickname }), el("span", { textContent: "& " + W.groom.nickname }));
  });
  $$("[data-seal]").forEach(function (n) {
    n.setAttribute("aria-hidden", "true");
    n.innerHTML = '<svg><use href="#o-seal"/></svg>';
    n.append(el("b", { textContent: W.bride.nickname.charAt(0) }), el("b", { textContent: W.groom.nickname.charAt(0) }), el("i"));
  });
  $$("[data-person]").forEach(function (n) {
    var p = W[n.dataset.person];
    n.append(
      el("h3", { textContent: p.fullName, className: "reveal" }),
      el("p", { textContent: n.dataset.relation, className: "eyebrow reveal" }),
      el("p", { className: "reveal" }, [p.father, el("br"), "& " + p.mother])
    );
    var ig = p.instagram.replace(/^@/, "");
    if (ig) n.append(el("a", { className: "reveal", href: "https://instagram.com/" + encodeURIComponent(ig), target: "_blank", rel: "noopener", textContent: "@" + ig }));
  });
  W.events.forEach(function (e) {
    $("#events").append(el("article", { className: "event reveal" }, [
      el("h3", { textContent: e.title }), el("hr"),
      el("p", { className: "when", textContent: longDate(e.date) }),
      el("p", { className: "when", textContent: e.time }),
      el("p", { className: "venue", textContent: e.venue }),
      el("p", { textContent: e.address }),
      el("a", { className: "btn ghost", href: mapUrl(e), target: "_blank", rel: "noopener", textContent: "View location", "aria-label": "View location of " + e.title })
    ]));
  });
  W.dressCode.forEach(function (c) {
    var dot = el("i"); dot.style.background = c.color;
    $("#swatches").append(el("li", {}, [dot, c.name]));
  });

  /* ---------- cover, guest name, music ---------- */
  var guest = guestName(location.search);
  if (guest) {
    $("#guest-name").textContent = guest;
    $("#guest").hidden = false;
    $$('input[name="name"]').forEach(function (i) { i.value = guest; });
  }

  var audio = null, musicBtn = $("#music"), resume = false;
  function music(on) {
    if (!audio) return;
    if (on) audio.play().catch(function () {}); else audio.pause();
  }
  if (W.music) {
    audio = new Audio(W.music);
    audio.loop = true;
    audio.preload = "none";
    ["play", "pause"].forEach(function (ev) {
      audio.addEventListener(ev, function () {
        musicBtn.setAttribute("aria-pressed", String(!audio.paused));
        musicBtn.setAttribute("aria-label", audio.paused ? "Play music" : "Pause music");
      });
    });
    musicBtn.addEventListener("click", function () { music(audio.paused); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { resume = !audio.paused; music(false); } else if (resume) music(true);
    });
  }

  var cover = $("#cover"), main = $("#main");
  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  document.body.classList.add("locked");
  main.inert = true;
  $("#open").addEventListener("click", function () {
    music(true);
    if (audio) musicBtn.hidden = false;
    cover.classList.add("closing-up");
    document.body.classList.remove("locked");
    main.inert = false;
    setTimeout(function () { cover.remove(); }, 800);
    startReveals();
  }, { once: true });

  function startReveals() {
    var items = $$("main .reveal");
    if (calm) return items.forEach(function (n) { n.classList.add("in"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- countdown ---------- */
  var target = new Date(W.countdownTo).getTime();
  function tick() {
    var left = timeLeft(target, Date.now());
    $$("[data-cd]").forEach(function (n) { n.textContent = left[n.dataset.cd]; });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- story slider ---------- */
  var slides = $("#slides"), dots = $("#dots"), current = 0, visible = false, touched = false;
  W.stories.forEach(function (s, i) {
    slides.append(el("article", { className: "slide" }, [
      el("figure", {}, [el("img", { src: s.photo, alt: "", loading: "lazy" })]),
      el("h3", { textContent: s.title }), el("p", { textContent: s.text })
    ]));
    var d = el("button", { type: "button", "aria-label": "Story " + (i + 1) + ": " + s.title });
    d.addEventListener("click", function () { touched = true; go(i); });
    dots.append(d);
  });
  function go(i) { slides.scrollTo({ left: i * slides.clientWidth, behavior: calm ? "auto" : "smooth" }); }
  function mark() {
    current = Math.round(slides.scrollLeft / (slides.clientWidth || 1));
    Array.from(dots.children).forEach(function (d, i) { d.setAttribute("aria-current", String(i === current)); });
  }
  slides.addEventListener("scroll", mark, { passive: true });
  ["pointerdown", "wheel", "keydown"].forEach(function (ev) {
    slides.addEventListener(ev, function () { touched = true; }, { passive: true });
  });
  mark();
  if (W.stories.length < 2) dots.hidden = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: .5 }).observe(slides);
  // Advances by itself until the guest takes over.
  if (!calm) setInterval(function () {
    if (visible && !touched && !document.hidden) go((current + 1) % W.stories.length);
  }, 5000);

  /* ---------- gallery ---------- */
  var box = $("#lightbox"), shown = 0;
  function show(i) {
    shown = (i + W.gallery.length) % W.gallery.length;
    $("img", box).src = W.gallery[shown];
    $("img", box).alt = "Gallery photo " + (shown + 1) + " of " + W.gallery.length;
  }
  W.gallery.forEach(function (src, i) {
    var b = el("button", { type: "button", "aria-label": "Open photo " + (i + 1) }, [el("img", { src: src, alt: "", loading: "lazy" })]);
    b.addEventListener("click", function () { show(i); box.showModal(); });
    $("#gallery").append(b);
  });
  $(".prev", box).addEventListener("click", function () { show(shown - 1); });
  $(".next", box).addEventListener("click", function () { show(shown + 1); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(shown - 1);
    if (e.key === "ArrowRight") show(shown + 1);
  });
  $$("dialog").forEach(function (d) {
    $("[data-close]", d).addEventListener("click", function () { d.close(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });

  /* ---------- gift ---------- */
  function copyBtn(label, text) {
    var b = el("button", { type: "button", className: "btn", textContent: label });
    b.addEventListener("click", function () {
      copy(text).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Press and hold to copy"; })
        .then(function () { setTimeout(function () { b.textContent = label; }, 2000); });
    });
    return b;
  }
  function copy(text) {
    if (navigator.clipboard) return navigator.clipboard.writeText(text);
    return Promise.reject();
  }
  W.gift.accounts.forEach(function (a) {
    var qr = a.qr && el("img", { src: a.qr, alt: "QR code for " + a.bank, hidden: true });
    var qb = qr && el("button", { type: "button", className: "btn ghost", textContent: "Show QR" });
    if (qb) qb.addEventListener("click", function () { qr.hidden = !qr.hidden; qb.textContent = qr.hidden ? "Show QR" : "Hide QR"; });
    $("#tab-transfer").append(el("div", { className: "account" }, [
      el("p", { className: "eyebrow", textContent: a.bank }), el("p", { className: "num", textContent: a.number }),
      el("p", { textContent: a.holder }), copyBtn("Copy number", a.number.replace(/\s/g, "")), qb, qr
    ]));
  });
  var dl = W.gift.delivery;
  if (dl && dl.address) $("#tab-delivery").append(el("div", { className: "account" }, [
    el("p", { className: "eyebrow", textContent: dl.name }), el("p", { textContent: dl.phone }), el("p", { textContent: dl.address }),
    copyBtn("Copy address", [dl.name, dl.phone, dl.address].join("\n"))
  ])); else $("#gift-tabs").hidden = true;
  $$("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-tab]").forEach(function (o) {
        o.setAttribute("aria-pressed", String(o === b));
        $("#tab-" + o.dataset.tab).hidden = o !== b;
      });
    });
  });
  $("#gift-open").addEventListener("click", function () { $("#gift-dialog").showModal(); });

  /* ---------- Google Sheets: RSVP and wishes ---------- */
  var PREVIEW = "Preview mode: nothing was saved. Add your Google Sheets link in js/config.js.";
  function send(data) {
    // Sent as text/plain on purpose: Apps Script cannot answer CORS preflight requests.
    return fetch(W.sheetsUrl, { method: "POST", body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r.ok) throw new Error(r.error || "Not saved"); return r; });
  }
  function wire(form, type, done) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $(".status", form), btn = $("button[type=submit]", form);
      var data = Object.fromEntries(new FormData(form));
      data.type = type;
      if (!W.sheetsUrl) { status.textContent = PREVIEW; return; }
      btn.disabled = true;
      status.textContent = "Sending…";
      send(data).then(function () { status.textContent = done(data); }, function () {
        status.textContent = "Sorry, that did not go through. Please check your connection and try again.";
      }).then(function () { btn.disabled = false; });
    });
  }
  var rsvp = $("#rsvp-form"), wishForm = $("#wish-form");
  rsvp.addEventListener("change", function () {
    $("#guests-field").hidden = rsvp.elements.attending.value === "No";
  });
  wire(rsvp, "rsvp", function (d) {
    $("button[type=submit]", rsvp).hidden = true;
    return d.attending === "Yes" ? "Thank you! We can’t wait to see you." : "Thank you for letting us know. You will be missed.";
  });
  wire(wishForm, "wish", function (d) {
    wishes.unshift({ name: d.name, city: d.city, message: d.message });
    drawWishes();
    wishForm.elements.message.value = "";
    return "Thank you for your kind words.";
  });

  var wishes = [], limit = 5;
  function drawWishes(note) {
    var list = $("#wishes");
    list.replaceChildren.apply(list, wishes.slice(0, limit).map(function (w) {
      return el("article", { className: "wish" }, [
        el("b", { textContent: w.name }), w.city && el("small", { textContent: w.city }), el("p", { textContent: w.message })
      ]);
    }));
    if (!wishes.length) list.append(el("p", { className: "wishes-note", textContent: note || "Be the first to leave a wish." }));
    $("#wishes-more").hidden = wishes.length <= limit;
  }
  $("#wishes-more").addEventListener("click", function () { limit += 5; drawWishes(); });
  if (W.sheetsUrl) {
    drawWishes("Loading wishes…");
    fetch(W.sheetsUrl + "?action=wishes").then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) throw 0;
      wishes = wishes.concat(r.wishes); drawWishes();
    }).catch(function () { drawWishes("Wishes could not be loaded right now."); });
  } else {
    wishes = [
      { name: "Sample guest", city: "Jakarta", message: "This is an example. Real wishes will appear here once Google Sheets is connected." },
      { name: "Another sample guest", city: "Bandung", message: "Wishing you both a lifetime of happiness!" }
    ];
    drawWishes();
  }
})();
