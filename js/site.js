/**
 * Minimalist Writer Site Shared Script
 * Author: Sai Karnati
 */

// Initialize theme immediately
(function initTheme() {
  const saved = localStorage.getItem("site_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
})();

// Document Ready
document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  if (document.getElementById("experience-stream")) {
    loadExperienceStream("experience-stream");
  }
  if (document.getElementById("projects-stream")) {
    loadProjectsStream("projects-stream");
  }
  if (document.getElementById("selected-projects-stream")) {
    loadProjectsStream("selected-projects-stream", { selectedIds: ["apprentice", "harold"] });
  }
});

function setupThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = "true";

  function updateButtonLabel() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    btn.textContent = current === "dark" ? "[ Light Mode ]" : "[ Dark Mode ]";
  }

  updateButtonLabel();

  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("site_theme", next);
    updateButtonLabel();
  });
}

/**
 * SiteHeader Web Component
 * Usage: <site-header active="about"></site-header>
 * Options for active: "about", "experience", "projects", "essays", "reading"
 */
class SiteHeader extends HTMLElement {
  connectedCallback() {
    const active = this.getAttribute("active") || this.detectActivePage();

    const navItems = [
      { id: "about", href: "index.html", label: "About" },
      { id: "experience", href: "experience.html", label: "Experience" },
      { id: "projects", href: "projects.html", label: "Projects" },
      { id: "essays", href: "essays.html", label: "Essays" },
      { id: "reading", href: "reading.html", label: "Reading" }
    ];

    const navLinks = navItems.map(item => {
      const isActive = item.id === active ? ' class="active"' : '';
      return `<a href="${item.href}"${isActive}>${item.label}</a>`;
    }).join("\n        ");

    this.innerHTML = `
  <header class="site-header">
    <div class="container">
      <div class="header-top">
        <div class="site-title"><a href="index.html">Sai Karnati</a></div>
        <button id="theme-toggle" class="theme-toggle">[ Dark Mode ]</button>
      </div>
      <nav class="main-nav">
        ${navLinks}
      </nav>
    </div>
  </header>`;

    setupThemeToggle();
  }

  detectActivePage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes("experience")) return "experience";
    if (path.includes("projects")) return "projects";
    if (path.includes("essays") || path.includes("article")) return "essays";
    if (path.includes("reading")) return "reading";
    return "about";
  }
}

if (!customElements.get("site-header")) {
  customElements.define("site-header", SiteHeader);
}

// Minimal Markdown parser
function parseMarkdown(md) {
  if (!md) return "";

  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks: ```lang ... ```
  html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code class="language-${lang}">${code.trim()}</code></pre>`;
  });

  // Blockquotes: > quote
  html = html.replace(/^&gt;[ \t]?(.*)$/gm, "<blockquote>$1</blockquote>");

  // Headings
  html = html.replace(/^### (.*$)/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*$)/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gm, "<h1>$1</h1>");

  // Bold & Italic
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Inline code: `code`
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Links: [text](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Lists
  html = html.replace(/^[ \t]*-[ \t]+(.*)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, "<ul>$1</ul>");
  html = html.replace(/<\/ul>\s*<ul>/g, "");

  // Paragraphs
  const blocks = html.split(/\n{2,}/);
  html = blocks.map(block => {
    block = block.trim();
    if (!block) return "";
    if (/^<(h[1-6]|ul|ol|pre|blockquote)/.test(block)) {
      return block;
    }
    return `<p>${block.replace(/\n/g, "<br>")}</p>`;
  }).join("\n");

  return html;
}

// Fetch helper
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP error ${res.status}`);
  return await res.json();
}

// Project Badge Content helper
function getProjectBadgeContent(proj) {
  if (proj.svg) {
    return proj.svg;
  }
  if (proj.proj_img && proj.proj_img.endsWith(".svg")) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" width="96" height="96" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>`;
  }
  return `<img src="${proj.proj_img}" alt="${proj.title}" loading="lazy">`;
}

// Render a single project entry HTML
function renderProjectEntryHTML(proj) {
  const badgeContent = getProjectBadgeContent(proj);
  return `
      <div class="project-entry" id="project-${proj.id}">
        <div class="project-head">
          <span class="project-name">
            <a href="${proj.link}" target="_blank" rel="noopener noreferrer">${proj.title}</a>
          </span>
        </div>
        <button class="project-badge" aria-label="Toggle description for ${proj.title}" title="Click to view description">
          ${badgeContent}
        </button>
        <p class="project-summary">${proj.description || ""}</p>
        <span class="project-year">${proj.year}</span>
      </div>`;
}

// Render a single experience block HTML
function renderExperienceBlockHTML(exp) {
  const cleanTitle = (exp.company || "").replace(/<[^>]*>/g, " ");
  const badgeClass = exp.badge_class ? ` ${exp.badge_class}` : "";
  const logoClass = exp.logo_class ? ` class="${exp.logo_class}"` : "";
  const descHTML = exp.description ? `\n        <p class="experience-summary">${exp.description}</p>` : "";

  return `
      <div class="experience-block" id="exp-${exp.id}">
        <div class="experience-firm">${exp.company}</div>
        <button class="experience-emblem${badgeClass}" aria-label="Toggle description for ${cleanTitle}" title="Click to view description">
          <img src="${exp.img_path}" alt="${cleanTitle}"${logoClass} loading="lazy">
        </button>
        <div class="experience-role">${exp.role}</div>
        <span class="experience-dates">${exp.dates}</span>${descHTML}
      </div>`;
}

// Attach toggles to project entries
function attachProjectToggles(container) {
  if (!container) return;
  container.querySelectorAll(".project-badge").forEach(badge => {
    badge.addEventListener("click", () => {
      const entry = badge.closest(".project-entry");
      if (entry) entry.classList.toggle("expanded");
    });
  });
}

// Attach toggles to experience blocks
function attachExperienceToggles(container) {
  if (!container) return;
  container.querySelectorAll(".experience-emblem").forEach(badge => {
    badge.addEventListener("click", () => {
      const block = badge.closest(".experience-block");
      if (block) block.classList.toggle("expanded");
    });
  });
}

// Dynamically load and render projects stream
async function loadProjectsStream(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let projects = null;
  try {
    projects = await fetchJSON("data/projects.json");
  } catch (err) {
    if (window.PROJECTS_DATA) projects = window.PROJECTS_DATA;
  }

  if (projects) {
    let items = projects;
    if (options.selectedIds && Array.isArray(options.selectedIds)) {
      items = options.selectedIds.map(id => projects.find(p => p.id === id)).filter(Boolean);
    }
    container.innerHTML = items.map(renderProjectEntryHTML).join("\n");
  }
  attachProjectToggles(container);
}

// Dynamically load and render experience stream
async function loadExperienceStream(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let experiences = null;
  try {
    experiences = await fetchJSON("data/experience.json");
  } catch (err) {
    if (window.EXPERIENCE_DATA) experiences = window.EXPERIENCE_DATA;
  }

  if (experiences) {
    container.innerHTML = experiences.map(renderExperienceBlockHTML).join("\n");
  }
  attachExperienceToggles(container);
}
