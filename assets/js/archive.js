(() => {
  const archive = document.querySelector(".archive");
  const form = archive.querySelector("form");
  const input = form.querySelector("input");
  const listing = archive.querySelector(".archive-results");
  const results = archive.querySelector(".search-results");
  const status = archive.querySelector(".status");
  const pager = archive.querySelector(".search-pager");
  const previous = pager.querySelector("[data-direction=previous]");
  const next = pager.querySelector("[data-direction=next]");
  const rowTemplate = archive.querySelector(".search-row");
  const filterLinks = [...archive.querySelectorAll(".filters a")];
  const tagLinks = new Map(filterLinks.filter(link => link.dataset.tagLink)
    .map(link => [link.dataset.tagLink, link]));
  const pageSize = Number(archive.dataset.pageSize);
  const shortDate = new Intl.DateTimeFormat("en-SG", {
    day: "numeric", month: "short", timeZone: "Asia/Singapore",
  });
  const yearFormat = new Intl.DateTimeFormat("en-SG", {
    year: "numeric", timeZone: "Asia/Singapore",
  });
  let pagefind;
  let pendingSearch;
  let request = 0;
  let matches = [];
  let currentPage = 1;

  form.hidden = false;
  if (location.hash === "#search") input.focus();
  form.addEventListener("submit", event => event.preventDefault());

  const moreTags = archive.querySelector(".all-tags");
  if (moreTags) {
    const extraTags = archive.querySelectorAll("[data-more-tag]");
    moreTags.hidden = false;
    extraTags.forEach(link => { link.hidden = true; });

    moreTags.addEventListener("click", () => {
      const expanded = moreTags.getAttribute("aria-expanded") === "true";
      extraTags.forEach(link => { link.hidden = expanded; });
      moreTags.setAttribute("aria-expanded", String(!expanded));
      moreTags.textContent = expanded ? "All tags +" : "Fewer tags −";
    });
  }

  function updateQuery(query) {
    const locationURL = new URL(location.href);
    if (query) locationURL.searchParams.set("q", query);
    else locationURL.searchParams.delete("q");

    if (locationURL.href !== location.href) history.replaceState(null, "", locationURL);
    filterLinks.forEach(link => {
      const url = new URL(link.href);
      if (query) url.searchParams.set("q", query);
      else url.searchParams.delete("q");
      link.href = url;
    });
  }

  function addResult(container, match, date) {
    const row = rowTemplate.content.cloneNode(true);
    const title = row.querySelector(".post-title");
    title.href = match.url;
    title.textContent = match.meta.title;

    const time = row.querySelector("time");
    time.dateTime = match.meta.date;
    time.textContent = shortDate.format(date);
    if (match.meta.reading_time) {
      row.querySelector(".reading-time").textContent = " · " + match.meta.reading_time;
    }

    const summary = row.querySelector("p");
    summary.textContent = match.meta.description || match.plain_excerpt;
    const tags = row.querySelector(".post-meta");
    for (const tag of match.filters?.tag ?? []) {
      const source = tagLinks.get(tag);
      if (!source) continue;
      const link = document.createElement("a");
      link.className = "tag-link";
      link.href = new URL(source.href).pathname;
      link.textContent = source.textContent;
      tags.append(link);
    }

    container.append(row);
  }

  async function showPage(page, currentRequest) {
    const offset = (page - 1) * pageSize;
    const visible = await Promise.all(matches.slice(offset, offset + pageSize).map(match => match.data()));
    if (currentRequest !== request) return;

    const contents = document.createDocumentFragment();
    let year = "";
    for (const match of visible) {
      const date = new Date(match.meta.date);
      const nextYear = yearFormat.format(date);
      if (nextYear !== year) {
        const heading = document.createElement("h2");
        heading.className = "year";
        heading.textContent = nextYear;
        contents.append(heading);
        year = nextYear;
      }
      addResult(contents, match, date);
    }

    currentPage = page;
    results.replaceChildren(contents);
    listing.hidden = true;
    results.hidden = false;
    status.textContent = matches.length
      ? matches.length + (matches.length === 1 ? " article found" : " articles found")
      : "No matching articles. Try a different search or tag.";

    const pages = Math.ceil(matches.length / pageSize);
    pager.hidden = pages < 2;
    previous.disabled = page === 1;
    next.disabled = page >= pages;
    pager.querySelector("span").textContent = "Page " + page + " of " + pages;
  }

  function searchUnavailable() {
    status.textContent = "Full-text search is unavailable. Browse the articles or select a tag.";
    status.hidden = false;
    listing.hidden = false;
    results.hidden = true;
    pager.hidden = true;
  }

  async function search(query, currentRequest) {
    try {
      pagefind ??= import(archive.dataset.searchIndex);
      const index = await pagefind;
      const options = { sort: { date: "desc" } };
      if (archive.dataset.tag) options.filters = { tag: archive.dataset.tag };
      const response = await index.search(query, options);
      if (currentRequest !== request) return;
      matches = response.results;
      await showPage(1, currentRequest);
    } catch {
      pagefind = undefined;
      if (currentRequest === request) searchUnavailable();
    }
  }

  function scheduleSearch() {
    const query = input.value.trim();
    const currentRequest = ++request;
    clearTimeout(pendingSearch);
    updateQuery(query);
    pager.hidden = true;

    if (!query) {
      listing.hidden = false;
      results.hidden = true;
      status.hidden = true;
      return;
    }

    status.hidden = false;
    status.textContent = "Searching writing…";
    pendingSearch = setTimeout(() => search(query, currentRequest), 180);
  }

  async function turnPage(direction) {
    const currentRequest = ++request;
    try {
      await showPage(currentPage + direction, currentRequest);
      if (currentRequest === request) input.focus();
    } catch {
      if (currentRequest === request) searchUnavailable();
    }
  }

  previous.addEventListener("click", () => turnPage(-1));
  next.addEventListener("click", () => turnPage(1));
  input.value = new URLSearchParams(location.search).get("q") ?? "";
  input.addEventListener("input", scheduleSearch);
  if (input.value) scheduleSearch();
})();
