/**
 * main.js
 * Navbar behaviour, scroll-reveal, hero particles, the workflow
 * scroll-driven timeline, and contact-form validation.
 * No external dependencies — vanilla DOM + IntersectionObserver + Lenis.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Lenis Smooth Scroll Setup (Loại bỏ giật lag)                       */
  /* ------------------------------------------------------------------ */
  let lenis;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* ------------------------------------------------------------------ */
  /* Navbar: shrink + blur on scroll, mobile menu toggle                 */
  /* ------------------------------------------------------------------ */
  function initNavbar() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();

    // Sử dụng Lenis scroll thay vì window scroll
    if (lenis) {
      lenis.on('scroll', onScroll);
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const burger = navbar.querySelector(".navbar__burger");
    if (burger) {
      burger.addEventListener("click", () => {
        navbar.classList.toggle("is-menu-open");
      });
    }

    navbar.querySelectorAll(".navbar__mobile-panel a").forEach((link) => {
      link.addEventListener("click", () => navbar.classList.remove("is-menu-open"));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Smooth scroll for in-page anchor links                              */
  /* ------------------------------------------------------------------ */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href");
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();

        if (lenis) {
          lenis.scrollTo(target);
        } else {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll-reveal via IntersectionObserver                              */
  /* ------------------------------------------------------------------ */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    document.documentElement.classList.add("reveal-enabled");
    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* Hero ambient particles (generated once, CSS handles the drift)      */
  /* ------------------------------------------------------------------ */
  function initHeroParticles() {
    const field = document.querySelector("[data-particle-field]");
    if (!field) return;

    const count = window.innerWidth < 720 ? 16 : 32;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "hero__particle";
      const left = Math.random() * 100;
      const duration = 14 + Math.random() * 14;
      const delay = Math.random() * -20;
      const size = 2 + Math.random() * 2.5;
      p.style.left = left + "%";
      p.style.bottom = -Math.random() * 20 + "px";
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.animationDuration = duration + "s";
      p.style.animationDelay = delay + "s";
      frag.appendChild(p);
    }
    field.appendChild(frag);
  }

  /* ------------------------------------------------------------------ */
  /* Workflow — Cinematic Vertical Scroll Timeline                       */
  /* ------------------------------------------------------------------ */
  function initWorkflowTimeline() {
    const timeline = document.querySelector("[data-workflow-timeline]");
    if (!timeline) return;

    const fill = timeline.querySelector(".workflow__track-fill");
    const steps = Array.from(timeline.querySelectorAll(".workflow-step"));

    function update() {
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight;

      // 1. Tính toán thanh vạch sáng chạy xuống (Progress Bar)
      const start = vh * 0.7;
      const total = rect.height;
      const traveled = start - rect.top;

      let progress = total > 0 ? traveled / total : 0;
      progress = Math.max(0, Math.min(1, progress));

      if (fill) {
        fill.style.transform = `scaleY(${progress})`;
      }

      // 2. Kích hoạt từng step khi lọt vào tầm ngắm (Focus Zone)
      const focusStart = vh * 0.75; // Điểm bắt đầu sáng
      const focusEnd = vh * 0.25;   // Qua điểm này sẽ hết sáng (is-passed)

      steps.forEach((step) => {
        const stepRect = step.getBoundingClientRect();

        // Điểm node (vòng tròn số) của step hiện tại
        const nodeY = stepRect.top + 60;

        // Active: Đang nằm giữa màn hình
        const inFocus = nodeY <= focusStart && nodeY >= focusEnd;
        // Passed: Đã cuộn qua
        const isPassed = nodeY < focusEnd;

        step.classList.toggle("is-active", inFocus);
        step.classList.toggle("is-passed", isPassed || (inFocus && nodeY < focusStart));

      });
    }

    update();

    if (typeof lenis !== 'undefined') {
      lenis.on('scroll', update);
    } else {
      window.addEventListener("scroll", update, { passive: true });
    }
    window.addEventListener("resize", update);
  }

  function initContactForm() {
    const form = document.querySelector("[data-contact-form]");
    if (!form) return;

    const status = form.querySelector("[data-form-status]");
    const submitBtn = form.querySelector("[data-form-submit]");
    const captcha = form.querySelector("[data-contact-captcha]");
    const packageSelect = form.elements.package;
    const fields = form.querySelectorAll("[data-required]");
    const getCopy = () => TRANSLATIONS[window.TNT_I18N.getLang()].contact.form;
    let widget;
    let sending = false;
    let statusKey;
    let statusIsError;

    function showStatus(key, isError = true) {
      statusKey = key;
      statusIsError = isError;
      status.textContent = getCopy()[key];
      status.classList.toggle("is-error", isError);
      status.classList.add("is-visible");
    }

    document.addEventListener("tnt:languagechange", () => {
      if (status.classList.contains("is-visible")) showStatus(statusKey, statusIsError);
      if (sending) submitBtn.textContent = getCopy().sending;
    });

    document.querySelectorAll("[data-package]").forEach((link) => {
      link.addEventListener("click", () => {
        packageSelect.value = link.dataset.package;
      });
    });

    fields.forEach((field) => {
      field.addEventListener("input", () => field.closest(".form-field").classList.remove("has-error"));
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending || widget === undefined) return;

      status.classList.remove("is-visible");
      const copy = getCopy();
      let firstInvalid;
      fields.forEach((field) => {
        const value = field.value.trim();
        const wrapper = field.closest(".form-field");
        let error;
        if (!value) {
          error = copy.errorRequired;
        } else if (field.name === "reach") {
          if (/^\d+$/.test(value)) {
            if (!/^0\d{9}$/.test(value)) error = copy.errorPhone;
          } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            error = copy.errorEmail;
          }
        }
        wrapper.classList.toggle("has-error", Boolean(error));
        if (error) {
          wrapper.querySelector(".form-field__error").textContent = error;
          firstInvalid ??= field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const token = window.grecaptcha.getResponse(widget);
      if (!token) {
        showStatus("captchaRequired");
        captcha.querySelector("iframe")?.focus();
        return;
      }

      sending = true;
      submitBtn.disabled = true;
      submitBtn.textContent = copy.sending;
      const name = form.elements.name.value.trim();

      try {
        await window.emailjs.send("service_u43d1tp", "template_s1tq3lh", {
          title: name,
          cus_name: name,
          cus_email: form.elements.reach.value.trim(),
          package_name: packageSelect.selectedOptions[0].text,
          message: form.elements.message.value.trim(),
          "g-recaptcha-response": token,
        }, "FRDPJnoDQPA7Q2tEy");
        form.reset();
        showStatus("success", false);
      } catch {
        showStatus("errorSystem");
      } finally {
        window.grecaptcha.reset(widget);
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = getCopy().submit;
      }
    });

    function captchaUnavailable() {
      showStatus("captchaUnavailable");
    }

    function loadCaptcha() {
      const siteKey = window.TNT_RECAPTCHA_SITE_KEY?.trim();
      if (!siteKey || !window.emailjs) {
        captchaUnavailable();
        return;
      }

      function renderCaptcha() {
        try {
          widget = window.grecaptcha.render(captcha, {
            sitekey: siteKey,
            size: captcha.clientWidth < 304 ? "compact" : "normal",
            callback: () => {
              if (statusKey === "captchaRequired" || statusKey === "captchaUnavailable") {
                status.classList.remove("is-visible");
              }
            },
            "expired-callback": () => showStatus("captchaRequired"),
            "error-callback": () => showStatus("captchaUnavailable"),
          });
          submitBtn.disabled = false;
        } catch {
          captchaUnavailable();
        }
      }

      window.tntRenderContactCaptcha = renderCaptcha;
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?onload=tntRenderContactCaptcha&render=explicit";
      script.async = true;
      script.addEventListener("error", captchaUnavailable, { once: true });
      document.head.append(script);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadCaptcha();
      }, { rootMargin: "300px" });
      observer.observe(form);
    } else {
      loadCaptcha();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Hero Interactive: 3D Tilt & Spotlight (Tương tác background & chữ) */
  /* ------------------------------------------------------------------ */
  function initHeroInteractive() {
    const hero = document.querySelector(".hero");
    const heroContent = document.querySelector(".hero__content");

    if (!hero || !heroContent) return;

    // Tạo thẻ div cho hiệu ứng ánh sáng
    const spotlight = document.createElement("div");
    spotlight.className = "hero__spotlight";
    hero.appendChild(spotlight);

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Di chuyển Spotlight
      spotlight.style.left = `${x}px`;
      spotlight.style.top = `${y}px`;

      // Tính toán góc nghiêng 3D cho phần Text (Tilt effect)
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5; // Giới hạn góc nghiêng tối đa 5 độ
      const rotateY = ((x - centerX) / centerX) * 5;

      heroContent.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    // Trả lại vị trí cũ khi chuột rời đi
    hero.addEventListener("mouseleave", () => {
      heroContent.style.transform = `rotateX(0deg) rotateY(0deg)`;
      heroContent.style.transition = `transform 0.5s ease`; // Thêm ease để nhả chuột ra mượt hơn
      setTimeout(() => {
        heroContent.style.transition = `transform 0.1s linear`;
      }, 500);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Khởi tạo toàn bộ chức năng khi trang đã parse xong HTML            */
  /* ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    initSmoothAnchors();
    initReveal();
    initHeroParticles();
    initWorkflowTimeline();
    initContactForm();
    initHeroInteractive();
    initCopyLinks(); 
  });

})();


/* ------------------------------------------------------------------ */
  /* Click to Copy (Footer Links)                                        */
  /* ------------------------------------------------------------------ */
  function initCopyLinks() {
    const copyLinks = document.querySelectorAll(".copy-link");
    
    copyLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault(); // Ngăn chặn hành vi nhảy trang của href="#"
        
        const textToCopy = link.getAttribute("data-copy");
        
        // Ghi nội dung vào Clipboard
        navigator.clipboard.writeText(textToCopy).then(() => {
          // Lưu lại nội dung gốc (thangn.tran... hoặc +84...)
          const originalText = link.textContent;
          const dict = TRANSLATIONS[window.TNT_I18N.getLang()];
          
          // Đổi chữ và màu để báo hiệu thành công
          link.textContent = dict.footer.copied;
          link.style.color = "#ff5fc7"; // Đổi sang màu hồng gradient brand
          link.style.pointerEvents = "none"; // Tránh click liên tục nhiều lần
          
          // Trả lại trạng thái cũ sau 2 giây
          setTimeout(() => {
            link.textContent = originalText;
            link.style.color = "";
            link.style.pointerEvents = "auto";
          }, 2000);
        }).catch(err => {
          console.error("Không thể copy: ", err);
        });
      });
    });
  }
