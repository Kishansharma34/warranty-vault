import { ProductForm } from "../components/ProductForm.js";
import { validateProduct } from "../utils/validate.js";
import { compressImage, formatSize } from "../utils/compressImage.js";
import { getImage } from "../services/imageDB.js";

// existing diya to edit mode, nahi diya to add mode
// onSave(product, imageAction)  imageAction: null | {type:"set", blob} | {type:"remove"}
export function openProductModal(onSave, existing = null) {
  if (document.getElementById("modal")) return;

  document.body.insertAdjacentHTML("beforeend", ProductForm(existing));

  const modal = document.getElementById("modal");
  const form = document.getElementById("productForm");
  form.querySelector('[name="name"]').focus();

  // ---- Bill photo ----
  const fileInput = form.querySelector("#billFile");
  const preview = form.querySelector("#billPreview");
  const previewImg = form.querySelector("#billPreviewImg");
  const removeBtn = form.querySelector("#billRemove");
  const info = form.querySelector("#billInfo");
  const billError = form.querySelector("#billError");

  let imageAction = null;
  let previewUrl = null;
  let compressing = false;

  function showPreview(blob) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(blob);
    previewImg.src = previewUrl;
    preview.hidden = false;
  }

  function hidePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    previewImg.removeAttribute("src");
    preview.hidden = true;
  }

  // Edit mode: purani photo ka preview dikhao
  if (existing?.hasBill) {
    getImage(existing.id)
      .then((blob) => {
        if (blob && modal.isConnected && !imageAction) {
          showPreview(blob);
          info.textContent = "Purani photo saved hai. Nayi chunoge to replace ho jayegi.";
        }
      })
      .catch(() => {});
  }

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;

    billError.textContent = "";
    info.textContent = "Compress ho rahi hai...";
    compressing = true;

    try {
      const blob = await compressImage(file);
      imageAction = { type: "set", blob };
      showPreview(blob);
      info.textContent = `${formatSize(file.size)} → ${formatSize(blob.size)} (compress ho gayi)`;
    } catch (err) {
      billError.textContent = err.message;
      info.textContent = "";
      fileInput.value = "";
    } finally {
      compressing = false;
    }
  });

  removeBtn.addEventListener("click", () => {
    imageAction = existing?.hasBill ? { type: "remove" } : null;
    hidePreview();
    fileInput.value = "";
    info.textContent = existing?.hasBill ? "Save karne par photo delete ho jayegi." : "";
  });

  // ---- Close ----
  function close() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    modal.remove();
    document.removeEventListener("keydown", onKey);
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }
  document.addEventListener("keydown", onKey);

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  });

  // ---- Submit ----
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (compressing) {
      billError.textContent = "Photo process ho rahi hai, thoda ruko...";
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const errors = validateProduct(data);

    form.querySelectorAll("[data-error]").forEach((el) => {
      el.textContent = errors[el.dataset.error] || "";
    });

    const errorFields = Object.keys(errors);
    if (errorFields.length) {
      form.querySelector(`[name="${errorFields[0]}"]`).focus();
      return;
    }

    const now = new Date().toISOString();
    const product = {
      ...(existing || {}), // edit mein purani extra fields bachi rahein
      id: existing?.id ?? (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      name: data.name.trim(),
      brand: data.brand.trim(),
      category: data.category,
      price: Number(data.price) || 0,
      purchaseDate: data.purchaseDate,
      warrantyMonths: Number(data.warrantyMonths),
      serviceCenter: { phone: data.servicePhone.trim() },
      notes: data.notes.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    onSave(product, imageAction);
    close();
  });
}