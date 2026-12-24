const routes = [];

// addRoute("/product/:id", handler)  ->  :id ki value handler ko milti hai
export function addRoute(pattern, handler) {
  const keys = [];
  const source = pattern.replace(/:([^/]+)/g, (_, key) => {
    keys.push(key);
    return "([^/]+)";
  });
  routes.push({ regex: new RegExp(`^${source}$`), keys, handler });
}

function highlightNav(path) {
  // Product detail par "Products" link active dikhao
  const navPath = path.startsWith("/product/") ? "/products" : path;
  document.querySelectorAll(".nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === `#${navPath}`);
  });
}

export function startRouter(notFound) {
  function render() {
    const path = location.hash.slice(1) || "/";
    highlightNav(path);

    for (const route of routes) {
      const match = path.match(route.regex);
      if (match) {
        const params = {};
        route.keys.forEach((key, i) => {
          params[key] = decodeURIComponent(match[i + 1]);
        });
        route.handler(params);
        return;
      }
    }
    notFound(path);
  }

  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
  });

  render();
  return render; // data badalne ke baad current page dobara draw karne ke liye
}