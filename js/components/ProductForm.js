import { todayISO } from "../utils/validate.js";

const categories = ["Electronics", "Appliances", "Kitchen", "Furniture", "Other"];

export function ProductForm() {
  return `
    <div class="modal-backdrop" id="modal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-header">
          <h2 id="modalTitle">Naya Product Add Karo</h2>
          <button type="button" class="icon-btn" data-close aria-label="Close">✕</button>
        </div>

        <form id="productForm" novalidate>
          <div class="form-grid">
            <div class="field full">
              <label for="name">Product Name *</label>
              <input id="name" name="name" type="text" placeholder="Jaise: Samsung TV" />
              <small class="error" data-error="name"></small>
            </div>

            <div class="field">
              <label for="brand">Brand</label>
              <input id="brand" name="brand" type="text" placeholder="Samsung" />
            </div>

            <div class="field">
              <label for="category">Category</label>
              <select id="category" name="category">
                ${categories.map((c) => `<option value="${c}">${c}</option>`).join("")}
              </select>
            </div>

            <div class="field">
              <label for="purchaseDate">Purchase Date *</label>
              <input id="purchaseDate" name="purchaseDate" type="date" max="${todayISO()}" />
              <small class="error" data-error="purchaseDate"></small>
            </div>

            <div class="field">
              <label for="warrantyMonths">Warranty (mahine) *</label>
              <input id="warrantyMonths" name="warrantyMonths" type="number" min="1" max="120" value="12" />
              <small class="error" data-error="warrantyMonths"></small>
            </div>

            <div class="field">
              <label for="price">Price (₹)</label>
              <input id="price" name="price" type="number" min="0" placeholder="25000" />
              <small class="error" data-error="price"></small>
            </div>

            <div class="field">
              <label for="servicePhone">Service Center Number</label>
              <input id="servicePhone" name="servicePhone" type="tel" placeholder="1800-xxx-xxxx" />
              <small class="error" data-error="servicePhone"></small>
            </div>

            <div class="field full">
              <label for="notes">Notes</label>
              <textarea id="notes" name="notes" rows="3" placeholder="Jaise: Motor par 5 saal warranty"></textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" data-close>Cancel</button>
            <button type="submit" class="btn">💾 Save</button>
          </div>
        </form>
      </div>
    </div>
  `;
}