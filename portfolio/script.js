// Paste your links between the quotes to activate the buttons.
const LINKS = {
  marineguardCode: "https://github.com/keerthi-6302/mairitime-AI-Threat-Monitor---Cyclone-Iceberg-Detection-Platform",
  marineguardDemo: "https://maritime-ai-sentinel.onrender.com/",
  learningpathCode: "https://github.com/keerthi-6302/Learning-Path-AI",
  learningpathDemo: "https://learningpath-ai.vercel.app/",
  mongodb: "assets/certificates/mongodb-associate-developer.pdf",
  java: "assets/certificates/object-oriented-programming-in-java.pdf"
};
// Optional: a Formspree endpoint. If empty, the visitor's email app opens.
const FORM_ENDPOINT = "";

document.querySelectorAll("[data-link]").forEach(a => {
  const url = LINKS[a.dataset.link];
  if (!url) return;
  a.href = url; a.target = "_blank"; a.rel = "noopener";
  a.removeAttribute("aria-disabled"); a.removeAttribute("title");
});

const canvas = document.getElementById("particle-canvas");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointer = { x: 0, y: 0, active: false };
let particles = [];
let width = 0, height = 0, frame = 0, animationId = 0;
const connectionDistance = 130;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = width < 700 ? 35 : 90;
  while (particles.length < count) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      radius: Math.random() * 1.5 + 0.7
    });
  }
  particles.length = count;
  drawFrame();
}

function drawFrame() {
  context.clearRect(0, 0, width, height);

  if (pointer.active) {
    const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 300);
    glow.addColorStop(0, "rgba(59, 130, 246, 0.09)");
    glow.addColorStop(0.55, "rgba(167, 139, 250, 0.035)");
    glow.addColorStop(1, "rgba(5, 11, 36, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
  }

  context.lineWidth = 0.7;
  for (let wave = 0; wave < 3; wave++) {
    context.beginPath();
    for (let x = 0; x <= width; x += 18) {
      const y = height * (0.24 + wave * 0.25) +
        Math.sin(x * 0.004 + frame * 0.006 + wave) * (18 + wave * 5);
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);

      if (x % 36 === 0) {
        context.fillStyle = "rgba(34, 211, 238, 0.16)";
        context.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    context.strokeStyle = "rgba(59, 130, 246, 0.045)";
    context.stroke();
  }

  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];

    if (!reducedMotion.matches) {
      if (pointer.active) {
        const dx = pointer.x - particle.x, dy = pointer.y - particle.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 170 && distance > 0) {
          particle.vx += dx / distance * 0.003;
          particle.vy += dy / distance * 0.003;
        }
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vx *= 0.999;
      particle.vy *= 0.999;
      if (particle.x < -5) particle.x = width + 5;
      if (particle.x > width + 5) particle.x = -5;
      if (particle.y < -5) particle.y = height + 5;
      if (particle.y > height + 5) particle.y = -5;
    }

    for (let j = i + 1; j < particles.length; j++) {
      const other = particles[j];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
      if (distance < connectionDistance) {
        context.strokeStyle = `rgba(59, 130, 246, ${(1 - distance / connectionDistance) * 0.22})`;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }

    if (pointer.active) {
      const distance = Math.hypot(pointer.x - particle.x, pointer.y - particle.y);
      if (distance < connectionDistance) {
        context.strokeStyle = `rgba(34, 211, 238, ${(1 - distance / connectionDistance) * 0.32})`;
        context.beginPath();
        context.moveTo(pointer.x, pointer.y);
        context.lineTo(particle.x, particle.y);
        context.stroke();
      }
    }

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = i % 7 === 0 ? "rgba(34, 211, 238, 0.78)" : "rgba(147, 197, 253, 0.68)";
    context.shadowBlur = 10;
    context.shadowColor = i % 7 === 0 ? "#22d3ee" : "#3b82f6";
    context.fill();
    context.shadowBlur = 0;
  }
}

function animate() {
  drawFrame();
  frame++;
  animationId = window.requestAnimationFrame(animate);
}

function startAnimation() {
  if (document.hidden || reducedMotion.matches || animationId) return;
  animationId = window.requestAnimationFrame(animate);
}

function stopAnimation() {
  if (animationId) window.cancelAnimationFrame(animationId);
  animationId = 0;
}

resizeCanvas();
if (!reducedMotion.matches) startAnimation();
window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", event => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});
document.addEventListener("pointerleave", () => { pointer.active = false; });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAnimation();
  else startAnimation();
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    stopAnimation();
    drawFrame();
  } else {
    startAnimation();
  }
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll("main section, .card, .row, [data-reveal]").forEach(element => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}

const menu = document.getElementById("menu"), nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });

const homeSection = document.getElementById("home");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const headingObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        homeSection.classList.remove("home-heading-active");
        void homeSection.offsetWidth;
        homeSection.classList.add("home-heading-active");
      } else {
        homeSection.classList.remove("home-heading-active");
      }
    });
  }, { threshold: 0.1 });
  headingObserver.observe(homeSection);
} else {
  homeSection.classList.add("home-heading-active");
}

const navigationLinks = [...nav.querySelectorAll('a[href^="#"]:not([data-nav-ignore])')];
const sectionVisibility = new Map();
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) sectionVisibility.set(entry.target.id, entry.intersectionRatio);
      else sectionVisibility.delete(entry.target.id);
    });
    const currentSection = [...sectionVisibility.entries()].sort((a, b) => b[1] - a[1])[0];
    navigationLinks.forEach(link => {
      const active = currentSection && link.hash === "#" + currentSection[0];
      link.classList.toggle("active", !!active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75] });

  navigationLinks.forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    if (section) sectionObserver.observe(section);
  });
}

const form = document.getElementById("form"), statusText = document.getElementById("status");
form.addEventListener("submit", async e => {
  e.preventDefault();
  statusText.textContent = "";
  let firstBad = null;
  form.querySelectorAll("input, textarea").forEach(f => {
    let msg = "";
    if (!f.value.trim()) msg = f.type === "email" ? "Please enter your email address." : "This field is required.";
    else if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value.trim())) msg = "Enter a valid email address.";
    document.getElementById(f.id + "-error").textContent = msg;
    f.setAttribute("aria-invalid", !!msg);
    if (msg && !firstBad) firstBad = f;
  });
  if (firstBad) return firstBad.focus();
  const d = Object.fromEntries(new FormData(form));
  if (!FORM_ENDPOINT) {
    statusText.textContent = "This site is not connected to a message delivery service. Your email app should open with the message; send it there to complete delivery.";
    location.href = "mailto:samudralakeerthi1@gmail.com?subject=" + encodeURIComponent(d.subject) +
      "&body=" + encodeURIComponent(d.message + "\n\nFrom: " + d.name + " (" + d.email + ")");
    return;
  }
  try {
    const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    if (!r.ok) throw new Error();
    form.reset(); statusText.textContent = "Message sent.";
  } catch { statusText.textContent = "Message could not be sent. Please email me directly."; }
});
