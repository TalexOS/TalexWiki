const pages = [
  { path: "index.md", title: "ホーム" },
  { path: "guide.md", title: "使い方" }
];

const sidebar = document.querySelector("#sidebar");
const content = document.querySelector("#content");
const scriptUrl = document.currentScript?.src || location.href;
const basePath = new URL(".", scriptUrl).pathname;
let requestId = 0;

function pageUrl(page) {
  const route = page.path === "index.md" ? "" : page.path.replace(/\.md$/i, "");
  return `${basePath}${route}`;
}

function showBrand() {
  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = pageUrl(pages[0]);
  brand.textContent = "TalexWiki";
  const logo = new Image();
  logo.alt = "TalexWiki";
  logo.addEventListener("load", () => brand.replaceChildren(logo), { once: true });
  logo.src = `${basePath}logo.png`;
  sidebar.append(brand);
}

showBrand();

const search = document.createElement("input");
search.type = "search";
search.className = "sidebar-search";
search.placeholder = "記事名を検索";
search.setAttribute("aria-label", "記事名を検索");
sidebar.append(search);

const pageNav = document.createElement("nav");
pageNav.className = "article-nav";
pageNav.setAttribute("aria-label", "記事一覧");
sidebar.append(pageNav);

const toc = document.createElement("nav");
toc.id = "table-of-contents";
toc.className = "toc-nav";
toc.setAttribute("aria-label", "この記事の目次");
toc.hidden = true;
sidebar.append(toc);

function renderNavigation() {
  const query = search.value.trim().toLocaleLowerCase();
  const matches = pages.filter(page =>
    `${page.title} ${page.path}`.toLocaleLowerCase().includes(query)
  );
  pageNav.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "search-empty";
    empty.textContent = "記事が見つかりません";
    pageNav.append(empty);
    return;
  }

  for (const page of matches) {
    const link = document.createElement("a");
    link.href = pageUrl(page);
    link.textContent = page.title;
    if (page.path === currentPage()?.path) link.setAttribute("aria-current", "page");
    pageNav.append(link);
  }
}

search.addEventListener("input", renderNavigation);

function currentPage() {
  if (!location.pathname.startsWith(basePath)) return null;
  let route;
  try {
    route = decodeURIComponent(location.pathname.slice(basePath.length)).replace(/\/+$/, "");
  } catch {
    return null;
  }
  if (!route || route === "index.html") return pages[0];
  return pages.find(page => page.path.replace(/\.md$/i, "") === route) || null;
}

function navigate(page) {
  history.pushState(null, "", pageUrl(page));
  renderPage();
}

function handlePageLink(event) {
  const link = event.target.closest("a");
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const destination = new URL(link.href, location.href);
  if (destination.hash || link.target === "_blank") return;
  const target = pages.find(page => new URL(pageUrl(page), location.href).pathname === destination.pathname);
  if (!target) return;
  event.preventDefault();
  navigate(target);
}

sidebar.addEventListener("click", handlePageLink);

function showMessage(title, message) {
  const heading = document.createElement("h1");
  heading.textContent = title;
  const detail = document.createElement("p");
  detail.textContent = message;
  content.replaceChildren(heading, detail);
  toc.hidden = true;
  renderNavigation();
}

function createFooter(page) {
  const footer = document.createElement("footer");
  footer.className = "article-footer";
  footer.append("この記事は ");

  const license = document.createElement("a");
  license.href = "https://creativecommons.org/licenses/by/4.0/";
  license.textContent = "CC BY 4.0";
  footer.append(license, " で公開されています。 ");

  const edit = document.createElement("a");
  const encodedPath = page.path.split("/").map(encodeURIComponent).join("/");
  edit.href = `https://github.com/TalexOS/TalexWiki/edit/main/docs/${encodedPath}`;
  edit.textContent = "GitHubで編集を提案";
  edit.target = "_blank";
  edit.rel = "noopener noreferrer";
  footer.append(edit);
  return footer;
}

