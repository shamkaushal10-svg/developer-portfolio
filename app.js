const canvas = document.querySelector("#universe");
const ctx = canvas.getContext("2d", { alpha: true });
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let width, height, dpr, stars = [], pointer = { x: innerWidth / 2, y: innerHeight / 2 };

function resizeUniverse() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(220, Math.floor((width * height) / 6500));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1.2 + .15,
    size: Math.random() * 1.4 + .2,
    phase: Math.random() * Math.PI * 2
  }));
}

function drawUniverse(time = 0) {
  ctx.clearRect(0, 0, width, height);
  const nebula = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, Math.max(width, height) * .72);
  nebula.addColorStop(0, "rgba(70, 35, 150, .13)");
  nebula.addColorStop(.45, "rgba(15, 35, 80, .06)");
  nebula.addColorStop(1, "rgba(5, 5, 16, 0)");
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    if (!reducedMotion) {
      star.y += .025 * star.z;
      if (star.y > height + 3) star.y = -3;
    }
    const twinkle = .45 + Math.sin(time * .0012 + star.phase) * .28;
    const px = star.x + (pointer.x - width / 2) * star.z * -.006;
    const py = star.y + (pointer.y - height / 2) * star.z * -.006;
    ctx.beginPath();
    ctx.arc(px, py, star.size * star.z, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${star.z > .8 ? "150,210,255" : "220,218,255"},${twinkle})`;
    ctx.fill();
  }
  if (!reducedMotion) requestAnimationFrame(drawUniverse);
}

resizeUniverse();
drawUniverse();
addEventListener("resize", resizeUniverse);
if (location.hash) {
  requestAnimationFrame(() => {
    document.querySelector(location.hash)?.scrollIntoView({ behavior: "auto" });
  });
}
addEventListener("pointermove", event => {
  pointer = { x: event.clientX, y: event.clientY };
  document.documentElement.style.setProperty("--mx", `${event.clientX}px`);
  document.documentElement.style.setProperty("--my", `${event.clientY}px`);
});

const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector("nav");
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  nav.style.display = open ? "flex" : "";
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    nav.style.display = "";
    menuButton.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll(".magnetic").forEach(button => {
  button.addEventListener("pointermove", event => {
    if (reducedMotion) return;
    const rect = button.getBoundingClientRect();
    button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .1}px, ${(event.clientY - rect.top - rect.height / 2) * .1}px)`;
  });
  button.addEventListener("pointerleave", () => button.style.transform = "");
});

const radarShapes = {
  interface: "polygon(50% 0,100% 38%,76% 100%,15% 85%,0 30%)",
  linux: "polygon(50% 9%,92% 26%,88% 83%,28% 100%,0 40%)",
  systems: "polygon(50% 0,86% 32%,100% 78%,35% 88%,7% 48%)",
  product: "polygon(50% 8%,100% 45%,70% 93%,12% 100%,0 28%)"
};
document.querySelectorAll(".stack-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".stack-item").forEach(node => node.classList.remove("active"));
    item.classList.add("active");
    document.querySelector(".radar-shape").style.clipPath = radarShapes[item.dataset.stack];
  });
});

const terminal = document.querySelector("#terminal");
const terminalInput = document.querySelector("#terminalInput");
const terminalOutput = document.querySelector("#terminalOutput");
document.querySelectorAll("[data-terminal]").forEach(button => button.addEventListener("click", () => {
  terminal.showModal();
  setTimeout(() => terminalInput.focus(), 60);
}));
terminal.querySelector(".terminal-bar button").addEventListener("click", () => terminal.close());
addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    terminal.open ? terminal.close() : terminal.showModal();
    if (terminal.open) setTimeout(() => terminalInput.focus(), 60);
  }
});

const commands = {
  help: `Commands: <b>about</b>, <b>projects</b>, <b>stack</b>, <b>github</b>, <b>contact</b>, <b>clear</b>`,
  about: `Software developer building Linux tools, public-interest platforms, and interactive web experiences.`,
  projects: `Featured: internet-infrastructure-3d, india-opportunity-atlas, winmint-styler, vpn10.`,
  stack: `HTML / CSS / JavaScript / Python / GTK / Shell / Linux / Debian packaging / GitHub Pages`,
  github: `<a href="https://github.com/shamkaushal10-svg" target="_blank" rel="noreferrer">github.com/shamkaushal10-svg ↗</a>`,
  contact: `Open an issue or discussion through GitHub: <a href="https://github.com/shamkaushal10-svg" target="_blank" rel="noreferrer">@shamkaushal10-svg ↗</a>`
};

document.querySelector("#terminalForm").addEventListener("submit", event => {
  event.preventDefault();
  const command = terminalInput.value.trim().toLowerCase();
  terminalOutput.insertAdjacentHTML("beforeend", `<p><span style="color:#56e8ff">visitor@universe:~$</span> ${escapeHtml(command)}</p>`);
  if (command === "clear") {
    terminalOutput.innerHTML = "";
  } else {
    terminalOutput.insertAdjacentHTML("beforeend", `<p>${commands[command] || `Command not found: ${escapeHtml(command)}. Type <b>help</b>.`}</p>`);
  }
  terminalInput.value = "";
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
});

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.animate(
        [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
        { duration: reducedMotion ? 1 : 700, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }
      );
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .08 });
document.querySelectorAll(".project,.principles article,.repo-grid a,.stack-item").forEach(node => revealObserver.observe(node));
document.querySelector("#year").textContent = new Date().getFullYear();
