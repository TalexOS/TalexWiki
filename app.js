let pages = [];

const siteHeader = document.querySelector("#site-header");
const content = document.querySelector("#content");
const progressBar = document.querySelector(".reading-progress span");
const themeColor = document.querySelector('meta[name="theme-color"]');
const scriptUrl = document.currentScript?.src || location.href;
const basePath = new URL(".", scriptUrl).pathname;
let requestId = 0;

function pageUrl(page) {
  const route = page.path === "index.md" ? "" : page.path.replace(/\.md$/i, "");
  return `${basePath}${route}`;
}

const brand = document.createElement("a");
brand.className = "brand";
brand.href = basePath;
brand.textContent = "TalexWiki";
siteHeader.append(brand);

const searchForm = document.createElement("form");
searchForm.className = "site-search-form";
searchForm.setAttribute("role", "search");

const search = document.createElement("input");
search.type = "search";
search.className = "site-search";
search.placeholder = "Wiki内を検索";
search.setAttribute("aria-label", "Wiki内を検索");
searchForm.append(search);

const searchButton = document.createElement("button");
searchButton.className = "search-submit";
searchButton.type = "submit";
searchButton.setAttribute("aria-label", "検索");
const searchIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
searchIcon.setAttribute("viewBox", "0 0 24 24");
searchIcon.setAttribute("aria-hidden", "true");
const searchCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
searchCircle.setAttribute("cx", "10.8");
searchCircle.setAttribute("cy", "10.8");
searchCircle.setAttribute("r", "6.8");
const searchHandle = document.createElementNS("http://www.w3.org/2000/svg", "path");
searchHandle.setAttribute("d", "m16 16 4.5 4.5");
searchIcon.append(searchCircle, searchHandle);
searchButton.append(searchIcon);
searchForm.append(searchButton);

const searchSuggestions = document.createElement("div");
searchSuggestions.className = "search-suggestions";
searchSuggestions.setAttribute("aria-live", "polite");
searchSuggestions.hidden = true;
searchForm.append(searchSuggestions);
siteHeader.append(searchForm);

const toc = document.createElement("nav");
toc.id = "table-of-contents";
toc.className = "toc-nav";
toc.setAttribute("aria-label", "記事の目次");
toc.hidden = true;

const themeToggle = document.createElement("button");
themeToggle.className = "theme-toggle";
themeToggle.type = "button";
const themeIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
themeIcon.setAttribute("viewBox", "0 0 24 24");
themeIcon.setAttribute("aria-hidden", "true");
const sunIcon = document.createElementNS("http://www.w3.org/2000/svg", "g");
sunIcon.classList.add("theme-icon-sun");
const sunCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
sunCircle.setAttribute("cx", "12");
sunCircle.setAttribute("cy", "12");
sunCircle.setAttribute("r", "4");
const sunRays = document.createElementNS("http://www.w3.org/2000/svg", "path");
sunRays.setAttribute("d", "M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42");
sunIcon.append(sunCircle, sunRays);
const moonIcon = document.createElementNS("http://www.w3.org/2000/svg", "path");
moonIcon.classList.add("theme-icon-moon");
moonIcon.setAttribute("d", "M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z");
themeIcon.append(sunIcon, moonIcon);
themeToggle.append(themeIcon);

const github = document.createElement("a");
github.href = "https://github.com/TalexOS/";
github.className = "github-link";
github.setAttribute("aria-label", "GitHub - TalexOS");
github.title = "GitHub - TalexOS";
github.target = "_blank";
github.rel = "noopener noreferrer";
const githubIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
githubIcon.classList.add("github-mark");
githubIcon.setAttribute("viewBox", "0 0 16 16");
githubIcon.setAttribute("aria-hidden", "true");
const githubPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
// GitHub Octicons mark-github-16; MIT license in LICENSE.
githubPath.setAttribute("d", "M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656");
githubIcon.append(githubPath);
github.append(githubIcon);

const headerActions = document.createElement("div");
headerActions.className = "header-actions";
headerActions.append(themeToggle, github);
siteHeader.append(headerActions);

let currentTheme;
function setTheme(theme, save = false) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  themeColor?.setAttribute("content", theme === "dark" ? "#111820" : "#ffffff");
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `${nextTheme === "dark" ? "ダーク" : "ライト"}テーマに切り替え`);
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  sunIcon.hidden = theme !== "dark";
  moonIcon.hidden = theme !== "light";
  if (save) localStorage.setItem("talexwiki-theme", theme);
}

