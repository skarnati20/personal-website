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
