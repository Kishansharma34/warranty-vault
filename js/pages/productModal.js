import { ProductForm } from "../components/ProductForm.js";
import { validateProduct } from "../utils/validate.js";

// existing diya to edit mode, nahi diya to add mode
export function openProductModal(onSave, existing = null) {
  if (document.getElementById("modal")) return;

  document.body.insertAdjacentHTML("beforeend", ProductForm(existing));

  const modal = document.getElementById("modal");
  const form = document.getElementById("productForm");
  form.querySelector('[name="name"]').focus();

  function close() {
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();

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

    onSave(product);
    close();
  });
}