(() => {
  const topButton = document.querySelector(".top-button");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  function updateTopButton() {
    topButton.hidden = scrollY < innerHeight * 0.9;
  }

  topButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: motion.matches ? "instant" : "smooth" });
    document.querySelector("#main").focus({ preventScroll: true });
  });
  window.addEventListener("scroll", updateTopButton, { passive: true });
  window.addEventListener("resize", updateTopButton);
  updateTopButton();

  function connectCopy(button, getText) {
    if (!navigator.clipboard?.writeText) return;
    button.hidden = false;
    const label = button.textContent;
    let reset;

    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(getText());
        button.textContent = "Copied";
      } catch {
        button.textContent = "Copy unavailable";
      }
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = label; }, 1500);
    });
  }

  document.querySelectorAll(".codebox").forEach(box => {
    const code = box.querySelector("pre code");
    const button = box.querySelector(".copy");
    if (code && button) connectCopy(button, () => code.textContent);
  });

  const copyLink = document.querySelector("[data-copy-link]");
  if (copyLink) connectCopy(copyLink, () => copyLink.dataset.copyLink);

  document.addEventListener("keydown", event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    const search = document.querySelector("#search");
    if (search) {
      search.focus();
    } else {
      const writing = new URL(document.querySelector(".brand").href);
      writing.hash = "search";
      location.assign(writing);
    }
  });

  const dialog = document.querySelector(".zoom-dialog");
  if (typeof dialog?.showModal !== "function") return;
  const zoomContent = dialog.querySelector(".zoom-content");
  let zoomTrigger;

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    zoomContent.replaceChildren();
    zoomTrigger?.focus({ preventScroll: true });
  });

  document.querySelectorAll(".article-content figure img").forEach(image => {
    if (image.closest("a")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zoom-image";
    button.setAttribute("aria-label", image.alt ? "Enlarge image: " + image.alt : "Enlarge image");
    image.before(button);
    button.append(image);

    button.addEventListener("click", () => {
      const enlarged = new Image();
      enlarged.src = image.currentSrc || image.src;
      enlarged.alt = image.alt;
      zoomTrigger = button;
      zoomContent.replaceChildren(enlarged);
      dialog.showModal();
    });
  });
})();
