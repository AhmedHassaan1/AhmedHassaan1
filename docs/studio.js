const projects = {
  "fat7t-5er": {
    key: "fat", name: "Fat7t 5er", type: "Electronics shop",
    desc: "An electronics store with product comparison and WhatsApp ordering.",
    live: "https://fat7t-5er.vercel.app/ar",
    stack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "PostgreSQL", "Prisma"],
    tour: "Storefront → catalog → iPhone XS → Arabic product page",
    shots: [["home","Storefront"],["catalog","Product catalog"],["product","Product detail"],["arabic","Arabic product page"],["phone","Mobile catalog"]]
  },
  "zeda-barber": {
    key: "zeda", name: "ZEDA Barber", type: "Barbershop bookings",
    desc: "A barbershop site for browsing services and booking appointments.",
    live: "https://zeda-barber.vercel.app/",
    stack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Supabase"],
    tour: "Homepage → services → work gallery → booking",
    shots: [["home","Homepage"],["services","Services"],["gallery","Barbershop gallery"],["booking","Booking"],["phone","English mobile homepage"]]
  },
  "da3wa-invitations": {
    key: "da", name: "Da3wa Invitations", type: "Digital invitations",
    desc: "A digital invitation catalog with animated openings and Arabic and English previews.",
    live: "https://engaz-media-invitations.vercel.app/",
    stack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "GSAP", "Motion"],
    tour: "Homepage → wedding catalog → opening → English invitation",
    shots: [["home","Homepage"],["wedding","Wedding catalog"],["template","Template detail"],["cover","Invitation opening"],["english","English invitation"],["phone","Mobile invitation"]]
  }
};

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = matchMedia("(pointer: fine)");
const lightbox = $("lightbox");
let project;
let position = 0;
let playing = false;

const phoneViewport = document.querySelector(".phone");
const phoneLayoutWidth = 390;
const phoneResize = new ResizeObserver(([entry]) => {
  const scale = entry.contentRect.width / phoneLayoutWidth;
  if (scale > 0) phoneViewport.style.setProperty("--phone-scale", String(scale));
});
phoneResize.observe(phoneViewport);

function imagePath(shot) { return `media/${project.key}-${shot[0]}.webp`; }
function tourPath() { return `media/${project.key}-desktop.gif`; }

function setPlaying(next) {
  playing = next;
  $("desktop").src = playing ? tourPath() : imagePath(project.shots[0]);
  $("play").textContent = playing ? "Show still" : "Play GIF";
  $("play").setAttribute("aria-pressed", String(playing));
}

function animate(elements, keyframes, options) {
  if (!reduced.matches && window.Motion?.animate) {
    window.Motion.animate(elements, keyframes, options);
  }
}

function moveImage(index) {
  position = (index + project.shots.length) % project.shots.length;
  const shot = project.shots[position];
  $("full-image").src = imagePath(shot);
  $("full-image").alt = `${project.name} — ${shot[1]}`;
  $("image-caption").textContent = shot[1];
  $("image-index").textContent = `${position + 1} / ${project.shots.length}`;
  animate($("full-image"), { opacity: [.7, 1] }, { duration: .22 });
}

function showImage(index) {
  moveImage(index);
  if (!lightbox.open) lightbox.showModal();
}

function createCard(shot, index) {
  const card = document.createElement("a");
  card.className = "card";
  card.href = imagePath(shot);
  const img = document.createElement("img");
  img.className = shot[0] === "phone" ? "thumb portrait" : "thumb";
  img.src = card.href;
  img.alt = `${project.name} — ${shot[1]}`;
  img.loading = "lazy";
  const title = document.createElement("b");
  const arrow = document.createElement("span");
  arrow.textContent = "↗";
  arrow.setAttribute("aria-hidden", "true");
  title.append(shot[1], arrow);
  card.append(img, title);
  card.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || !lightbox.showModal) return;
    event.preventDefault();
    showImage(index);
  });
  if (pointer.matches && !reduced.matches) {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--ry", ((event.clientX - rect.left) / rect.width - .5) * 6 + "deg");
      card.style.setProperty("--rx", (.5 - (event.clientY - rect.top) / rect.height) * 6 + "deg");
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--ry");
      card.style.removeProperty("--rx");
    });
  }
  return card;
}

function render() {
  const requested = location.hash.slice(1);
  if (requested === "contact" && project) return;
  const slug = Object.hasOwn(projects, requested) ? requested : "fat7t-5er";
  project = projects[slug];
  document.documentElement.dataset.project = slug;
  if (lightbox.open) lightbox.close();
  document.title = `${project.name} — Ahmed Hassaan`;
  for (const link of document.querySelectorAll(".tabs a")) {
    if (link.hash === "#" + slug) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("project-type").textContent = project.type;
  $("project-title").textContent = project.name;
  $("project-desc").textContent = project.desc;
  $("project-tour").textContent = project.tour;
  $("project-live").href = project.live;
  $("phone-link").href = project.live;
  $("phone").hidden = Boolean(project.externalPhone);
  $("phone-fallback").hidden = !project.externalPhone;
  $("phone").title = `Live mobile preview of ${project.name}`;
  if (project.externalPhone) {
    $("phone").removeAttribute("src");
    $("phone-poster").src = imagePath(project.shots.find(item => item[0] === "phone"));
    $("phone-window").href = project.live;
  } else {
    $("phone").src = project.live;
  }
  $("desktop").alt = `Desktop walkthrough of ${project.name}`;
  $("gif-link").href = tourPath();
  setPlaying(!reduced.matches);
  $("project-stack").replaceChildren(...project.stack.map(tech => {
    const item = document.createElement("li");
    item.textContent = tech;
    return item;
  }));
  $("gallery-grid").replaceChildren(...project.shots.map(createCard));
  animate(document.querySelector(".project-copy"), { opacity: [.7, 1], y: [9, 0] }, { duration: .36 });
  animate(document.querySelector(".project-art"), { opacity: [.55, 1] }, { duration: .48 });
}

$("play").addEventListener("click", () => setPlaying(!playing));
$("phone-window").addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || !matchMedia("(pointer: fine)").matches) return;
  event.preventDefault();
  window.open(project.live, "_blank", "popup,width=420,height=875,noopener,noreferrer");
});
$("close-view").addEventListener("click", () => lightbox.close());
$("previous-view").addEventListener("click", () => moveImage(position - 1));
$("next-view").addEventListener("click", () => moveImage(position + 1));
lightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveImage(position + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
addEventListener("hashchange", render);
render();

const shot = new URLSearchParams(location.search).get("shot");
const matchingShot = project.shots.findIndex(item => item[0] === shot);
if (matchingShot >= 0 && lightbox.showModal) showImage(matchingShot);