const savedTheme = localStorage.getItem("talexwiki-theme");
const initialTheme = savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
setTheme(initialTheme);
themeToggle.addEventListener("click", () => {
  setTheme(currentTheme === "dark" ? "light" : "dark", true);
});

const searchResults = document.createElement("section");
searchResults.className = "search-results";
searchResults.hidden = true;

let searchRequestId = 0;
const searchTextCache = new Map();

async function loadPages() {
  const response = await fetch(`${basePath}pages.json`);
  if (!response.ok) throw new Error(`pages.json: HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data) || !data.length || data.some(page =>
    !page || typeof page.path !== "string" || typeof page.title !== "string"
  )) {
    throw new Error("pages.json の形式が正しくありません");
  }
  pages = data;
  brand.href = pageUrl(pages[0]);
}

function loadSearchText(page) {
  if (searchTextCache.has(page.path)) return searchTextCache.get(page.path);
  const markdownPath = page.path.split("/").map(encodeURIComponent).join("/");
  const textPromise = fetch(`${basePath}docs/${markdownPath}`)
    .then(response => {
      if (!response.ok) throw new Error(`${page.path}: HTTP ${response.status}`);
      return response.text();
    })
    .then(markdown => markdown
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/```[\w-]*\n?/g, " ")
      .replace(/[#>*_~`]/g, " ")
      .replace(/\s+/g, " ")
      .trim())
    .catch(error => {
      searchTextCache.delete(page.path);
      throw error;
    });
  searchTextCache.set(page.path, textPromise);
  return textPromise;
}

function makeExcerpt(text, matchIndex, queryLength) {
  const start = Math.max(0, matchIndex - 38);
  const end = Math.min(text.length, matchIndex + queryLength + 82);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

function showSearchState(title, detail) {
  searchSuggestions.hidden = true;
  searchResults.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = title;
  searchResults.append(heading);
  if (detail) {
    const message = document.createElement("p");
    message.className = "search-results-message";
    message.textContent = detail;
    searchResults.append(message);
  }
  content.replaceChildren(searchResults);
  searchResults.hidden = false;
}

async function findMatches(query) {
  const indexedPages = await Promise.all(pages.map(async page => ({
    page,
    text: await loadSearchText(page)
  })));
  return indexedPages
    .map(({ page, text }) => ({
      page,
      text,
      titleIndex: page.title.toLocaleLowerCase().indexOf(query),
      textIndex: text.toLocaleLowerCase().indexOf(query)
    }))
    .filter(result => result.titleIndex >= 0 || result.textIndex >= 0)
    .sort((a, b) => Number(b.titleIndex >= 0) - Number(a.titleIndex >= 0));
}

function showSuggestions(matches, query) {
  searchSuggestions.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "search-suggestions-empty";
    empty.textContent = "一致する記事はありません";
    searchSuggestions.append(empty);
    return;
  }

  const list = document.createElement("ul");
  for (const result of matches.slice(0, 7)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = pageUrl(result.page);
    link.className = "search-suggestion";

    const title = document.createElement("span");
    title.className = "search-suggestion-title";
    title.textContent = result.page.title;
    link.append(title);

    const excerpt = document.createElement("span");
    excerpt.className = "search-suggestion-excerpt";
    const matchIndex = result.textIndex >= 0 ? result.textIndex : 0;
    excerpt.textContent = makeExcerpt(result.text, matchIndex, query.length);
    link.append(excerpt);
    item.append(link);
    list.append(item);
  }
  searchSuggestions.append(list);
}

async function updateSearchSuggestions(query, id) {
  try {
    const matches = await findMatches(query.toLocaleLowerCase());
    if (id !== searchRequestId) return;
    showSuggestions(matches, query);
  } catch (error) {
    if (id !== searchRequestId) return;
    console.error("Wiki内検索に失敗しました:", error);
    searchSuggestions.replaceChildren();
    const message = document.createElement("p");
    message.className = "search-suggestions-empty";
    message.textContent = "記事を検索できませんでした。";
    searchSuggestions.append(message);
  }
}

async function searchWiki(query) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const id = ++searchRequestId;
  window.clearTimeout(suggestionTimer);
  if (!normalizedQuery) {
    showSearchState("検索", "キーワードを入力してください。");
    return;
  }

  showSearchState("検索結果", "検索中…");
  try {
    const matches = await findMatches(normalizedQuery);
    if (id !== searchRequestId) return;

    showSearchState("検索結果", `${matches.length} 件見つかりました`);
    if (!matches.length) return;

    const list = document.createElement("ul");
    list.className = "search-results-list";
    for (const result of matches) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = pageUrl(result.page);
      link.textContent = result.page.title;
      item.append(link);

      const excerpt = document.createElement("p");
      const matchIndex = result.textIndex >= 0 ? result.textIndex : 0;
      excerpt.textContent = makeExcerpt(result.text, matchIndex, normalizedQuery.length);
      item.append(excerpt);
      list.append(item);
    }
    searchResults.append(list);
  } catch (error) {
    if (id !== searchRequestId) return;
    console.error("Wiki内検索に失敗しました:", error);
    showSearchState("検索エラー", "記事を検索できませんでした。時間をおいて再度お試しください。");
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  searchWiki(search.value);
});
let suggestionTimer;
search.addEventListener("input", () => {
  const query = search.value.trim();
  const id = ++searchRequestId;
  window.clearTimeout(suggestionTimer);
  if (!query) {
    searchSuggestions.replaceChildren();
    searchSuggestions.hidden = true;
    return;
  }
  searchSuggestions.hidden = false;
  const status = document.createElement("p");
  status.className = "search-suggestions-empty";
  status.textContent = "検索中…";
  searchSuggestions.replaceChildren(status);
  suggestionTimer = window.setTimeout(() => updateSearchSuggestions(query, id), 120);
});
searchSuggestions.addEventListener("click", handlePageLink);
searchResults.addEventListener("click", handlePageLink);

function updateReadingProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollable * 100)) : 100;
  progressBar.style.width = `${progress}%`;
}

window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);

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

brand.addEventListener("click", handlePageLink);

function showMessage(title, message) {
  const heading = document.createElement("h1");
  heading.textContent = title;
  const detail = document.createElement("p");
  detail.textContent = message;
  content.replaceChildren(heading, detail);
  searchResults.hidden = true;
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

function addTableOfContents(article, headings) {
  toc.replaceChildren();
  toc.hidden = headings.length === 0;
  if (!headings.length) return;

  const title = document.createElement("h2");
  title.textContent = "目次";
  toc.append(title);

  const list = document.createElement("ol");
  list.className = "toc-list";
  for (const heading of headings) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.className = "toc-link";
    link.textContent = heading.textContent;
    item.style.setProperty("--depth", Number(heading.tagName[1]) - 2);
    item.append(link);
    list.append(item);
  }
  toc.append(list);

  const firstSection = article.querySelector("h2, h3");
  const lead = [...article.children].find(element => element.tagName === "P");
  if (firstSection) firstSection.before(toc);
  else if (lead) lead.after(toc);
  else article.append(toc);
}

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
  searchRequestId++;
  searchResults.hidden = true;
  searchSuggestions.hidden = true;
  searchSuggestions.replaceChildren();
  search.value = "";
  const page = currentPage();
  if (!page) {
    document.title = "ページが見つかりません | TalexWiki";
    showMessage("404 - ページが見つかりません", "記事一覧からページを選択してください。");
    return;
  }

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

    const headings = [...article.querySelectorAll("h2, h3")];
    const usedIds = new Map();
    for (const heading of headings) {
      const slug = heading.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
      const count = usedIds.get(slug) || 0;
      usedIds.set(slug, count + 1);
      heading.id = count ? `${slug}-${count + 1}` : slug;
    }

    content.replaceChildren(article, createFooter(page));
    addTableOfContents(article, headings);
    requestAnimationFrame(updateReadingProgress);
  } catch (error) {
    if (id !== requestId) return;
    console.error("Markdownの読み込みに失敗しました:", error);
    showMessage("読み込みエラー", "記事を読み込めませんでした。時間をおいて再度お試しください。");
  }
}

window.addEventListener("popstate", renderPage);
loadPages()
  .then(renderPage)
  .catch(error => {
    console.error("記事一覧の読み込みに失敗しました:", error);
    showMessage("読み込みエラー", "記事一覧を読み込めませんでした。");
  });
