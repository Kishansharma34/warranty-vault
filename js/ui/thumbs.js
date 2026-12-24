import { getImage } from "../services/imageDB.js";

const content = document.getElementById("content");

async function loadThumb(card) {
  const thumb = card.querySelector(".thumb");
  if (!thumb || card.dataset.thumb) return;
  card.dataset.thumb = "1";

  try {
    const blob = await getImage(card.dataset.id);
    if (!blob || !card.isConnected) return;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.alt = "";
    img.onload = () => {
      thumb.classList.remove("brand");
      thumb.classList.add("has-img");
      thumb.replaceChildren(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  } catch {
    /* photo na mile to brand tile hi rahega */
  }
}

function scan() {
  content
    .querySelectorAll('.card[data-bill="1"]:not([data-thumb])')
    .forEach(loadThumb);
}

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    scan();
  });
}).observe(content, { childList: true, subtree: true });

scan();