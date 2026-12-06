const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;

// Page fade-in
addEventListener("DOMContentLoaded", () => document.body.classList.add("is-loaded"));
$("#year").textContent = new Date().getFullYear();

// Theme
$("#themeToggle").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("b2-theme", next);
});

// Navigation: scrolled state, hide on scroll down, active section
const nav = $("#nav");
const navLinks = $("#navLinks");
const burger = $("#burger");
let lastY = scrollY;

addEventListener("scroll", () => {
  const y = scrollY;
  nav.classList.toggle("is-scrolled", y > 10);
  const menuOpen = navLinks.classList.contains("open");
  nav.classList.toggle("is-hidden", !menuOpen && y > lastY && y > 500);
  lastY = y;
}, { passive: true });

const setMenu = (open) => {
  navLinks.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
$$("a", navLinks).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("resize", () => { if (innerWidth > 900) setMenu(false); });

const sectionLinks = $$('.nav-links a[href^="#"]:not(.btn)');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    sectionLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sectionLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });

// Scroll reveal with sibling stagger
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    revealer.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => {
  const siblings = $$(":scope > .reveal", el.parentElement);
  el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 70}ms`;
  revealer.observe(el);
});

// Product tabs
const tabs = $$(".tab");
const panels = $$(".panel");
const selectTab = (i) => {
  tabs.forEach((t, j) => { t.classList.toggle("active", i === j); t.setAttribute("aria-selected", i === j); });
  panels.forEach((p, j) => p.classList.toggle("active", i === j));
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => selectTab(i));
  t.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[n].focus();
    selectTab(n);
  });
});

// Gallery filter
$$(".filter").forEach((btn) => btn.addEventListener("click", () => {
  $$(".filter").forEach((b) => b.classList.toggle("active", b === btn));
  const f = btn.dataset.filter;
  $$(".g-item").forEach((item) => item.classList.toggle("is-hidden", f !== "all" && item.dataset.cat !== f));
}));

// Lightbox
const lightbox = $("#lightbox");
const lbImg = $("#lightboxImg");
const lbCap = $("#lightboxCap");
const closeLightbox = () => {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};
$$(".g-item").forEach((item) => {
  item.tabIndex = 0;
  const open = () => {
    const img = $("img", item);
    lbImg.src = img.src.replace(/w=\d+/, "w=1800");
    lbImg.alt = img.alt;
    lbCap.textContent = $("figcaption", item).textContent.replace(/\s+/g, " ").trim();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  item.addEventListener("click", open);
  item.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
});
$("#lightboxClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeLightbox();
  setMenu(false);
});

// "Enquire" buttons prefill the quote form
const service = $("#fservice");
$$("[data-enquire]").forEach((btn) => btn.addEventListener("click", () => {
  service.value = btn.dataset.enquire;
  $("#contact").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $("#fname").focus({ preventScroll: true }), 700);
}));

// Quote form -> WhatsApp
const form = $("#quoteForm");
const status = $("#formStatus");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const required = $$("[required]", form);
  required.forEach((f) => f.classList.toggle("is-invalid", !f.checkValidity()));
  const firstInvalid = required.find((f) => !f.checkValidity());
  if (firstInvalid) {
    status.textContent = "Please fill in your name, a valid phone number and the service.";
    firstInvalid.focus();
    return;
  }
  const v = (id) => $(id).value.trim();
  const lines = [
    "Hello B2 Printers, I'd like a quote.",
    `Name: ${v("#fname")}`,
    `Phone: ${v("#fphone")}`,
    `Service: ${v("#fservice")}`,
    v("#fqty") && `Quantity: ${v("#fqty")}`,
    v("#fdate") && `Needed by: ${v("#fdate")}`,
    v("#fmsg") && `Details: ${v("#fmsg")}`,
  ].filter(Boolean);
  open(`https://wa.me/917610008790?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  status.textContent = "Opening WhatsApp with your request…";
  form.reset();
});
$$("[required]", form).forEach((f) => f.addEventListener("input", () => {
  f.classList.remove("is-invalid");
  status.textContent = "";
}));
