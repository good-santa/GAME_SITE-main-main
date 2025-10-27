const ICON_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

function createUseElement(spriteUrl, name) {
  const use = document.createElementNS(ICON_NS, "use");
  const href = `${spriteUrl}#${name}`;
  use.setAttribute("href", href);
  use.setAttributeNS(XLINK_NS, "xlink:href", href);
  return use;
}

function renderSpriteIcon(el, name, options = {}) {
  if (!el || !name) return;
  const spriteUrl = document.body?.dataset?.iconSprite;
  if (!spriteUrl) return;

  let svg = el.querySelector("svg");
  if (!svg) {
    svg = document.createElementNS(ICON_NS, "svg");
    svg.classList.add("icon");
    svg.setAttribute("aria-hidden", "true");
    if (options.title) {
      const title = document.createElementNS(ICON_NS, "title");
      title.textContent = options.title;
      svg.appendChild(title);
    }
    el.textContent = "";
    el.appendChild(svg);
  }

  let use = svg.querySelector("use");
  if (!use) {
    use = createUseElement(spriteUrl, name);
    svg.appendChild(use);
  } else {
    const href = `${spriteUrl}#${name}`;
    use.setAttribute("href", href);
    use.setAttributeNS(XLINK_NS, "xlink:href", href);
  }

  el.setAttribute("data-lucide", name);
}

document.addEventListener("DOMContentLoaded", () => {
  const spriteUrl = document.body?.dataset?.iconSprite;
  if (spriteUrl) {
    document
      .querySelectorAll("[data-lucide]")
      .forEach((node) => renderSpriteIcon(node, node.getAttribute("data-lucide")));
  }

  const toggleBtn = document.querySelector("[data-filter-toggle]");
  const content = document.getElementById("filter-content");

  if (toggleBtn && content) {
    const icon = toggleBtn.querySelector("[data-lucide]");

    const setOpen = (open) => {
      toggleBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        content.hidden = false;
        content.style.maxHeight = content.scrollHeight + "px";
        content.classList.add("open");
      } else {
        content.style.maxHeight = content.scrollHeight + "px";
        requestAnimationFrame(() => {
          content.style.maxHeight = "0px";
          content.classList.remove("open");
        });
        content.addEventListener(
          "transitionend",
          () => {
            if (!content.classList.contains("open")) content.hidden = true;
          },
          { once: true },
        );
      }
      if (icon) {
        renderSpriteIcon(icon, open ? "chevron-up" : "chevron-down");
      }
    };

    toggleBtn.addEventListener("click", () => {
      const open = toggleBtn.getAttribute("aria-expanded") === "true";
      setOpen(!open);
    });
  }

  // Dropdown menus (Steam-like)
  const dropdowns = document.querySelectorAll("[data-dropdown]");
  const closeAll = () =>
    dropdowns.forEach((d) => {
      const panel = d.querySelector(".dropdown");
      const btn = d.querySelector("[data-dropdown-toggle]");
      if (panel && btn) {
        panel.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });

  dropdowns.forEach((d) => {
    const btn = d.querySelector("[data-dropdown-toggle]");
    const panel = d.querySelector(".dropdown");
    if (!btn || !panel) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = btn.getAttribute("aria-expanded") === "true";
      closeAll();
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });

    d.addEventListener("mouseenter", () => {
      btn.setAttribute("aria-expanded", "true");
      panel.hidden = false;
    });
    d.addEventListener("mouseleave", () => {
      btn.setAttribute("aria-expanded", "false");
      panel.hidden = true;
    });
  });

  document.addEventListener("click", (e) => {
    if (!(e.target.closest && e.target.closest("[data-dropdown]"))) {
      closeAll();
    }
  });
});

window.renderSpriteIcon = renderSpriteIcon;
