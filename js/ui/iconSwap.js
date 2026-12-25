// Replaces emoji text anywhere in the DOM with inline SVG icons.
// Runs on first paint and again whenever a page re-renders (MutationObserver).
import { icon, EMOJI_MAP } from "./icons.js";

const SKIP = "script, style, textarea, input, select, [contenteditable]";

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const KEYS = Object.keys(EMOJI_MAP).sort((a, b) => b.length - a.length);
const EMOJI_RE = new RegExp("(" + KEYS.map(escapeRegExp).join("|") + ")", "g");

function upgradeText(node) {
  const text = node.textContent;
  EMOJI_RE.lastIndex = 0;
  if (!EMOJI_RE.test(text)) return;
  EMOJI_RE.lastIndex = 0;

  const frag = document.createDocumentFragment();
  let last = 0, m;
  while ((m = EMOJI_RE.exec(text))) {
    if (m.index > last) frag.append(document.createTextNode(text.slice(last, m.index)));
    const span = document.createElement("span");
    span.className = "icon-svg";
    span.innerHTML = icon(EMOJI_MAP[m[0]]);
    frag.append(span);
    last = m.index + m[0].length;
    if (m[0].length === 0) EMOJI_RE.lastIndex++;
  }
  if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
  node.parentNode.replaceChild(frag, node);
}

function processRoot(root) {
  if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
  if (root.nodeType === 1 && root.closest && root.closest(SKIP)) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.textContent || !node.textContent.trim()) return NodeFilter.FILTER_SKIP;
      if (node.parentElement && node.parentElement.closest(SKIP + ", .icon-svg")) return NodeFilter.FILTER_SKIP;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes = [];
  let n;
  while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(upgradeText);
}

function start() {
  if (!document.body) return;
  processRoot(document.body);
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") {
        if (m.target && m.target.parentElement) upgradeText(m.target);
      } else {
        for (const child of m.addedNodes) processRoot(child);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

if (document.body) start();
else document.addEventListener("DOMContentLoaded", start, { once: true });