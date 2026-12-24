import { escapeHTML } from "../utils/format.js";

export function ExpiryBanner(items) {
  const names = items
    .slice(0, 3)
    .map((p) => {
      const when = p.daysLeft === 0 ? "aaj" : `${p.daysLeft} din`;
      return `<strong>${escapeHTML(p.name)}</strong> (${when})`;
    })
    .join(", ");

  const more = items.length > 3 ? ` +${items.length - 3} aur` : "";

  return `
    <div class="banner" role="alert">
      <span aria-hidden="true">&#9888;&#65039;</span>
      <p>
        ${items.length} product${items.length > 1 ? "s" : ""} ki warranty jaldi khatam ho rahi hai:
        ${names}${more}. <a href="#/expiring">Dekho</a>
      </p>
      <button type="button" data-dismiss aria-label="Band karo">&#10005;</button>
    </div>
  `;
}