function addTableOfContents(headings) {
  toc.replaceChildren();
  toc.hidden = headings.length === 0;
  if (!headings.length) return;

  const title = document.createElement("h2");
  title.textContent = "この記事の目次";
  toc.append(title);

  for (const heading of headings) {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "toc-link";
    link.dataset.target = heading.id;
    link.style.setProperty("--depth", Number(heading.tagName[1]) - 1);
    link.textContent = heading.textContent;
    toc.append(link);
  }
}

toc.addEventListener("click", event => {
  const link = event.target.closest(".toc-link");
  if (link) document.getElementById(link.dataset.target)?.scrollIntoView({ behavior: "smooth" });
});

function secureIframes(article) {
  for (const frame of article.querySelectorAll("iframe")) {
    let source;
    try {
      source = new URL(frame.getAttribute("src"), location.href);
    } catch {
      frame.remove();
      continue;
    }
    if (source.protocol !== "https:" || source.origin === location.origin) {
      frame.remove();
      continue;
    }
    frame.setAttribute("sandbox", "allow-scripts allow-presentation");
    frame.setAttribute("loading", "lazy");
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
    if (!frame.title) frame.title = "埋め込みコンテンツ";
  }
}

function routeMarkdownLinks(article, page) {
  const markdownUrl = new URL(`${basePath}docs/${page.path}`, location.origin);
  const docsPrefix = `${basePath}docs/`;
  for (const link of article.querySelectorAll("a[href]")) {
    if (link.getAttribute("href").startsWith("#")) continue;
    let destination;
    try {
      destination = new URL(link.getAttribute("href"), markdownUrl);
    } catch {
      continue;
    }
    if (destination.origin !== location.origin || destination.hash || !destination.pathname.startsWith(docsPrefix)) continue;
    let markdownPath;
    try {
      markdownPath = decodeURIComponent(destination.pathname.slice(docsPrefix.length));
    } catch {
      continue;
    }
    const target = pages.find(candidate => candidate.path === markdownPath);
    if (target) link.href = pageUrl(target);
  }
}

async function renderPage() {
  const id = ++requestId;
  const page = currentPage();
  if (!page) {
    document.title = "ページが見つかりません | TalexWiki";
    showMessage("404 - ページが見つかりません", "記事一覧からページを選択してください。");
    return;
  }

  renderNavigation();
  document.title = `${page.title} | TalexWiki`;
  try {
    const markdownPath = page.path.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(`${basePath}docs/${markdownPath}`);
    if (id !== requestId) return;
    if (response.status === 404) {
      showMessage("404 - ページが見つかりません", `${page.path} は存在しません。`);
      return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const markdown = await response.text();
    if (id !== requestId) return;
    const article = document.createElement("article");
    article.className = "markdown-body";
    article.innerHTML = DOMPurify.sanitize(marked.parse(markdown), {
      ADD_TAGS: ["iframe"],
      ADD_ATTR: ["allow", "allowfullscreen", "loading", "referrerpolicy", "sandbox", "title"]
    });
    secureIframes(article);
    routeMarkdownLinks(article, page);
    article.addEventListener("click", handlePageLink);

    const headings = [...article.querySelectorAll("h1, h2, h3")];
    const usedIds = new Map();
    for (const heading of headings) {
      const slug = heading.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
      const count = usedIds.get(slug) || 0;
      usedIds.set(slug, count + 1);
      heading.id = count ? `${slug}-${count + 1}` : slug;
    }

    content.replaceChildren(article, createFooter(page));
    addTableOfContents(headings);
  } catch (error) {
    if (id !== requestId) return;
    console.error("Markdownの読み込みに失敗しました:", error);
    showMessage("読み込みエラー", "記事を読み込めませんでした。時間をおいて再度お試しください。");
  }
}

window.addEventListener("popstate", renderPage);
renderPage();
