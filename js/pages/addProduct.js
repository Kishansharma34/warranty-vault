import { ProductForm } from "../components/ProductForm.js";
import { validateProduct } from "../utils/validate.js";

export function openAddProductModal(onSave) {
  // Modal pehle se khula hai to dobara mat kholo
  if (document.getElementById("modal")) return;

  document.body.insertAdjacentHTML("beforeend", ProductForm());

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

  // Bahar click ya X / Cancel par band (event delegation)
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const errors = validateProduct(data);

    // Har field ke neeche error dikhao (ya hatao)
    form.querySelectorAll("[data-error]").forEach((el) => {
      el.textContent = errors[el.dataset.error] || "";
    });

    const errorFields = Object.keys(errors);
    if (errorFields.length) {
      form.querySelector(`[name="${errorFields[0]}"]`).focus();
      return;
    }

    const product = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: data.name.trim(),
      brand: data.brand.trim(),
      category: data.category,
      price: Number(data.price) || 0,
      purchaseDate: data.purchaseDate,
      warrantyMonths: Number(data.warrantyMonths),
      serviceCenter: { phone: data.servicePhone.trim() },
      notes: data.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    onSave(product);
    close();
  });
}