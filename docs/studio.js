const projects = {
  "fat7t-5er": {
    key: "fat", name: "Fat7t 5er", type: "Electronics shop",
    desc: "An electronics store with product comparison and WhatsApp ordering.",
    live: "https://fat7t-5er.vercel.app/ar",
    stack: ["HTML", "TypeScript", "Next.js", "React", "Prisma", "Tailwind CSS", "PostgreSQL", "Cloudinary"],
    tour: "Storefront → catalog → iPhone XS → Arabic product page",
    ar: {
      name: "فتحة خير", type: "متجر إلكترونيات",
      desc: "متجر إلكترونيات يتيح مقارنة المنتجات والطلب عبر WhatsApp.",
      tour: "واجهة المتجر ← المنتجات ← \u2066iPhone XS\u2069 ← صفحة المنتج بالعربية"
    },
    shots: [
      ["home", "Storefront", "واجهة المتجر"],
      ["catalog", "Product catalog", "قائمة المنتجات"],
      ["product", "Product detail", "تفاصيل المنتج"],
      ["arabic", "Arabic product page", "صفحة المنتج بالعربية"],
      ["phone", "Mobile catalog", "قائمة المنتجات على الهاتف"]
    ]
  },
  "zeda-barber": {
    key: "zeda", name: "ZEDA Barber", type: "Barbershop bookings",
    desc: "A barbershop site for browsing services and booking appointments.",
    live: "https://zeda-barber.vercel.app/",
    stack: ["HTML", "CSS", "TypeScript", "Next.js", "React", "Tailwind CSS", "Supabase"],
    tour: "Homepage → services → work gallery → booking",
    ar: {
      name: "زيدا للحلاقة", type: "حجوزات الحلاقة",
      desc: "موقع لصالون حلاقة تستعرض فيه الخدمات والأعمال وتحجز موعدك.",
      tour: "الصفحة الرئيسية ← الخدمات ← معرض الأعمال ← الحجز"
    },
    shots: [
      ["home", "Homepage", "الصفحة الرئيسية"],
      ["services", "Services", "الخدمات"],
      ["gallery", "Barbershop gallery", "معرض أعمال الصالون"],
      ["booking", "Booking", "الحجز"],
      ["phone", "English mobile homepage", "الصفحة الرئيسية على الهاتف بالإنجليزية"]
    ]
  },
  "da3wa-invitations": {
    key: "da", name: "Da3wa Invitations", type: "Digital invitations",
    desc: "A digital invitation catalog with animated openings and Arabic and English previews.",
    live: "https://engaz-media-invitations.vercel.app/",
    stack: ["HTML", "JavaScript", "TypeScript", "Next.js", "React", "Tailwind CSS", "GSAP", "Motion", "Lenis"],
    tour: "Homepage → wedding catalog → opening → English invitation",
    ar: {
      name: "دعوة", type: "دعوات رقمية",
      desc: "معرض لدعوات رقمية تُفتح بحركة تفاعلية، مع معاينات بالعربية والإنجليزية.",
      tour: "الصفحة الرئيسية ← دعوات الزفاف ← فتح الدعوة ← الدعوة بالإنجليزية"
    },
    shots: [
      ["home", "Homepage", "الصفحة الرئيسية"],
      ["wedding", "Wedding catalog", "مجموعة دعوات الزفاف"],
      ["template", "Template detail", "تفاصيل التصميم"],
      ["cover", "Invitation opening", "فتح الدعوة"],
      ["english", "English invitation", "الدعوة بالإنجليزية"],
      ["phone", "Mobile invitation", "الدعوة على الهاتف"]
    ]
  }
};

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = matchMedia("(pointer: fine)");
const lightbox = $("lightbox");
const languageButton = $("language");
const languageKey = "ah-studio-language";
const root = document.documentElement;
const tabs = document.querySelectorAll(".tabs a");
const translatedText = [...document.querySelectorAll("[data-ar]")].map(element => [element, element.textContent]);
const translatedLabels = [...document.querySelectorAll("[data-ar-label]")].map(element => [element, element.getAttribute("aria-label")]);
let language = "en";
let project;
let position = 0;
let playing = false;

const phoneViewport = document.querySelector(".phone");
const phoneLayoutWidth = Number(getComputedStyle(phoneViewport).getPropertyValue("--phone-width"));
const phoneResize = new ResizeObserver(([entry]) => {
  const scale = entry.contentRect.width / phoneLayoutWidth;
  if (scale > 0) phoneViewport.style.setProperty("--phone-scale", String(scale));
});
phoneResize.observe(phoneViewport);

function imagePath(shot) { return `media/${project.key}-${shot[0]}.webp`; }
function tourPath() { return `media/${project.key}-desktop.gif`; }
function projectCopy(item) { return language === "ar" ? item.ar : item; }
function shotLabel(shot) { return shot[language === "ar" ? 2 : 1]; }

function storedLanguage() {
  try { return localStorage.getItem(languageKey) === "ar" ? "ar" : "en"; }
  catch { return "en"; }
}

