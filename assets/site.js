(function () {
  document.documentElement.classList.add("js-enabled");

  var nav = document.getElementById("hosNav");
  var navToggle = document.getElementById("hosNavToggle");
  var navBackdrop = document.getElementById("hosNavBackdrop");
  var navServices = document.querySelector(".hos-nav-services");
  var navServicesBtn = document.getElementById("hosNavServicesBtn");
  var navServicesTray = document.getElementById("hosNavServicesTray");
  var progress = document.getElementById("hosProgress");

  function setNavOpen(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (navBackdrop) {
      navBackdrop.classList.toggle("is-visible", open);
      navBackdrop.setAttribute("aria-hidden", open ? "false" : "true");
    }
    document.documentElement.classList.toggle("hos-nav-lock", open);
    setServicesTrayOpen(false);
    if (open) navToggle.focus();
  }

  var desktopNav = window.matchMedia("(min-width: 1001px)");

  function setServicesTrayOpen(open) {
    if (!navServices || !navServicesBtn || !navServicesTray) return;
    navServices.classList.toggle("is-open", open);
    var onServicesPage = document.body.getAttribute("data-page") === "services";
    navServicesBtn.classList.toggle("active", open || onServicesPage);
    navServicesBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) navServicesTray.removeAttribute("hidden");
    else navServicesTray.setAttribute("hidden", "");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"));
    });
  }

  if (navBackdrop) {
    navBackdrop.addEventListener("click", function () {
      setNavOpen(false);
    });
  }

  if (navServicesBtn) {
    navServicesBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (desktopNav.matches) {
        setServicesTrayOpen(!navServices.classList.contains("is-open"));
        return;
      }
      if (!nav || !nav.classList.contains("is-open")) {
        setNavOpen(true);
        setServicesTrayOpen(true);
        return;
      }
      setServicesTrayOpen(!navServices.classList.contains("is-open"));
    });
  }

  function syncNavMode() {
    if (desktopNav.matches) setNavOpen(false);
  }
  if (desktopNav.addEventListener) desktopNav.addEventListener("change", syncNavMode);
  else if (desktopNav.addListener) desktopNav.addListener(syncNavMode);

  document.querySelectorAll(".hos-nav-links a:not(.hos-nav-services-overview), .hos-nav-services-tray a, .hos-nav-cta").forEach(function (link) {
    link.addEventListener("click", function () {
      setNavOpen(false);
      setServicesTrayOpen(false);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setServicesTrayOpen(false);
      setNavOpen(false);
    }
  });

  document.addEventListener("click", function (e) {
    if (!navServices || !navServices.classList.contains("is-open")) return;
    if (navServices.contains(e.target)) return;
    setServicesTrayOpen(false);
  });

  if (nav) {
    window.addEventListener("scroll", function () {
      nav.classList.toggle("scrolled", window.scrollY > 60);
    }, { passive: true });
  }

  if (progress) {
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = p + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  var page = document.body.getAttribute("data-page");
  var serviceSlug = document.body.getAttribute("data-service");
  document.querySelectorAll(".hos-nav-link").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
  if (page === "services") {
    if (navServicesBtn) navServicesBtn.classList.add("active");
    if (serviceSlug) {
      var activeService = document.querySelector('.hos-nav-services-tray a[data-service-slug="' + serviceSlug + '"]');
      if (activeService) activeService.classList.add("active");
    } else {
      var overview = document.querySelector(".hos-nav-services-overview");
      if (overview && window.location.pathname.replace(/\/$/, "") === "/services") overview.classList.add("active");
    }
  }
  document.querySelectorAll(".hos-footer-links a[data-page]").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealTargets = document.querySelectorAll([
    ".hos-svc-aside",
    ".hos-svc-block",
    ".hos-svc-next",
    ".hos-service-detail-actions",
    ".hos-team-card",
    ".hos-value-card",
    ".hos-contact-card",
    ".hos-contact-form-wrap",
    ".hos-about-exp-inner > *",
    ".hos-story-inner > *",
    ".hos-cta .hos-heading-section",
    ".hos-cta .hos-btn",
    ".hos-insight-card"
  ].join(","));
  revealTargets.forEach(function (el) {
    if (el.classList.contains("hos-anim") || el.closest(".hos-anim")) return;
    el.classList.add("hos-anim");
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) el.classList.add("visible");
  });
  var anims = document.querySelectorAll(".hos-anim");
  if (anims.length && "IntersectionObserver" in window) {
    anims.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 8, 6) * 0.08 + "s";
    });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    anims.forEach(function (el) {
      if (!el.classList.contains("visible")) obs.observe(el);
    });
  } else {
    anims.forEach(function (el) { el.classList.add("visible"); });
  }

  if (!reduceMotion && document.querySelector(".hos-hero, .hos-page-hero")) {
    var startLottie = function () {
      document.querySelectorAll(".hos-hero, .hos-page-hero").forEach(function (hero) {
        if (hero.querySelector(".hos-lottie")) return;
        var slot = document.createElement("div");
        slot.className = "hos-lottie";
        slot.setAttribute("aria-hidden", "true");
        hero.appendChild(slot);
      });
      var player = document.createElement("script");
      player.src = "/assets/vendor/lottie.min.js";
      player.onload = function () {
        if (!window.lottie) return;
        document.querySelectorAll(".hos-lottie").forEach(function (slot) {
          window.lottie.loadAnimation({
            container: slot,
            renderer: "svg",
            loop: true,
            autoplay: true,
            path: "/assets/lottie/oak-mark.json"
          });
        });
      };
      document.head.appendChild(player);
    };
    if ("requestIdleCallback" in window) requestIdleCallback(startLottie, { timeout: 1800 });
    else window.addEventListener("load", startLottie);
  }

  var heroBg = document.querySelector(".hos-hero-bg");
  if (heroBg && !reduceMotion) {
    var parallaxShown = 0;
    var parallaxGoal = 0;
    var parallaxRunning = false;
    function stepParallax() {
      parallaxShown += (parallaxGoal - parallaxShown) * 0.12;
      if (Math.abs(parallaxGoal - parallaxShown) < 0.4) parallaxShown = parallaxGoal;
      heroBg.style.translate = "0 " + (parallaxShown * 0.08) + "px";
      if (parallaxShown !== parallaxGoal) requestAnimationFrame(stepParallax);
      else parallaxRunning = false;
    }
    window.addEventListener("scroll", function () {
      parallaxGoal = Math.min(window.scrollY, 480);
      if (parallaxRunning) return;
      parallaxRunning = true;
      requestAnimationFrame(stepParallax);
    }, { passive: true });
  }

  function getServiceDetail(item) {
    var row = item.closest(".hos-service-row");
    return row ? row.querySelector(".hos-service-detail") : null;
  }

  function closeAllServiceRows() {
    document.querySelectorAll(".hos-service-detail.open").forEach(function (d) {
      d.classList.remove("open");
      d.setAttribute("hidden", "");
    });
    document.querySelectorAll(".hos-service-item.is-open").forEach(function (i) {
      i.classList.remove("is-open");
      i.setAttribute("aria-expanded", "false");
      var t = i.querySelector(".hos-service-toggle");
      if (t) t.textContent = "+";
    });
  }

  function openServiceRow(item) {
    var detail = getServiceDetail(item);
    var toggle = item.querySelector(".hos-service-toggle");
    if (!detail) return;
    closeAllServiceRows();
    detail.classList.add("open");
    detail.removeAttribute("hidden");
    item.classList.add("is-open");
    item.setAttribute("aria-expanded", "true");
    if (toggle) toggle.textContent = "+";
  }

  function toggleServiceRow(item) {
    var detail = getServiceDetail(item);
    if (!detail) return;
    if (detail.classList.contains("open")) {
      closeAllServiceRows();
      return;
    }
    openServiceRow(item);
  }

  function openServiceFromHash() {
    var hash = window.location.hash.replace("#", "");
    if (!hash || hash.indexOf("svc-") !== 0) return;
    var row = document.getElementById(hash);
    var item = row
      ? row.querySelector(".hos-service-item")
      : document.querySelector('.hos-service-item[data-detail-id="' + hash + '"]');
    if (!item) return;
    openServiceRow(item);
  }

  document.querySelectorAll(".hos-service-item[data-detail-id]").forEach(function (item) {
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");
    item.setAttribute("aria-expanded", "false");
    item.addEventListener("click", function () { toggleServiceRow(item); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleServiceRow(item);
      }
    });
  });

  document.querySelectorAll(".hos-service-detail-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) { e.stopPropagation(); });
  });

  if (document.querySelector(".hos-service-item[data-detail-id]")) {
    closeAllServiceRows();
    window.addEventListener("load", openServiceFromHash);
    window.addEventListener("hashchange", openServiceFromHash);
  }

  var counters = document.querySelectorAll(".hos-stat-num");
  if (reduceMotion) {
    counters.forEach(function (el) {
      el.textContent = el.getAttribute("data-target") || el.textContent;
    });
  } else if (counters.length) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute("data-target"), 10) || 0;
        var dur = 1500;
        var start = null;
        function frame(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
          if (p < 1) requestAnimationFrame(frame);
          else el.textContent = String(target);
        }
        requestAnimationFrame(frame);
        cObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cObs.observe(el); });
  }

  document.querySelectorAll("iframe[data-src]").forEach(function (frame) {
    var wrap = frame.closest(".hos-form-embed");
    function loadFrame() {
      if (!frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src"));
    }
    frame.addEventListener("load", function () {
      if (wrap) wrap.classList.remove("is-pending");
    });
    if (!("IntersectionObserver" in window)) {
      loadFrame();
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        loadFrame();
        io.disconnect();
      });
    }, { rootMargin: "240px" });
    io.observe(frame);
  });

  var form = document.getElementById("hosContactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = form.querySelector("[name='firstName']").value.trim();
      var last = form.querySelector("[name='lastName']").value.trim();
      var email = form.querySelector("[name='email']").value.trim();
      var company = form.querySelector("[name='company']").value.trim();
      var message = form.querySelector("[name='message']").value.trim();
      var subject = encodeURIComponent("Website Contact Form Submission");
      var body = encodeURIComponent("Name: " + first + " " + last + "\nEmail: " + email + "\nCompany: " + company + "\n\nMessage:\n" + message);
      window.location.href = "mailto:info@humbleoaksolutions.com?subject=" + subject + "&body=" + body;
    });
  }
})();
