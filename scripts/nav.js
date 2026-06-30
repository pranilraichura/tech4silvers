// Mobile navigation disclosure + scroll-spy highlighting.
// Without JavaScript the nav still works: a <noscript> rule reveals the links
// and the footer provides a full, JS-free navigation list.

export function initNav(root = document) {
  const headerInner = root.querySelector(".header-inner");
  const toggle = root.querySelector("[data-nav-toggle]");
  const nav = root.querySelector("#primary-nav");
  if (!headerInner || !toggle || !nav) return;

  function setOpen(open) {
    headerInner.setAttribute("data-nav-open", String(open));
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", () => {
    const open = headerInner.getAttribute("data-nav-open") === "true";
    setOpen(!open);
  });

  // Close the menu after choosing a destination.
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  // Escape closes the menu and returns focus to the toggle.
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && headerInner.getAttribute("data-nav-open") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  initScrollSpy(root, nav);
}

/** Highlight the nav link whose section is currently in view. */
function initScrollSpy(root, nav) {
  if (typeof IntersectionObserver === "undefined") return;
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const map = new Map();
  links.forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    const section = root.getElementById?.(id) ?? document.getElementById(id);
    if (section) map.set(section, link);
  });
  if (map.size === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = map.get(entry.target);
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach((l) => l.removeAttribute("aria-current"));
          link.setAttribute("aria-current", "true");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  map.forEach((_link, section) => observer.observe(section));
}
