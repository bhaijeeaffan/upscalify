const slider = document.getElementById("hero-slider");
const counter = document.getElementById("current-slide");
const progressBar = document.getElementById("progress-bar");
const cursorDot = document.getElementById("cursor-dot");
const cursorOutline = document.getElementById("cursor-outline");

let currentIndex = 0;
const slideCount = document.querySelectorAll(".scroll-item").length;
const slideDuration = 5000; // 5 seconds
let autoPlayTween;

// --- 0. THEME TOGGLE (DARK / LIGHT) ---
const THEME_STORAGE_KEY = "upscalify-theme";

function applyTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.classList.toggle("light-theme", isLight);

  const icon = document.getElementById("theme-toggle-icon");
  if (icon) {
    icon.className = isLight ? "fa-regular fa-moon" : "fa-regular fa-sun";
  }

  const logo = document.getElementById("nav-logo");
  if (logo) {
    logo.src = isLight
      ? "upscalify-Logo-light.png"
      : "upscalify-Logo-removebg.png";
  }
}

function initThemeToggle() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
  applyTheme(savedTheme);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nextTheme = document.documentElement.classList.contains("light-theme")
        ? "dark"
        : "light";
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }
}

// Apply saved theme immediately to minimize flash before navbar loads
applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || "dark");

// --- 0. NAVBAR LOADING ---

async function loadNavbar() {
  try {
    const response = await fetch("nav.html");
    const navContent = await response.text();
    document.getElementById("nav-placeholder").innerHTML = navContent;

    // Auto-Highlight Active Page
    const currentPage =
      window.location.pathname.split("/").pop() || "home.html";
    document.querySelectorAll(".nav-link").forEach((link) => {
      if (link.getAttribute("href") === currentPage) {
        link.classList.remove("opacity-50");
        link.classList.add("opacity-100", "text-blue-400");
      }
    });

    initThemeToggle();
    initMobileMenu();
  } catch (err) {
    console.error("Navbar failed to load:", err);
  }
}

function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const closeBtn = document.getElementById("close-menu");
  const overlay = document.getElementById("mobile-overlay");

  if (!btn || !overlay) return;

  btn.addEventListener("click", () => {
    overlay.classList.add("active");

    // Reset and Animate links
    gsap.fromTo(
      ".mobile-link",
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.2,
      },
    );
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      overlay.classList.remove("active");
    });
  }

  // Close menu when a link is clicked
  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => overlay.classList.remove("active"));
  });
}
loadNavbar();

// --- 1. MOUSE TRACKER ---
window.addEventListener("mousemove", (e) => {
  gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0 });
  gsap.to(cursorOutline, {
    x: e.clientX - 20,
    y: e.clientY - 20,
    duration: 0.15,
  });
});

document.querySelectorAll(".interactive").forEach((el) => {
  el.addEventListener("mouseenter", () => {
    gsap.to(cursorOutline, {
      scale: 1.5,
      background: "rgba(255,255,255,0.1)",
      borderColor: "transparent",
      duration: 0.3,
    });
  });
  el.addEventListener("mouseleave", () => {
    gsap.to(cursorOutline, {
      scale: 1,
      background: "transparent",
      borderColor: "rgba(255,255,255,0.5)",
      duration: 0.3,
    });
  });
});

// --- 2. AUTO-PLAY LOGIC ---
function startAutoPlay() {
  if (!slider || !progressBar || slideCount === 0) return;

  if (autoPlayTween) autoPlayTween.kill();

  // Reset Progress Bar
  gsap.set(progressBar, { width: "0%" });

  // Animate Progress Bar
  autoPlayTween = gsap.to(progressBar, {
    width: "100%",
    duration: slideDuration / 1000,
    ease: "none",
    onComplete: () => {
      navigate(1);
    },
  });
}

function navigate(direction) {
  if (!slider || slideCount === 0) return;

  currentIndex += direction;

  if (currentIndex >= slideCount) currentIndex = 0;
  if (currentIndex < 0) currentIndex = slideCount - 1;

  slider.scrollTo({
    left: currentIndex * window.innerWidth,
    behavior: "smooth",
  });

  startAutoPlay();
}

function manualNav(dir) {
  navigate(dir);
}

// --- 3. CONTENT ANIMATION ---
function animateContent(slide) {
  const elements = [
    slide.querySelector(".sub-text"),
    slide.querySelector(".main-title"),
    slide.querySelector(".desc-text"),
    slide.querySelector(".cta-btn"),
  ];
  gsap.fromTo(
    elements,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.1,
      ease: "power4.out",
      overwrite: true,
    },
  );
}

// --- 4. SCROLL OBSERVER ---
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const slide = entry.target;
        const index = Array.from(slider.children).indexOf(slide);
        const color = slide.getAttribute("data-color");

        currentIndex = index;
        slide.classList.add("active-slide");
        counter.innerText = (index + 1).toString().padStart(2, "0");
        counter.style.color = color;
        progressBar.style.backgroundColor = color;
        cursorOutline.style.borderColor = color;

        animateContent(slide);
      } else {
        entry.target.classList.remove("active-slide");
      }
    });
  },
  { root: slider, threshold: 0.6 },
);

document
  .querySelectorAll(".scroll-item")
  .forEach((item) => observer.observe(item));

// --- 2. WORKS PAGE FILTER LOGIC ---
// This filters the project grid based on the button clicked
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // Update active button styling
    filterButtons.forEach((btn) =>
      btn.classList.remove("active-filter", "border-blue-500", "text-blue-400"),
    );
    button.classList.add("active-filter", "border-blue-500", "text-blue-400");

    const filterValue = button.dataset.filter;

    projectCards.forEach((card) => {
      const isVisible =
        filterValue === "all" || card.dataset.category === filterValue;
      card.style.display = isVisible ? "" : "none";
      card.classList.toggle("active", isVisible);
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  // Check if gsap is loaded
  if (typeof gsap !== "undefined") {
    const tl = gsap.timeline({
      defaults: { ease: "power4.out", duration: 1.2 },
    });

    tl.to(".gsap-reveal", {
      opacity: 1,
      y: 0,
      stagger: 0.2,
      delay: 0.5, // Gives the page a moment to breath
    });
  } else {
    // Fallback: If GSAP fails, just show everything
    document.querySelectorAll(".gsap-reveal").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const observerOptions = {
    threshold: 0.2, // Trigger when 20% of the element is visible
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Add the active class to trigger the CSS transition
        entry.target.classList.add("active");

        // Optional: Stop observing once the animation has played
        // observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Target all elements with the 'reveal' class
  const revealElements = document.querySelectorAll(".reveal");
  revealElements.forEach((el) => observer.observe(el));
});

// Start everything
window.onload = startAutoPlay;
