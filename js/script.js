/**
 * Personal Software Developer Portfolio — ES6+ Interactive Behavior
 * Pure vanilla JavaScript with zero external dependencies.
 */

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-enabled");

  const themeToggle = document.getElementById("theme-toggle");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-navigation");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const revealElements = document.querySelectorAll(".reveal");
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const yearEl = document.getElementById("current-year");
  const backToTopBtn = document.getElementById("back-to-top");

  const projectModal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalOkBtn = document.getElementById("modal-ok");
  const placeholderLinks = document.querySelectorAll('a[data-placeholder="true"]');

  let lastFocusedElement = null;

  /* 1. Dark / Light Theme Management (Defaults to Dark Theme) */
  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("portfolio-theme");
    } catch (_) {
      return null;
    }
  })();

  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch (_) {
        // Ignore storage errors in restricted contexts
      }
    });
  }

  /* 2. Dynamic Footer Copyright Year */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 3. Responsive Mobile Menu Toggle */
  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!primaryNav.classList.contains("is-open")) return;
      if (!primaryNav.contains(event.target) && !navToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
  }

  /* 4. Active Navigation Indicator on Scroll */
  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href");
      link.classList.toggle("active", targetId === `#${sectionId}`);
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* 5. Scroll Reveal Animations */
  if ("IntersectionObserver" in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* 6. Back-to-Top Functionality */
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* 7. Optional Placeholder Modal */
  function openModal(projectName, linkType, sampleUrl) {
    if (!projectModal || !modalTitle || !modalBody) return;
    lastFocusedElement = document.activeElement;
    modalTitle.textContent = `${linkType} — Sample Placeholder`;
    modalBody.textContent =
      `"${projectName}" is currently a sample project template. ` +
      `Update the href ("${sampleUrl}") and remove data-placeholder="true" in index.html to link directly to your live ${linkType.toLowerCase()}.`;
    projectModal.hidden = false;
    if (modalOkBtn) modalOkBtn.focus();
  }

  function closeModal() {
    if (!projectModal || projectModal.hidden) return;
    projectModal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  placeholderLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const projectName = link.dataset.project || "Sample Project";
      const linkType = link.dataset.linkType || "Project Link";
      const sampleUrl = link.getAttribute("href") || "#";
      openModal(projectName, linkType, sampleUrl);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalOkBtn) modalOkBtn.addEventListener("click", closeModal);
  if (projectModal) {
    projectModal.addEventListener("click", (event) => {
      if (event.target === projectModal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (primaryNav && primaryNav.classList.contains("is-open")) {
      setMenuOpen(false);
      if (navToggle) navToggle.focus();
    }
    closeModal();
  });

  /* 8. Contact Form Client-Side Validation (Frontend Demo Only) */
  function showFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("contact-name");
      const emailInput = document.getElementById("contact-email");
      const subjectInput = document.getElementById("contact-subject");
      const messageInput = document.getElementById("contact-message");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const subject = subjectInput ? subjectInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name) {
        showFormStatus("Please enter your name.", "error");
        if (nameInput) nameInput.focus();
        return;
      }

      if (!email || !isValidEmail(email)) {
        showFormStatus("Please enter a valid email address.", "error");
        if (emailInput) emailInput.focus();
        return;
      }

      if (!subject) {
        showFormStatus("Please enter a subject.", "error");
        if (subjectInput) subjectInput.focus();
        return;
      }

      if (message.length < 10) {
        showFormStatus("Please write a message of at least 10 characters.", "error");
        if (messageInput) messageInput.focus();
        return;
      }

      showFormStatus(
        `Demo validation passed for ${name}! Note: This is a frontend-only portfolio — no message was actually sent. Please email harsithh974@gmail.com directly or connect a form service.`,
        "success"
      );
      contactForm.reset();
    });
  }
})();
