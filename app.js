const root = document.documentElement;
const cursor = document.querySelector(".cursor");
const cursorDot = document.querySelector(".cursor-dot");
const progress = document.querySelector(".scroll-progress");
const loader = document.querySelector("[data-loader]");
const menuToggle = document.querySelector(".menu-toggle");
const panels = {
  edicoes: {
    eyebrow: "Registro por ano",
    title: "Edicoes da festa",
    text: "Organize cada celebracao com ano, periodo, status, programacao e observacoes para manter historico e planejar proximos encontros."
  },
  participantes: {
    eyebrow: "Cadastro comunitario",
    title: "Participantes vivos",
    text: "Registre guardas, moradores, devotos, organizacao e convidados vinculados a cada edicao da festividade."
  },
  locais: {
    eyebrow: "Territorio",
    title: "Rotas e pontos rituais",
    text: "Mapeie Sede da Irmandade, Rio Paraopeba, barca, trajetos e outros locais que estruturam a celebracao."
  },
  cultura: {
    eyebrow: "Acervo",
    title: "Informacao cultural",
    text: "Guarde narrativas, documentos, personagens, ritos e expressoes que ajudam a comunidade a preservar sua memoria."
  }
};

const defaultParticipants = [
  { name: "Irmandade Santa Isabel", role: "Organizacao", year: 2026 },
  { name: "Guardas de Congado", role: "Guarda/Terno", year: 2026 },
  { name: "Comunidade da Colonia", role: "Morador", year: 2026 }
];

const stored = JSON.parse(localStorage.getItem("react2-participants") || "null");
let participants = Array.isArray(stored) ? stored : defaultParticipants;

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("done"), 450);
});

window.addEventListener("pointermove", (event) => {
  root.style.setProperty("--mx", `${event.clientX}px`);
  root.style.setProperty("--my", `${event.clientY}px`);

  if (cursor && cursorDot) {
    cursor.animate({ left: `${event.clientX}px`, top: `${event.clientY}px` }, { duration: 420, fill: "forwards" });
    cursorDot.animate({ left: `${event.clientX}px`, top: `${event.clientY}px` }, { duration: 80, fill: "forwards" });
  }
});

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;
  progress.style.transform = `scaleX(${ratio})`;
  document.body.style.setProperty("--scroll", ratio.toFixed(4));
});

menuToggle.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll(".magnetic").forEach((element) => {
  element.addEventListener("pointerenter", () => cursor?.classList.add("is-active"));
  element.addEventListener("pointerleave", () => {
    cursor?.classList.remove("is-active");
    element.style.transform = "";
  });
  element.addEventListener("pointermove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
  });
});

document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--card-x", `${px * 100}%`);
    card.style.setProperty("--card-y", `${py * 100}%`);
    card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-6px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
  revealObserver.observe(element);
});

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll("[data-count]").forEach((element) => countObserver.observe(element));

function animateCount(element) {
  const end = Number(element.dataset.count);
  const start = performance.now();
  const duration = 1300;

  function tick(now) {
    const progressValue = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progressValue, 3);
    element.textContent = Math.round(end * eased).toLocaleString("pt-BR");
    if (progressValue < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

document.querySelectorAll(".system-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".system-tab").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    const panel = panels[button.dataset.panel];
    document.querySelector("#panel-eyebrow").textContent = panel.eyebrow;
    document.querySelector("#panel-title").textContent = panel.title;
    document.querySelector("#panel-text").textContent = panel.text;
  });
});

const form = document.querySelector("[data-register-form]");
const board = document.querySelector("[data-participants]");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  participants = [{ name: data.name, role: data.role, year: Number(data.year) }, ...participants].slice(0, 9);
  localStorage.setItem("react2-participants", JSON.stringify(participants));
  form.reset();
  form.elements.year.value = new Date().getFullYear();
  renderParticipants();
});

function renderParticipants() {
  board.innerHTML = participants
    .map(
      (participant) => `
        <article class="participant-card reveal in-view" data-tilt>
          <span>${escapeHtml(participant.role)} - ${Number(participant.year) || ""}</span>
          <strong>${escapeHtml(participant.name)}</strong>
          <p>Registro salvo no navegador para demonstrar a camada dinamica do sistema.</p>
        </article>
      `
    )
    .join("");

  board.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--card-x", `${px * 100}%`);
      card.style.setProperty("--card-y", `${py * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

renderParticipants();
