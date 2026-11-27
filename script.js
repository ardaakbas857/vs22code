const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const mobileMenu = document.getElementById("mobileMenu");
const sidebar = document.getElementById("sidebar");
const progressBar = document.getElementById("progressBar");
const backTop = document.getElementById("backTop");
const toast = document.getElementById("toast");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");

function setTheme(dark){
  body.classList.toggle("dark", dark);
  themeToggle.textContent = dark ? "☀" : "☾";
  localStorage.setItem("vs-theme", dark ? "dark" : "light");
}
setTheme(localStorage.getItem("vs-theme") === "dark");

themeToggle.addEventListener("click", () => {
  setTheme(!body.classList.contains("dark"));
});

mobileMenu.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

document.querySelectorAll(".toc-link").forEach(link => {
  link.addEventListener("click", () => sidebar.classList.remove("open"));
});

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${height ? (scrollTop / height) * 100 : 0}%`;
  backTop.style.display = scrollTop > 500 ? "grid" : "none";
});

backTop.addEventListener("click", () => window.scrollTo({top:0, behavior:"smooth"}));

const sections = [...document.querySelectorAll(".article-section, .hero")];
const tocLinks = [...document.querySelectorAll(".toc-link")];

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    tocLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  });
}, {rootMargin:"-25% 0px -65% 0px", threshold:0});

sections.forEach(section => observer.observe(section));

document.querySelectorAll(".faq button").forEach(button => {
  button.addEventListener("click", () => {
    const answer = button.nextElementSibling;
    const opened = answer.classList.contains("open");
    document.querySelectorAll(".faq div").forEach(x => x.classList.remove("open"));
    document.querySelectorAll(".faq button span").forEach(x => x.textContent = "+");
    if (!opened) {
      answer.classList.add("open");
      button.querySelector("span").textContent = "−";
    }
  });
});

function showToast(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 1500);
}

document.querySelectorAll(".copy-code").forEach(button => {
  button.addEventListener("click", async () => {
    const code = button.closest(".code-panel").querySelector("code").innerText;
    try {
      await navigator.clipboard.writeText(code);
      showToast("Kod panoya kopyalandı!");
    } catch {
      showToast("Kopyalama desteklenmiyor.");
    }
  });
});

const searchable = [...document.querySelectorAll(".article-section")].map(section => ({
  id: section.id,
  title: section.querySelector("h2")?.innerText || section.id,
  text: section.innerText
}));

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = "";
  if (!q) return;
  const matches = searchable.filter(item => item.text.toLowerCase().includes(q)).slice(0, 7);
  if (!matches.length) {
    searchResults.innerHTML = "<div>Sonuç bulunamadı.</div>";
    return;
  }
  matches.forEach(item => {
    const result = document.createElement("div");
    result.innerHTML = `<a href="#${item.id}">${item.title}</a>`;
    result.addEventListener("click", () => {
      searchInput.value = "";
      searchResults.innerHTML = "";
    });
    searchResults.appendChild(result);
  });
});

document.querySelectorAll("a[href^='#']").forEach(anchor => {
  anchor.addEventListener("click", event => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({behavior:"smooth", block:"start"});
  });
});

document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
  }
});

const cards = document.querySelectorAll(".feature-card, .debug-grid div, .language-grid div");
cards.forEach(card => {
  card.addEventListener("mouseenter", () => card.style.transform = "translateY(-4px)");
  card.addEventListener("mouseleave", () => card.style.transform = "");
});

window.addEventListener("load", () => {
  document.body.classList.add("loaded");
});
