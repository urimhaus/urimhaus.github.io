/* URIMHAUS — GSAP Motion Design */

document.addEventListener("DOMContentLoaded", () => {

  // GSAP 로딩 실패 시 기존 홈페이지 유지
  if (!window.gsap || !window.ScrollTrigger) return;

  // 모션 감소 설정을 사용하는 방문자 배려
  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) return;

  gsap.registerPlugin(ScrollTrigger);

  // 01. 메인 화면 순차 등장
  const hero = gsap.timeline({
    defaults: {
      duration: 1,
      ease: "power3.out"
    }
  });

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

  // 02. 스크롤 등장 효과
  function reveal(selector, trigger) {

    const elements = document.querySelectorAll(selector);

    if (!elements.length) return;

    gsap.from(elements, {
      opacity: 0,
      y: 28,
      duration: 0.85,
      stagger: 0.12,
      ease: "power3.out",

      scrollTrigger: {
        trigger: trigger,
        start: "top 90%",
        once: true
      }
    });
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

  document.querySelectorAll(".resume-group").forEach(group => {

    gsap.from(
      group.querySelectorAll(
        ".eyebrow, .award-line, .timeline, .lead-grid > div"
      ),
      {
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
      }
    );

  });

  // 07. Contact
  reveal(
    "#contact > .eyebrow, #contact > h2, #contact > p:not(.eyebrow)",
    "#contact"
  );
  reveal("#contact .contact-grid > div", "#contact .contact-grid");

  // 08. 스크롤 진행 표시 바
  const progress = document.createElement("div");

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

  // 이미지 로딩 후 스크롤 위치 재계산
  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });

});
