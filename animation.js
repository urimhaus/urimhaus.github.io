
/* URIMHAUS — Brand Intro & GSAP Motion Design */

(function () {

  "use strict";

  function initMotion() {

    // 중복 실행 및 라이브러리 로딩 오류 방지
    if (window.urimhausMotionInitialized) return;
    if (!window.gsap || !window.ScrollTrigger) return;

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    if (motionQuery && motionQuery.matches) return;

    window.urimhausMotionInitialized = true;

    var context = gsap.context(function () {});
    var intro = null;
    var progress = null;
    var introTimer = null;
    var resizeTimer = null;
    var active = true;

    var title = document.querySelector(".hero h1");
    var originalTitle = title ? title.innerHTML : null;
    var originalLabel = title ? title.getAttribute("aria-label") : null;

    var sessionKey = "urimhaus-brand-intro-v1";

    // 01. 브랜드 인트로 실행 여부

    function shouldShowIntro() {

      if (!title) return false;

      // 상세 섹션으로 직접 접속하는 경우 인트로 생략
      if (window.location.hash) return false;

      try {
        return sessionStorage.getItem(sessionKey) !== "seen";
      } catch (error) {
        // 저장소를 사용할 수 없는 환경에서는 생략
        return false;
      }
    }

    function rememberIntro() {
      try {
        sessionStorage.setItem(sessionKey, "seen");
      } catch (error) {}
    }

    // 02. 브랜드 인트로 생성

    function createIntro() {

      intro = document.createElement("div");
      intro.className = "brand-intro";
      intro.setAttribute("aria-hidden", "true");

      intro.innerHTML =
        '<div class="brand-intro-inner">' +
          '<div class="brand-intro-logo">urimhaus</div>' +
          '<div class="brand-intro-subtitle">' +
            'SPATIAL DESIGN / VMD / TECHNOLOGY' +
          '</div>' +
          '<div class="brand-intro-line"></div>' +
        '</div>';

      document.body.appendChild(intro);

      return intro;
    }

    function removeIntro() {

      clearTimeout(introTimer);

      if (intro && intro.parentNode) {
        intro.parentNode.removeChild(intro);
      }

      intro = null;
    }

    // 03. 메인 타이틀 마스크 구조 생성

    function createTitleMask() {

      if (!title) return [];

      var lines = originalTitle.split(/<br\s*\/?>/i);

      var plainText = title.textContent || "";
      title.setAttribute("aria-label", plainText.trim());

      title.innerHTML = "";

      lines.forEach(function (line) {

        var mask = document.createElement("span");
        mask.className = "hero-mask";

        var text = document.createElement("span");
        text.className = "hero-mask-text";
        text.innerHTML = line.trim();

        mask.appendChild(text);
        title.appendChild(mask);

      });

      return title.querySelectorAll(".hero-mask-text");
    }

    // 04. 오류 발생 시 원래 콘텐츠 복구

    function restoreContent() {

      if (!active) return;

      active = false;

      clearTimeout(introTimer);
      clearTimeout(resizeTimer);

      try {
        context.revert();
      } catch (error) {}

      removeIntro();

      if (progress && progress.parentNode) {
        progress.parentNode.removeChild(progress);
      }

      if (title && originalTitle !== null) {

        title.innerHTML = originalTitle;

        if (originalLabel === null) {
          title.removeAttribute("aria-label");
        } else {
          title.setAttribute("aria-label", originalLabel);
        }
      }
    }

    // 05. 화면 및 스크롤 위치 재계산

    function refreshMotion() {

      if (!active) return;

      try {
        ScrollTrigger.refresh();
      } catch (error) {
        restoreContent();
      }
    }

    try {

      gsap.registerPlugin(ScrollTrigger);

      context.add(function () {

        // 06. 메인 화면 애니메이션

        if (title) {

          var maskText = createTitleMask();
          var showIntro = shouldShowIntro();

          var heroTimeline = gsap.timeline({
            defaults: {
              ease: "power3.out"
            },
            onComplete: function () {
              removeIntro();
              refreshMotion();
            }
          });

          // 초기 상태 설정

          gsap.set(maskText, {
            yPercent: 115
          });

          gsap.set(
            ".hero .eyebrow, .hero p:not(.eyebrow), .hero .link",
            {
              opacity: 0,
              y: 16
            }
          );

          if (showIntro) {

            createIntro();
            rememberIntro();

            var logo = intro.querySelector(".brand-intro-logo");
            var subtitle = intro.querySelector(".brand-intro-subtitle");
            var line = intro.querySelector(".brand-intro-line");

            // 인트로가 화면을 계속 가리는 오류 방지
            introTimer = setTimeout(function () {
              restoreContent();
            }, 5500);

            // 0.0–0.9초: 브랜드 등장

            heroTimeline
              .fromTo(logo,
                {
                  opacity: 0,
                  y: 20
                },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.9
                },
                0
              )

              .fromTo(subtitle,
                {
                  opacity: 0,
                  y: 10
                },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.65
                },
                0.25
              )

              .fromTo(line,
                {
                  scaleX: 0
                },
                {
                  scaleX: 1,
                  duration: 0.7
                },
                0.2
              )

              // 1.5–2.4초: 화면이 위로 열림

              .to(intro, {
                yPercent: -101,
                duration: 0.9,
                ease: "power4.inOut",
                onComplete: removeIntro
              }, 1.5)

              // 메인 화면 상단 설명 등장

              .to(".hero .eyebrow", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 2.0)

              // 2.4–3.5초: 타이틀 마스크 리비얼

              .to(maskText, {
                yPercent: 0,
                duration: 0.95,
                stagger: 0.15,
                ease: "power4.out"
              }, 2.4)

              // 하단 설명 및 링크 등장

              .to(".hero p:not(.eyebrow)", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 2.75)

              .to(".hero .link", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 2.9);

          } else {

            // 재방문 시 브랜드 인트로 생략
            // 메인 타이틀 마스킹만 실행

            heroTimeline
              .to(".hero .eyebrow", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 0)

              .to(maskText, {
                yPercent: 0,
                duration: 0.95,
                stagger: 0.15,
                ease: "power4.out"
              }, 0.15)

              .to(".hero p:not(.eyebrow)", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 0.65)

              .to(".hero .link", {
                opacity: 1,
                y: 0,
                duration: 0.6
              }, 0.8);
          }
        }

        // 07. 기존 스크롤 등장 효과

        function reveal(selector, trigger) {

          var elements = document.querySelectorAll(selector);
          var triggerElement = document.querySelector(trigger);

          if (!elements.length || !triggerElement) return;

          gsap.from(elements, {

            opacity: 0,
            y: 28,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",

            scrollTrigger: {
              trigger: triggerElement,
              start: "top 90%",
              once: true
            }
          });
        }

        // Selected Projects

        reveal(
          "#work > .eyebrow, #work > h2",
          "#work"
        );

        reveal(
          "#work .card",
          "#work .cards"
        );

        // About

        reveal(
          "#about > .eyebrow, #about > h2, #about > p:not(.eyebrow)",
          "#about"
        );

        reveal(
          "#about .panel",
          "#about .cols"
        );

        // Skills

        reveal(
          "#skills > .eyebrow, #skills > h2",
          "#skills"
        );

        reveal(
          "#skills .panel",
          "#skills .cols"
        );

        // Experience & Achievements

        reveal(
          "#experience > .eyebrow, #experience > h2",
          "#experience"
        );

        var groups = document.querySelectorAll(".resume-group");

        Array.prototype.forEach.call(groups, function (group) {

          var elements = group.querySelectorAll(
            ".eyebrow, .award-line, .timeline, .lead-grid > div"
          );

          if (!elements.length) return;

          gsap.from(elements, {

            opacity: 0,
            y: 22,
            duration: 0.75,
            stagger: 0.1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: group,
              start: "top 90%",
              once: true
            }
          });
        });

        // Contact

        reveal(
          "#contact > .eyebrow, #contact > h2, #contact > p:not(.eyebrow)",
          "#contact"
        );

        reveal(
          "#contact .contact-grid > div",
          "#contact .contact-grid"
        );

        // 08. 스크롤 진행 표시 바

        progress = document.createElement("div");
        progress.className = "scroll-progress";
        progress.setAttribute("aria-hidden", "true");

        document.body.appendChild(progress);

        gsap.to(progress, {

          scaleX: 1,
          ease: "none",

          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: true
          }
        });

      });

      // 09. 이미지 로딩 대응

      if (document.readyState === "complete") {
        refreshMotion();
      } else {
        window.addEventListener("load", refreshMotion);
      }

      // 10. 폰트 로딩 대응

      if (document.fonts && document.fonts.ready) {

        document.fonts.ready.then(
          refreshMotion,
          function () {}
        );
      }

      // 11. 화면 크기 변경 대응

      function handleResize() {

        if (!active) return;

        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(refreshMotion, 250);
      }

      window.addEventListener("resize", handleResize);
      window.addEventListener("orientationchange", handleResize);
      window.addEventListener("pageshow", refreshMotion);

      // 12. 모션 감소 설정 대응

      if (motionQuery) {

        var handleMotionChange = function (event) {

          if (event.matches) {
            restoreContent();
          }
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

      // 키보드 탐색 시 인트로 즉시 해제

      document.addEventListener("focusin", function () {
        if (intro) restoreContent();
      });

      // 화면이 백그라운드로 전환되면 인트로 해제

      document.addEventListener("visibilitychange", function () {
        if (document.hidden && intro) restoreContent();
      });

      refreshMotion();

    } catch (error) {

      restoreContent();

      if (window.console && console.warn) {
        console.warn("URIMHAUS motion initialization failed:", error);
      }
    }
  }

  // 문서 로딩 상태에 따른 실행

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initMotion
    );

  } else {

    initMotion();
  }

})();