function setLanguage(next) {
  language = next;
  const arabic = next === "ar";
  root.lang = next;
  root.dir = arabic ? "rtl" : "ltr";
  for (const [element, english] of translatedText) {
    element.textContent = arabic ? element.dataset.ar : english;
  }
  for (const [element, english] of translatedLabels) {
    element.setAttribute("aria-label", arabic ? element.dataset.arLabel : english);
  }
  for (const tab of tabs) tab.textContent = projectCopy(projects[tab.hash.slice(1)]).name;
  const buttonTitle = arabic ? "English" : "العربية";
  languageButton.lang = arabic ? "en" : "ar";
  languageButton.querySelector("span").textContent = buttonTitle;
  languageButton.setAttribute("aria-label", buttonTitle);
  languageButton.hidden = false;
  if (project) renderProjectText();
}

function renderPlaybackText() {
  $("play").textContent = language === "ar"
    ? (playing ? "عرض لقطة ثابتة" : "تشغيل GIF")
    : (playing ? "Show still" : "Play GIF");
}

function renderProjectText() {
  const copy = projectCopy(project);
  const owner = document.querySelector(".brand").textContent;
  document.title = `${copy.name} — ${owner}`;
  $("project-type").textContent = copy.type;
  $("project-title").textContent = copy.name;
  $("project-desc").textContent = copy.desc;
  $("project-tour").textContent = copy.tour;
  $("desktop").alt = language === "ar" ? `جولة نسخة الكمبيوتر لموقع ${copy.name}` : `Desktop walkthrough of ${copy.name}`;
  const mobileLabel = language === "ar" ? `عرض مباشر لموقع ${copy.name} على الهاتف` : `Live mobile preview of ${copy.name}`;
  $("phone").title = mobileLabel;
  $("phone-poster").alt = language === "ar" ? `نسخة الهاتف من موقع ${copy.name}` : `Mobile layout of ${copy.name}`;

  [...$("gallery-grid").children].forEach((card, index) => {
    const label = shotLabel(project.shots[index]);
    card.querySelector(".card-title").textContent = label;
    card.querySelector("img").alt = `${copy.name} — ${label}`;
  });
  if (lightbox.open) renderImageText();
  renderPlaybackText();
}

function setPlaying(next) {
  playing = next;
  $("desktop").src = playing ? tourPath() : imagePath(project.shots[0]);
  renderPlaybackText();
  $("play").setAttribute("aria-pressed", String(playing));
}

function animate(elements, keyframes, options) {
  if (!reduced.matches && window.Motion?.animate) {
    window.Motion.animate(elements, keyframes, options);
  }
}

function renderImageText() {
  const label = shotLabel(project.shots[position]);
  $("full-image").alt = `${projectCopy(project).name} — ${label}`;
  $("image-caption").textContent = label;
  $("image-index").textContent = `${position + 1} / ${project.shots.length}`;
}

function moveImage(index) {
  position = (index + project.shots.length) % project.shots.length;
  $("full-image").src = imagePath(project.shots[position]);
  renderImageText();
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
  img.loading = "lazy";
  const title = document.createElement("b");
  const label = document.createElement("span");
  label.className = "card-title";
  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.textContent = "↗";
  arrow.setAttribute("aria-hidden", "true");
  title.append(label, arrow);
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
  root.dataset.project = slug;
  if (lightbox.open) lightbox.close();
  for (const link of tabs) {
    if (link.hash === "#" + slug) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("project-live").href = project.live;
  $("phone-link").href = project.live;
  $("phone").hidden = Boolean(project.externalPhone);
  $("phone-fallback").hidden = !project.externalPhone;
  if (project.externalPhone) {
    $("phone").removeAttribute("src");
    $("phone-poster").src = imagePath(project.shots.find(item => item[0] === "phone"));
    $("phone-window").href = project.live;
  } else {
    $("phone").src = project.live;
  }
  $("gif-link").href = tourPath();
  setPlaying(!reduced.matches);
  $("project-stack").replaceChildren(...project.stack.map(tech => {
    const item = document.createElement("li");
    item.lang = "en";
    item.dir = "ltr";
    item.textContent = tech;
    return item;
  }));
  $("gallery-grid").replaceChildren(...project.shots.map(createCard));
  renderProjectText();
  animate(document.querySelector(".project-copy"), { opacity: [.7, 1], y: [9, 0] }, { duration: .36 });
  animate(document.querySelector(".project-art"), { opacity: [.55, 1] }, { duration: .48 });
}

languageButton.addEventListener("click", () => {
  setLanguage(language === "en" ? "ar" : "en");
  try { localStorage.setItem(languageKey, language); }
  catch { /* The switch still works when browser storage is unavailable. */ }
});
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
    const next = language === "ar" ? "ArrowLeft" : "ArrowRight";
    moveImage(position + (event.key === next ? 1 : -1));
  }
});
addEventListener("hashchange", render);
setLanguage(storedLanguage());
render();

const shot = new URLSearchParams(location.search).get("shot");
const matchingShot = project.shots.findIndex(item => item[0] === shot);
if (matchingShot >= 0 && lightbox.showModal) showImage(matchingShot);
