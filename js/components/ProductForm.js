import { todayISO } from "../utils/validate.js";
import { escapeHTML } from "../utils/format.js";

const categories = ["Electronics", "Appliances", "Kitchen", "Furniture", "Other"];

// product diya to Edit form (prefilled), nahi diya to Add form
export function ProductForm(product = null) {
  const isEdit = Boolean(product);
  const p = product || {};
  const v = (value) => escapeHTML(value ?? "");

  return `
    <div class="modal-backdrop" id="modal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-header">
          <h2 id="modalTitle">${isEdit ? "Product Edit Karo" : "Naya Product Add Karo"}</h2>
          <button type="button" class="icon-btn" data-close aria-label="Close">&#10005;</button>
        </div>

        <form id="productForm" novalidate>
          <div class="form-grid">
            <div class="field full">
              <label for="name">Product Name <span class="req">*</span></label>
              <input id="name" name="name" type="text" placeholder="Jaise: Samsung TV" value="${v(p.name)}" />
              <small class="error" data-error="name"></small>
            </div>

            <div class="field">
              <label for="brand">Brand</label>
              <input id="brand" name="brand" type="text" placeholder="Samsung" value="${v(p.brand)}" />
            </div>

            <div class="field">
              <label for="category">Category</label>
              <select id="category" name="category">
                ${categories
                  .map(
                    (c) =>
                      `<option value="${c}" ${c === p.category ? "selected" : ""}>${c}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <div class="field">
              <label for="purchaseDate">Purchase Date <span class="req">*</span></label>
              <input id="purchaseDate" name="purchaseDate" type="date" max="${todayISO()}" value="${v(p.purchaseDate)}" />
              <small class="error" data-error="purchaseDate"></small>
            </div>

            <div class="field">
              <label for="warrantyMonths">Warranty (mahine) <span class="req">*</span></label>
              <input id="warrantyMonths" name="warrantyMonths" type="number" min="1" max="120" value="${v(p.warrantyMonths ?? 12)}" />
              <small class="error" data-error="warrantyMonths"></small>
            </div>

            <div class="field">
              <label for="price">Price (&#8377;)</label>
              <input id="price" name="price" type="number" min="0" placeholder="25000" value="${p.price ? v(p.price) : ""}" />
              <small class="error" data-error="price"></small>
            </div>

            <div class="field">
              <label for="servicePhone">Service Center Number</label>
              <input id="servicePhone" name="servicePhone" type="tel" placeholder="1800-xxx-xxxx" value="${v(p.serviceCenter?.phone)}" />
              <small class="error" data-error="servicePhone"></small>
            </div>

            <div class="field full">
              <label for="billFile">&#129534; Bill ki photo</label>
              <input id="billFile" type="file" accept="image/*" />
              <div class="bill-preview" id="billPreview" hidden>
                <img id="billPreviewImg" alt="Bill preview" />
                <button type="button" class="btn-secondary" id="billRemove">Photo hatao</button>
              </div>
              <small class="muted" id="billInfo"></small>
              <small class="error" id="billError"></small>
            </div>

            <div class="field full">
              <label for="notes">Notes</label>
              <textarea id="notes" name="notes" rows="3" placeholder="Jaise: Motor par 5 saal warranty">${v(p.notes)}</textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" data-close>Cancel</button>
            <button type="submit" class="btn">${isEdit ? "&#128190; Update" : "&#128190; Save"}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}