/* Scroll-linked film playback for the homepage.
   Transforms and opacity only. Stars pause offscreen. Ambient video is lazy,
   muted, and the only background film decoded at a time. */
(function () {
  "use strict";

  if (typeof document === "undefined" || !document.body || !document.body.classList.contains("home")) {
    return;
  }

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var narrowQuery = window.matchMedia("(max-width: 700px)");
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var hero = document.getElementById("top");
  var heroMedia = document.getElementById("hero-media");
  var starfield = document.getElementById("starfield");
  var bar = document.getElementById("film-bar");
  var live = document.getElementById("scene-live");
  var timelineLinks = Array.prototype.slice.call(document.querySelectorAll(".film-timeline a"));
  var starsApi = { start: function () {}, stop: function () {} };
  var currentId = "";
  var announced = false;
  var scheduled = false;

  function motionOn() {
    return !reduceQuery.matches;
  }

  function clamp(n, min, max) {
    return n < min ? min : n > max ? max : n;
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function presence(rect, viewH) {
    var enter = (viewH - rect.top) / (viewH * 0.36);
    var exit = rect.bottom / (viewH * 0.22);
    var t = enter < exit ? enter : exit;
    if (t < 0) return 0;
    if (t > 1) return 1;
    return t;
  }

  function setTransform(el, value) {
    if (!el || el._t === value) return;
    el._t = value;
    el.style.transform = value;
  }

  function clearMotion(el) {
    if (!el || (!el._o && !el._t)) return;
    el._o = "";
    el._t = "";
    el.style.opacity = "";
    el.style.transform = "";
  }

  function stopStars() {
    starsApi.stop();
  }

  function calm() {
    document.documentElement.classList.remove("film-on");
    stopStars();
    var nodes = document.querySelectorAll(".scene-fg, .hero-content, .plate-shift, #hero-media, #starfield");
    Array.prototype.forEach.call(nodes, clearMotion);
    Array.prototype.forEach.call(document.querySelectorAll("[data-ambient]"), function (video) {
      video.pause();
      video.classList.remove("is-on");
      var scene = video.closest(".scene");
      if (scene) scene.classList.remove("is-playing");
      if (video.getAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    });
  }

  function setActive(id) {
    if (!id || id === currentId) return;
    currentId = id;
    timelineLinks.forEach(function (link) {
      var on = link.getAttribute("data-scene-link") === id;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    if (!live) return;
    if (!announced) {
      announced = true;
      return;
    }
    var name = document.querySelector('.film-timeline a[data-scene-link="' + id + '"] .tl-name');
    if (name) live.textContent = name.textContent;
  }

  function updateScene(scene, rect, viewH, narrow) {
    var fg = scene.querySelector(".scene-fg") || scene.querySelector(".hero-content");
    var onScreen = rect.bottom > 0 && rect.top < viewH;
    if (fg) {
      if (!onScreen) {
        clearMotion(fg);
      } else {
        var p = presence(rect, viewH);
        var para = scene.id === "top" ? clamp(Math.round(-rect.top * 0.04), -12, 12) : 0;
        if (p > 0.985 && Math.abs(para) < 1) {
          clearMotion(fg);
        } else {
          var eased = smooth(p);
          var y = Math.round((1 - eased) * 20 + para);
          var o = (0.4 + 0.6 * eased).toFixed(3);
          if (fg._o !== o) {
            fg._o = o;
            fg.style.opacity = o;
          }
          setTransform(fg, "translate3d(0," + y + "px,0)");
        }
      }
    }

    var shift = scene.querySelector(".plate-shift");
    if (!shift) return;
    if (!onScreen) {
      setTransform(shift, "");
      return;
    }
    var limit = narrow ? 16 : 30;
    var py = clamp(Math.round(-rect.top * (narrow ? 0.035 : 0.07)), -limit, limit);
    var scale = 1;
    if (scene.getAttribute("data-in") === "scale") {
      var enterP = clamp((viewH - rect.top) / (viewH * 0.85), 0, 1);
      scale = 1.055 - enterP * 0.055;
    }
    setTransform(shift, "translate3d(0," + py + "px,0) scale(" + scale.toFixed(3) + ")");
  }

  function tick() {
    scheduled = false;
    var viewH = window.innerHeight || 1;
    var max = document.documentElement.scrollHeight - viewH;
    var progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    if (bar) bar.style.transform = "scaleX(" + Math.max(0.012, progress).toFixed(4) + ")";

    var allow = motionOn();
    var narrow = narrowQuery.matches;
    var bestId = "";
    var bestRatio = 0;

    scenes.forEach(function (scene) {
      var rect = scene.getBoundingClientRect();
      var visible = Math.min(rect.bottom, viewH) - Math.max(rect.top, 0);
      var ratio = visible > 0 ? visible / viewH : 0;
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = scene.id;
      }
      if (allow) updateScene(scene, rect, viewH, narrow);
    });
    if (bestId) setActive(bestId);

    Array.prototype.forEach.call(document.querySelectorAll("[data-ambient]"), function (video) {
      if (!video.getAttribute("src")) return;
      var rect = video.getBoundingClientRect();
      if (rect.bottom < -viewH * 0.25 || rect.top > viewH * 1.25) releaseAmbient(video);
    });

    if (!allow || !hero || !heroMedia) return;
    var hr = hero.getBoundingClientRect();
    if (hr.bottom > 0 && hr.top < viewH) {
      setTransform(heroMedia, "translate3d(0," + clamp(Math.round(-hr.top * 0.08), -26, 26) + "px,0)");
      if (starfield) setTransform(starfield, "translate3d(0," + clamp(Math.round(-hr.top * 0.045), -16, 16) + "px,0)");
    } else {
      setTransform(heroMedia, "");
      if (starfield) setTransform(starfield, "");
    }
  }

  function requestTick() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(tick);
  }

  function bindInview() {
    if (!("IntersectionObserver" in window)) {
      scenes.forEach(function (scene) { scene.classList.add("inview"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("inview", entry.isIntersecting);
      });
    }, { rootMargin: "8% 0px 8% 0px", threshold: 0 });
    scenes.forEach(function (scene) { io.observe(scene); });
  }

  function bindBridges() {
    var bridges = document.querySelectorAll(".scene-bridge");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(bridges, function (bridge) { bridge.classList.add("is-drawn"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-drawn");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    Array.prototype.forEach.call(bridges, function (bridge) { io.observe(bridge); });
  }

  function markPlaying(video, on) {
    video.classList.toggle("is-on", on);
    var scene = video.closest(".scene");
    if (scene) scene.classList.toggle("is-playing", on);
  }

  function releaseAmbient(video) {
    video.pause();
    markPlaying(video, false);
    if (video.getAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  }

  function armAmbient(video) {
    if (video.getAttribute("src")) return;
    var src = video.getAttribute("data-src");
    if (!src) return;
    video.src = src;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
  }

  function playAmbient(video) {
    armAmbient(video);
    var pending = video.play();
    if (pending && typeof pending.then === "function") {
      pending.then(function () { markPlaying(video, true); }).catch(function () {});
    }
  }

  function bindPlayback() {
    var ambient = Array.prototype.slice.call(document.querySelectorAll("[data-ambient]"));
    var players = Array.prototype.slice.call(document.querySelectorAll(".showcase-player"));
    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (video.hasAttribute("data-ambient")) {
          if (!motionOn() || saveData) {
            if (!video.paused) video.pause();
            return;
          }
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            ambient.forEach(function (other) {
              if (other !== video) releaseAmbient(other);
            });
            playAmbient(video);
          } else if (entry.intersectionRatio < 0.2) {
            if (!video.paused) video.pause();
            var rect = entry.boundingClientRect;
            var h = window.innerHeight || 800;
            if (rect.bottom < -h * 0.35 || rect.top > h * 1.35) releaseAmbient(video);
          }
          return;
        }
        if (entry.intersectionRatio < 0.12 && !video.paused) video.pause();
      });
    }, { threshold: [0, 0.12, 0.2, 0.45, 0.7] });

    ambient.forEach(function (video) { io.observe(video); });
    players.forEach(function (video) { io.observe(video); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopStars();
        ambient.forEach(function (video) { if (!video.paused) video.pause(); });
        players.forEach(function (video) { if (!video.paused) video.pause(); });
        return;
      }
      starsApi.start();
      if (!motionOn() || saveData) return;
      var h = window.innerHeight || 800;
      ambient.forEach(function (video) {
        var rect = video.getBoundingClientRect();
        if (rect.top < h * 0.75 && rect.bottom > h * 0.25) playAmbient(video);
      });
    });
  }

  function bindStars() {
    var canvas = document.getElementById("starfield");
    var host = canvas && canvas.parentElement;
    if (!canvas || !host) return;
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    var stars = [];
    var running = false;
    var raf = 0;
    var last = 0;
    var width = 0;
    var height = 0;

    function resize() {
      var narrow = narrowQuery.matches;
      var dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1 : 1.25);
      width = host.clientWidth || 1;
      height = host.clientHeight || 1;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = narrow ? 18 : 34;
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.15 + 0.35,
          v: Math.random() * 7 + 2.5,
          a: Math.random() * 0.38 + 0.12,
          tw: Math.random() * Math.PI * 2,
          ts: Math.random() * 0.8 + 0.3
        });
      }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(34, last ? now - last : 16);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#f6f1e7";
      for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        star.y -= star.v * dt * 0.001;
        star.tw += dt * 0.001 * star.ts;
        if (star.y < -2) {
          star.y = height + 2;
          star.x = Math.random() * width;
        }
        ctx.globalAlpha = star.a * (0.55 + 0.45 * Math.sin(star.tw));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || !motionOn() || saveData || !host.getBoundingClientRect) return;
      var rect = host.getBoundingClientRect();
      var h = window.innerHeight || 800;
      if (rect.bottom <= 0 || rect.top >= h) return;
      if (!width) resize();
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    starsApi.start = start;
    starsApi.stop = stop;
    resize();

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () { resize(); });
      ro.observe(host);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else stop();
        });
      }, { threshold: 0.08 });
      io.observe(host);
    } else if (motionOn() && !saveData) {
      start();
    }
  }

  if (motionOn()) document.documentElement.classList.add("film-on");
  bindInview();
  bindBridges();
  bindPlayback();
  if (!saveData) bindStars();
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  requestTick();

  if (typeof reduceQuery.addEventListener === "function") {
    reduceQuery.addEventListener("change", function () {
      if (motionOn()) {
        document.documentElement.classList.add("film-on");
        starsApi.start();
        requestTick();
      } else {
        calm();
      }
    });
  }
})();
