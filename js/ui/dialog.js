function open({ title, message = "", icon = "&#10067;", danger = false, confirmText = "OK", cancelText = "Cancel", input = null }) {
  return new Promise((resolve) => {
    if (document.querySelector(".dialog-backdrop")) return resolve(input ? null : false);

    const previous = document.activeElement;
    const backdrop = document.createElement("div");
    backdrop.className = "dialog-backdrop";
    backdrop.innerHTML = `
      <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitle" aria-describedby="dlgMsg">
        <div class="dialog-icon ${danger ? "is-danger" : ""}" aria-hidden="true">${icon}</div>
        <h2 class="dialog-title" id="dlgTitle"></h2>
        <p class="dialog-msg" id="dlgMsg"></p>
        ${input ? `<input class="dialog-input" type="text" maxlength="40" autocomplete="off" />` : ""}
        <div class="dialog-actions">
          <button type="button" class="btn-secondary" data-cancel></button>
          <button type="button" class="${danger ? "btn-danger" : "btn"}" data-ok></button>
        </div>
      </div>`;

    // User ka text sirf textContent se jata hai (XSS safe)
    backdrop.querySelector("#dlgTitle").textContent = title;
    backdrop.querySelector("#dlgMsg").textContent = message;
    const okBtn = backdrop.querySelector("[data-ok]");
    const cancelBtn = backdrop.querySelector("[data-cancel]");
    okBtn.textContent = confirmText;
    cancelBtn.textContent = cancelText;
    const field = backdrop.querySelector(".dialog-input");
    if (field) field.value = input.value || "";

    function finish(ok) {
      document.removeEventListener("keydown", onKey, true);
      const value = field ? field.value.trim() : "";
      backdrop.remove();
      if (previous && previous.focus) previous.focus();
      if (!ok) return resolve(input ? null : false);
      resolve(input ? value || null : true);
    }

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        finish(false);
      } else if (e.key === "Enter" && e.target === field) {
        e.preventDefault();
        finish(true);
      } else if (e.key === "Tab") {
        const items = [...backdrop.querySelectorAll("button, input")];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    okBtn.addEventListener("click", () => finish(true));
    cancelBtn.addEventListener("click", () => finish(false));
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) finish(false); });
    document.addEventListener("keydown", onKey, true);

    document.body.appendChild(backdrop);
    if (field) { field.focus(); field.select(); }
    else (danger ? cancelBtn : okBtn).focus(); // delete jaisi cheez par default "Cancel" focus mein
  });
}

// true / false
export function confirmDialog(options) {
  return open({ ...options, input: null }).then((v) => v === true);
}

// string ya null (cancel)
export function askText({ value = "", ...options }) {
  return open({ ...options, input: { value } });
}