(() => {
  const root = document.documentElement;
  const preference = matchMedia("(prefers-color-scheme: dark)");
  let choice;

  try {
    choice = localStorage.getItem("theme-editorial-v2");
  } catch {
    // The system theme still works when storage is disabled.
  }

  const update = () => {
    const dark = choice ? choice === "dark" : preference.matches;
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector(".theme")?.setAttribute(
      "aria-label", dark ? "Switch to light mode" : "Switch to dark mode",
    );
  };

  update();
  preference.addEventListener("change", update);

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme");
    if (!button) return;
    update();
    button.hidden = false;

    button.addEventListener("click", () => {
      choice = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme-editorial-v2", choice);
      } catch {
        // Keep the chosen theme for the current page.
      }
      update();
    });
  });
})();
