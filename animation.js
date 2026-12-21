
/* URIMHAUS — Native Motion Design V3 */
/* No GSAP / No CDN / Vanilla JavaScript */

(function () {
  "use strict";

  function init() {

    if (window.urimhausNativeMotion) return;
    window.urimhausNativeMotion = true;

    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    if (motionQuery && motionQuery.matches) return;

    var intro = null;
    var observer = null;
    var progress = null;
    var timer = null;
    var active = true;
    var title = document.querySelector(".hero h1");
    var originalTitle = title ? title.innerHTML : "";
    var hero = document.querySelector(".hero");
    var sessionKey = "urimhaus-native-intro-v3";

    /* 01. Animation CSS */

    var style = document.createElement("style");

    style.textContent = [

      ".uh-intro{",
      "position:fixed;",
      "top:0;right:0;bottom:0;left:0;",
      "z-index:9999;",
      "background:#181a18;",
      "display:flex;",
      "align-items:center;",
      "justify-content:center;",
      "text-align:center;",
      "pointer-events:none;",
      "-webkit-animation:uhCurtain .9s cubic-bezier(.76,0,.24,1) 1.5s both;",
      "animation:uhCurtain .9s cubic-bezier(.76,0,.24,1) 1.5s both;",
      "}",

      ".uh-intro-inner{width:90%;max-width:760px;}",

      ".uh-logo{",
      "font-family:Georgia,serif;",
      "font-size:64px;",
      "font-size:clamp(48px,8vw,110px);",
      "font-weight:400;",
      "line-height:1.2;",
      "letter-spacing:-.035em;",
      "color:#d5ad83;",
      "animation:uhFade .9s ease both;",
      "}",

      ".uh-subtitle{",
      "font-size:11px;",
      "letter-spacing:.24em;",
      "line-height:1.8;",
      "color:#b8b9ad;",
      "margin-top:22px;",
      "animation:uhFade .65s ease .25s both;",
      "}",

      ".uh-line{",
      "width:120px;height:1px;",
      "background:#d5ad83;",
      "margin:30px auto 0;",
      "transform-origin:center;",
      "animation:uhLine .7s ease .2s both;",
      "}",

      ".uh-mask{",
      "display:block;",
      "overflow:hidden;",
      "padding-bottom:.12em;",
      "margin-bottom:-.12em;",
      "}",

      ".uh-mask-text{display:block;}",

      ".uh-first .uh-mask-text{",
      "animation:uhMask .95s cubic-bezier(.16,1,.3,1) 2.4s both;",
      "}",

      ".uh-first .uh-mask:nth-child(2) .uh-mask-text{",
      "animation-delay:2.55s;",
      "}",

      ".uh-return .uh-mask-text{",
      "animation:uhMask .95s cubic-bezier(.16,1,.3,1) .15s both;",
      "}",

      ".uh-return .uh-mask:nth-child(2) .uh-mask-text{",
      "animation-delay:.3s;",
      "}",

      ".uh-first .eyebrow{animation:uhFade .6s ease 2s both;}",
      ".uh-first p:not(.eyebrow){animation:uhFade .6s ease 2.75s both;}",
      ".uh-first .link{animation:uhFade .6s ease 2.9s both;}",

      ".uh-return .eyebrow{animation:uhFade .6s ease both;}",
      ".uh-return p:not(.eyebrow){animation:uhFade .6s ease .65s both;}",
      ".uh-return .link{animation:uhFade .6s ease .8s both;}",

      ".uh-visible{",
      "animation-name:uhFade;",
      "animation-duration:.85s;",
      "animation-timing-function:cubic-bezier(.16,1,.3,1);",
      "animation-fill-mode:both;",
      "}",

      ".uh-progress{",
      "position:fixed;",
      "top:0;left:0;",
      "width:100%;height:2px;",
      "background:#d5ad83;",
      "transform:scaleX(0);",
      "transform-origin:left;",
      "z-index:1000;",
      "pointer-events:none;",
      "}",

      "@-webkit-keyframes uhCurtain{",
      "from{-webkit-transform:translateY(0);}",
      "to{-webkit-transform:translateY(-101%);visibility:hidden;}",
      "}",

      "@keyframes uhCurtain{",
      "from{transform:translateY(0);}",
      "to{transform:translateY(-101%);visibility:hidden;}",
      "}",

      "@keyframes uhMask{",
      "from{transform:translateY(115%);}",
      "to{transform:translateY(0);}",
      "}",

      "@keyframes uhFade{",
      "from{opacity:0;transform:translateY(22px);}",
      "to{opacity:1;transform:translateY(0);}",
      "}",

      "@keyframes uhLine{",
      "from{transform:scaleX(0);}",
      "to{transform:scaleX(1);}",
      "}",

      "@media(max-width:600px){",
      ".uh-logo{font-size:48px;}",
      ".uh-subtitle{font-size:9px;letter-spacing:.12em;}",
      "}",

      "@media(prefers-reduced-motion:reduce){",
      ".uh-intro,.uh-progress{display:none!important;}",
      ".uh-mask-text,.uh-visible,",
      ".uh-first *,.uh-return *{",
      "animation:none!important;",
      "opacity:1!important;",
      "transform:none!important;",
      "}",
      "}"

    ].join("\n");

    document.head.appendChild(style);

    /* 02. Session Storage */

    function isFirstVisit() {

      if (window.location.hash) return false;

      try {
        return sessionStorage.getItem(sessionKey) !== "seen";
      } catch (error) {
        return false;
      }
    }

    function saveVisit() {
      try {
        sessionStorage.setItem(sessionKey, "seen");
      } catch (error) {}
    }

    /* 03. Remove Intro */

    function removeIntro() {

      if (intro && intro.parentNode) {
        intro.parentNode.removeChild(intro);
      }

      intro = null;
      clearTimeout(timer);
    }

    /* 04. Brand Intro */

    function createIntro() {

      intro = document.createElement("div");
      intro.className = "uh-intro";
      intro.setAttribute("aria-hidden", "true");

      intro.innerHTML =
        '<div class="uh-intro-inner">' +
          '<div class="uh-logo">urimhaus</div>' +
          '<div class="uh-subtitle">' +
            'SPATIAL DESIGN / VMD / TECHNOLOGY' +
          '</div>' +
          '<div class="uh-line"></div>' +
        '</div>';

      document.body.appendChild(intro);

      intro.addEventListener("animationend", function (event) {

        if (event.target === intro &&
            event.animationName === "uhCurtain") {

          removeIntro();
        }
      });

      // 오류 발생 시에도 인트로 강제 제거
      timer = setTimeout(removeIntro, 3500);

      saveVisit();
    }

    /* 05. Hero Mask Reveal */

    function createMask() {

      if (!title) return;

      var lines = originalTitle.split(/<br\s*\/?>/i);

      title.innerHTML = "";

      lines.forEach(function (line) {

        var mask = document.createElement("span");
        mask.className = "uh-mask";

        var text = document.createElement("span");
        text.className = "uh-mask-text";
        text.innerHTML = line.trim();

        mask.appendChild(text);
        title.appendChild(mask);
      });
    }

    /* 06. Restore Hero */

    function restoreHero() {

      removeIntro();

      if (hero) {
        hero.classList.remove("uh-first");
        hero.classList.remove("uh-return");
      }

      if (title) {
        title.innerHTML = originalTitle;
      }
    }

    /* 07. Scroll Reveal */

    function setupScrollReveal() {

      // 미지원 브라우저에서는 콘텐츠 그대로 표시
      if (!("IntersectionObserver" in window)) return;

      observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

          if (!active || !entry.isIntersecting) return;

          entry.target.classList.add("uh-visible");

          observer.unobserve(entry.target);
        });

      }, {
        root: null,
        rootMargin: "0px 0px -5% 0px",
        threshold: 0
      });

      var selectors = [
        "#work > .eyebrow",
        "#work > h2",
        "#work .card",
        "#about > .eyebrow",
        "#about > h2",
        "#about > p:not(.eyebrow)",
        "#about .panel",
        "#skills > .eyebrow",
        "#skills > h2",
        "#skills .panel",
        "#experience > .eyebrow",
        "#experience > h2",
        ".resume-group .eyebrow",
        ".resume-group .award-line",
        ".resume-group .timeline",
        ".lead-grid > div",
        "#contact > .eyebrow",
        "#contact > h2",
        "#contact > p:not(.eyebrow)",
        "#contact .contact-grid > div"
      ];

      selectors.forEach(function (selector) {

        var elements = document.querySelectorAll(selector);

        Array.prototype.forEach.call(
          elements,
          function (element) {

            observer.observe(element);

          }
        );
      });
    }

    /* 08. Scroll Progress */

    function updateProgress() {

      if (!active || !progress) return;

      var root = document.documentElement;
      var body = document.body;

      var scrollTop =
        window.pageYOffset ||
        root.scrollTop ||
        body.scrollTop ||
        0;

      var totalHeight =
        Math.max(root.scrollHeight, body.scrollHeight) -
        root.clientHeight;

      var ratio = totalHeight > 0
        ? scrollTop / totalHeight
        : 0;

      ratio = Math.max(0, Math.min(1, ratio));

      progress.style.transform =
        "scaleX(" + ratio + ")";

      progress.style.webkitTransform =
        "scaleX(" + ratio + ")";
    }

    function setupProgress() {

      progress = document.createElement("div");
      progress.className = "uh-progress";
      progress.setAttribute("aria-hidden", "true");

      document.body.appendChild(progress);

      window.addEventListener("scroll", updateProgress);
      window.addEventListener("resize", updateProgress);
      window.addEventListener("load", updateProgress);
      window.addEventListener("pageshow", updateProgress);

      updateProgress();
    }

    /* 09. Error Recovery */

    function stopMotion() {

      active = false;

      restoreHero();

      if (observer) observer.disconnect();

      var elements =
        document.querySelectorAll(".uh-visible");

      Array.prototype.forEach.call(
        elements,
        function (element) {
          element.classList.remove("uh-visible");
        }
      );

      if (progress && progress.parentNode) {
        progress.parentNode.removeChild(progress);
      }

      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      window.removeEventListener("load", updateProgress);
      window.removeEventListener("pageshow", updateProgress);

      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    }

    /* 10. Initialize */

    try {

      if (hero && title) {

        var firstVisit = isFirstVisit();

        createMask();

        if (firstVisit) {

          hero.classList.add("uh-first");
          createIntro();

        } else {

          hero.classList.add("uh-return");

        }

        // 애니메이션 완료 후 원본 제목 구조 복구
        setTimeout(
          restoreHero,
          firstVisit ? 3500 : 1400
        );
      }

      setupScrollReveal();
      setupProgress();

      // 키보드 탐색 시 인트로 생략
      document.addEventListener("focusin", function () {

        if (intro) restoreHero();

      });

      // 다른 탭으로 이동할 경우 인트로 해제
      document.addEventListener("visibilitychange", function () {

        if (document.hidden && intro) {
          restoreHero();
        }

      });

      // 모션 감소 설정 변경 대응
      if (motionQuery) {

        var handleMotionChange = function (event) {

          if (event.matches) stopMotion();

        };

        if (motionQuery.addEventListener) {

          motionQuery.addEventListener(
            "change",
            handleMotionChange
          );

        } else if (motionQuery.addListener) {

          motionQuery.addListener(handleMotionChange);

        }
      }

    } catch (error) {

      stopMotion();

      if (window.console && window.console.warn) {
        console.warn("URIMHAUS Motion:", error);
      }
    }
  }

  if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", init);

  } else {

    init();

  }

})();
