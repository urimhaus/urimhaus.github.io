
/* URIMHAUS — GSAP Cross-browser Motion Design */

(function () {
  "use strict";

  function initMotion() {

    // 중복 실행 방지
    if (window.urimhausMotionInitialized) return;

    // 라이브러리 로딩 확인
    if (!window.gsap || !window.ScrollTrigger) return;

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    // 사용자 모션 감소 설정 확인
    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    if (motionQuery && motionQuery.matches) return;

    window.urimhausMotionInitialized = true;

    var animations = [];
    var progress = null;
    var resizeTimer = null;
    var active = true;

    // 오류 발생 시 기존 콘텐츠 복구
    function restoreContent() {
      active = false;

      animations.forEach(function (animation) {
        if (animation.scrollTrigger) {
          animation.scrollTrigger.kill();
        }
        animation.revert();
      });

      if (progress && progress.parentNode) {
        progress.parentNode.removeChild(progress);
      }

      clearTimeout(resizeTimer);
    }

    // 화면 및 스크롤 위치 재계산
    function refreshMotion() {
      if (!active) return;
      ScrollTrigger.refresh();
    }

    try {

      gsap.registerPlugin(ScrollTrigger);

      // 01. 메인 화면 순차 등장
      if (document.querySelector(".hero")) {

        var hero = gsap.timeline({
          defaults: {
            duration: 1,
            ease: "power3.out"
          }
        });

        animations.push(hero);

        hero
          .from(".hero .eyebrow", {
            opacity: 0,
            y: 16
          })
          .from(".hero h1", {
            opacity: 0,
            y: 36
          }, "-=0.7")
          .from(".hero p:not(.eyebrow)", {
            opacity: 0,
            y: 20
          }, "-=0.65")
          .from(".hero .link", {
            opacity: 0,
            y: 12
          }, "-=0.65");
      }

      // 02. 공통 스크롤 등장 효과
      function reveal(selector, trigger) {

        var elements = document.querySelectorAll(selector);
        var triggerElement = document.querySelector(trigger);

        if (!elements.length || !triggerElement) return;

        var animation = gsap.from(elements, {
          opacity: 0,
          y: 28,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",

          scrollTrigger: {
            trigger: triggerElement,
            start: "top 90%",
            once: true,
            invalidateOnRefresh: true
          }
        });

        animations.push(animation);
      }

      // 03. 프로젝트
      reveal("#work > .eyebrow, #work > h2", "#work");
      reveal("#work .card", "#work .cards");

      // 04. About
      reveal(
        "#about > .eyebrow, #about > h2, #about > p:not(.eyebrow)",
        "#about"
      );

      reveal("#about .panel", "#about .cols");

      // 05. Skills
      reveal(
        "#skills > .eyebrow, #skills > h2",
        "#skills"
      );

      reveal("#skills .panel", "#skills .cols");

      // 06. 수상, 경력, 학생회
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

        var animation = gsap.from(elements, {
          opacity: 0,
          y: 22,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",

          scrollTrigger: {
            trigger: group,
            start: "top 90%",
            once: true,
            invalidateOnRefresh: true
          }
        });

        animations.push(animation);

      });

      // 07. Contact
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

      var progressAnimation = gsap.to(progress, {
        scaleX: 1,
        ease: "none",

        scrollTrigger: {
          start: 0,
          end: "max",
          scrub: true,
          invalidateOnRefresh: true
        }
      });

      animations.push(progressAnimation);

      // 09. 이미지 로딩 완료 후 재계산
      if (document.readyState === "complete") {
        refreshMotion();
      } else {
        window.addEventListener("load", refreshMotion);
      }

      // 10. 폰트 로딩 완료 후 재계산
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(
          refreshMotion,
          function () {}
        );
      }

      // 11. 브라우저 크기 변경 대응
      window.addEventListener("resize", function () {

        if (!active) return;

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(function () {
          refreshMotion();
        }, 250);

      });

      // 12. 화면 방향 변경 대응
      window.addEventListener("orientationchange", function () {

        if (!active) return;

        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(refreshMotion, 250);

      });

      // 13. 뒤로 가기 및 페이지 복원 대응
      window.addEventListener("pageshow", refreshMotion);

      // 14. 모션 감소 설정 변경 대응
      if (motionQuery) {

        var handleMotionChange = function (event) {
          if (event.matches && active) {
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

      refreshMotion();

    } catch (error) {

      // 초기화 오류 시 콘텐츠 복구
      restoreContent();

      if (window.console && console.warn) {
        console.warn("URIMHAUS motion initialization failed:", error);
      }

    }
  }

  // 브라우저별 문서 로딩 상태 대응
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMotion);
  } else {
    initMotion();
  }

})();

