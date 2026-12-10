const diagrams = document.querySelectorAll(".mermaid-diagram");

if (diagrams.length) {
  try {
    const { default: mermaid } = await import("https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs");
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
    for (const diagram of diagrams) {
      const source = diagram.textContent;
      try {
        await mermaid.run({ nodes: [diagram], suppressErrors: true });
        if (!diagram.querySelector("svg")) diagram.textContent = source;
      } catch {
        diagram.textContent = source;
      }
    }
  } catch {
    // Keep the diagram source readable if the library cannot be loaded.
  }
}
