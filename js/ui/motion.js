const content = document.getElementById("content");
let timer = null;

function replay() {
  if (!content) return;
  content.classList.remove("page-enter");
  void content.offsetWidth; // animation dobara chalane ke liye reflow
  content.classList.add("page-enter");
  clearTimeout(timer);
  // Class hata dete hain, taaki search/filter ke re-draw par cards dobara animate na hon
  timer = setTimeout(() => content.classList.remove("page-enter"), 900);
}

window.addEventListener("hashchange", replay);
replay();