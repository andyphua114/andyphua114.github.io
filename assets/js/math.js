if (window.katex) {
  document.querySelectorAll("[data-math]").forEach(element => {
    window.katex.render(element.textContent, element, {
      displayMode: element.dataset.math === "display",
      throwOnError: false,
      trust: false,
    });
  });
}
