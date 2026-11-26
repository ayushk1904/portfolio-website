(function () {
  "use strict";

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage failures in private or restricted browser modes.
    }
  }

  function assetPath(fileName) {
    return `assets/${encodeURIComponent(fileName)}`;
  }

  function applyAssetPaths() {
    qsa("[data-asset-src]").forEach((element) => {
      const fileName = element.dataset.assetSrc;
      if (fileName) {
        element.src = assetPath(fileName);
      }
    });

    qsa("[data-asset-href]").forEach((element) => {
      const fileName = element.dataset.assetHref;
      if (fileName) {
        element.href = assetPath(fileName);
      }
    });
  }

  function initTheme() {
    const root = document.documentElement;
    const toggle = qs("#themeToggle");
    const icon = qs(".theme-toggle__icon", toggle || document);
    const savedTheme = safeStorageGet("portfolio-theme");
    const initialTheme = savedTheme || root.getAttribute("data-theme") || "dark";

    function applyTheme(theme) {
      root.setAttribute("data-theme", theme);
      if (icon) {
        icon.textContent = theme === "dark" ? "L" : "D";
      }
      if (toggle) {
        toggle.setAttribute(
          "aria-label",
          theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
        );
      }
    }

    applyTheme(initialTheme);

    if (toggle) {
      toggle.addEventListener("click", () => {
        const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        safeStorageSet("portfolio-theme", nextTheme);
      });
    }
  }

  function initLoader() {
    const loader = qs("#loader");
    if (!loader) return;

    const hideLoader = () => {
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
    };

    if (prefersReducedMotion) {
      hideLoader();
      return;
    }

    window.addEventListener("load", () => window.setTimeout(hideLoader, 350), { once: true });
    window.setTimeout(hideLoader, 1600);
  }

  function initNavigation() {
    const header = qs(".site-header");
    const menuToggle = qs("#menuToggle");
    const navPanel = qs("#navPanel");
    const navLinks = qsa(".nav__link[href^='#']");
    const sections = qsa("[data-section][id]");
    const backToTop = qs("#backToTop");

    function closeMenu() {
      if (!navPanel || !menuToggle) return;
      navPanel.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
    }

    function updateChrome() {
      const y = window.scrollY || document.documentElement.scrollTop;

      if (header) {
        header.classList.toggle("is-scrolled", y > 12);
      }

      if (backToTop) {
        backToTop.classList.toggle("is-visible", y > 420);
      }

      if (!sections.length) return;

      const current = sections.reduce((active, section) => {
        const top = section.offsetTop - 140;
        return y >= top ? section : active;
      }, sections[0]);

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${current.id}`);
      });
    }

    if (menuToggle && navPanel) {
      menuToggle.addEventListener("click", () => {
        const isOpen = navPanel.classList.toggle("is-open");
        document.body.classList.toggle("menu-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      });
    }

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) closeMenu();
      updateChrome();
    });

    window.addEventListener("scroll", updateChrome, { passive: true });

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }

    updateChrome();
  }

  function initRevealAnimations() {
    const revealItems = qsa(".reveal");
    const skillRows = qsa(".skill-row");

    skillRows.forEach((row) => {
      const level = Number(row.dataset.level || 0);
      const safeLevel = Math.max(0, Math.min(100, level));
      row.style.setProperty("--level", `${safeLevel}%`);
      const label = qs("span", row);
      if (label) {
        label.dataset.value = `${safeLevel}%`;
      }
    });

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      skillRows.forEach((row) => row.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -70px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
    skillRows.forEach((row) => observer.observe(row));
  }

  function initTypingEffect() {
    const target = qs("#typedRole");
    if (!target || prefersReducedMotion) return;

    const roles = [
      "Full-Stack Developer",
      "AI and RAG Developer",
      "3D Visualization Explorer"
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const role = roles[roleIndex];

      if (!deleting) {
        charIndex += 1;
        target.textContent = role.slice(0, charIndex);

        if (charIndex === role.length) {
          deleting = true;
          window.setTimeout(tick, 1800);
          return;
        }

        window.setTimeout(tick, 68);
        return;
      }

      charIndex -= 1;
      target.textContent = role.slice(0, charIndex);

      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(tick, 260);
        return;
      }

      window.setTimeout(tick, 42);
    }

    target.textContent = "";
    window.setTimeout(tick, 850);
  }

  function initProjectsShowcase() {
    const section = qs("#projects");
    if (!section) return;

    const buttons = qsa("[data-project]", section);
    const image = qs("[data-project-image]", section);
    const kicker = qs("[data-project-kicker]", section);
    const title = qs("[data-project-title]", section);
    const summary = qs("[data-project-summary]", section);
    const points = qs("[data-project-points]", section);
    const tech = qs("[data-project-tech]", section);
    const quote = qs("[data-project-quote]", section);
    const github = qs("[data-project-github]", section);
    const demo = qs("[data-project-demo]", section);

    const projects = {
      researchmate: {
        kicker: "Flagship Project",
        title: "ResearchMate",
        summary:
          "A Retrieval-Augmented Generation (RAG) pipeline that ingests research-paper PDFs and answers user questions with grounded responses from a Gemini language model.",
        points: [
          "PDF loading and text extraction",
          "Chunking and embeddings",
          "Vector storage and semantic search",
          "Grounded answer generation",
        ],
        tech: ["Python", "PyMuPDF", "ChromaDB", "Gemini API"],
        quote: "Ask questions about a research paper and get answers grounded in its own content.",
        image: "researchmate.png",
        alt: "ResearchMate project preview",
        github: "https://github.com/ayushk1904/ResearchMate",
        demo: "https://research-mate-pi.vercel.app/",
      },
      lakshya: {
        kicker: "Learning Project",
        title: "Lakshya",
        summary:
          "An AI-powered self-study platform focused on study planning, task management, exam preparation, and progress tracking.",
        points: [
          "Personalized study planner",
          "Task and exam preparation tracking",
          "AI proctoring concept",
          "Real-time study chat",
        ],
        tech: ["React", "Node.js", "MongoDB", "Computer Vision"],
        quote: "Helping students plan, prepare, and learn together.",
        image: "lakshya.png",
        alt: "Lakshya project preview",
        github: "https://github.com/ayushk1904/Lakshya_ayush",
        demo: "https://reoccur-cloning-drizzly.ngrok-free.dev/",
      },
      manzil: {
        kicker: "Career Project",
        title: "Manzil AI",
        summary:
          "An AI-powered career and learning platform whose agent reads a user's resume, finds real job openings, ranks them by fit, and shows which required skills are missing.",
        points: [
          "Resume-based job matching",
          "Skill-gap and interview guidance",
          "Tailored cover letter drafts",
          "Resource Hub study boards",
        ],
        tech: ["Python", "FastAPI", "LangGraph", "Ollama"],
        quote: "Career advice based on your actual experience, rather than generic tips.",
        image: "manzil-ai.png",
        alt: "Manzil AI project preview",
        github: "https://github.com/ayushk1904/Manzil-AI",
        demo: "https://circle-nectar-carrousel.ngrok-free.dev/",
      },
    };

    const spotlight = qs(".project-spotlight", section);
    const canFlip = !prefersReducedMotion && spotlight && typeof spotlight.animate === "function";
    let currentId = null;
    let flipping = false;
    let queuedId = null;

    // Preload previews so the flip never reveals a half-loaded image.
    Object.values(projects).forEach((project) => {
      new Image().src = assetPath(project.image);
    });

    function setActiveButton(projectId) {
      buttons.forEach((button) => {
        const isActive = button.dataset.project === projectId;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }

    function renderContent(projectId) {
      const project = projects[projectId];

      if (image) {
        image.src = assetPath(project.image);
        image.alt = project.alt;
      }

      if (kicker) kicker.textContent = project.kicker;
      if (title) title.textContent = project.title;
      if (summary) summary.textContent = project.summary;
      if (quote) quote.textContent = project.quote;
      if (github) github.setAttribute("href", project.github);
      if (demo) demo.setAttribute("href", project.demo);

      if (points) {
        points.innerHTML = project.points.map((point) => `<li>${point}</li>`).join("");
      }

      if (tech) {
        tech.innerHTML = project.tech.map((item) => `<li>${item}</li>`).join("");
      }
    }

    function render(projectId) {
      if (!projects[projectId]) return;

      setActiveButton(projectId);

      if (flipping) {
        queuedId = projectId;
        return;
      }

      if (projectId === currentId) return;

      const firstRender = currentId === null;
      currentId = projectId;

      if (!canFlip || firstRender) {
        renderContent(projectId);
        return;
      }

      flipping = true;
      spotlight
        .animate(
          [
            { transform: "perspective(1600px) rotateY(0deg)", opacity: 1 },
            { transform: "perspective(1600px) rotateY(-90deg)", opacity: 0.35 },
          ],
          { duration: 200, easing: "ease-in" }
        )
        .finished.then(() => {
          if (queuedId) {
            currentId = queuedId;
            queuedId = null;
          }
          renderContent(currentId);
          return spotlight.animate(
            [
              { transform: "perspective(1600px) rotateY(90deg)", opacity: 0.35 },
              { transform: "perspective(1600px) rotateY(0deg)", opacity: 1 },
            ],
            { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
          ).finished;
        })
        .catch(() => renderContent(currentId))
        .finally(() => {
          flipping = false;
          const next = queuedId;
          queuedId = null;
          if (next) render(next);
        });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => render(button.dataset.project));
      button.addEventListener("mouseenter", () => {
        if (window.matchMedia("(hover: hover)").matches) {
          render(button.dataset.project);
        }
      });
      button.addEventListener("focus", () => render(button.dataset.project));
    });

    render(buttons.find((button) => button.classList.contains("is-active"))?.dataset.project || "researchmate");
  }

  function initTiltCards() {
    if (prefersReducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    qsa(".skill-card, .info-card, .about-panel, .resume-card, .contact-info").forEach((card) => {
      card.classList.add("tilt");

      card.addEventListener("pointerenter", () => {
        card.style.transition = "transform 140ms ease-out, opacity 620ms ease, border-color 180ms ease";
        card.classList.add("is-tilting");
      });

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const maxTilt = rect.width > 600 ? 3 : 8;
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rotateX = (0.5 - py) * 2 * maxTilt;
        const rotateY = (px - 0.5) * 2 * maxTilt;

        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.transition = "transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 620ms ease, border-color 180ms ease";
        card.style.transform = "";
        card.classList.remove("is-tilting");
      });
    });
  }

  function initContactForm() {
    const form = qs("#contactForm");
    const status = qs("#formStatus");
    if (!form) return;

    function setFieldError(field, message) {
      const label = field.closest("label");
      const error = label ? qs("small", label) : null;
      if (label) {
        label.classList.toggle("is-error", Boolean(message));
      }
      if (error) {
        error.textContent = message;
      }
    }

    function validate() {
      const fields = {
        name: form.elements.name,
        email: form.elements.email,
        subject: form.elements.subject,
        message: form.elements.message
      };

      let isValid = true;
      const emailValue = fields.email.value.trim();

      if (!fields.name.value.trim()) {
        setFieldError(fields.name, "Please enter your name.");
        isValid = false;
      } else {
        setFieldError(fields.name, "");
      }

      if (!emailValue) {
        setFieldError(fields.email, "Please enter your email.");
        isValid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        setFieldError(fields.email, "Please enter a valid email.");
        isValid = false;
      } else {
        setFieldError(fields.email, "");
      }

      if (!fields.subject.value.trim()) {
        setFieldError(fields.subject, "Please add a subject.");
        isValid = false;
      } else {
        setFieldError(fields.subject, "");
      }

      if (!fields.message.value.trim()) {
        setFieldError(fields.message, "Please write a message.");
        isValid = false;
      } else {
        setFieldError(fields.message, "");
      }

      return isValid;
    }

    form.addEventListener("input", (event) => {
      if (event.target.matches("input, textarea")) {
        setFieldError(event.target, "");
        if (status) status.textContent = "";
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validate()) {
        if (status) {
          status.textContent = "Please fix the highlighted fields.";
        }
        return;
      }

      if (status) {
        status.textContent = "Sending your message...";
      }

      const formData = new FormData(form);
      const senderName = String(formData.get("name") || "").trim() || "a visitor";
      const topic = String(formData.get("subject") || "").trim();
      formData.set("_subject", `Portfolio message from ${senderName}${topic ? `: ${topic}` : ""}`);
      formData.set("_replyto", String(formData.get("email") || ""));

      // FormSubmit's AJAX endpoint returns JSON; the plain action URL is kept as the no-JS fallback.
      const ajaxUrl = form.action.replace("formsubmit.co/", "formsubmit.co/ajax/");

      fetch(ajaxUrl, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json"
        }
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Message delivery failed.");
          }
          return response.json();
        })
        .then((data) => {
          if (String(data.success) !== "true") {
            throw new Error(data.message || "Message delivery failed.");
          }

          form.reset();
          if (status) {
            status.textContent = "Thanks. Your message was sent to my Gmail.";
          }
        })
        .catch(() => {
          if (status) {
            status.textContent =
              "I could not send the form right now. Please email me at kambleayusha92@gmail.com.";
          }
        });
    });
  }

  function initFooterYear() {
    const year = qs("#year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  function init() {
    initTheme();
    initLoader();
    initNavigation();
    applyAssetPaths();
    initRevealAnimations();
    initTypingEffect();
    initProjectsShowcase();
    initTiltCards();
    initContactForm();
    initFooterYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
