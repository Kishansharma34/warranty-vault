export function StatCard(label, value, type = "", { count = null, money = false, percent = null, note = "" } = {}) {
  const countAttrs = count !== null ? ` data-count="${count}"${money ? " data-money" : ""}` : "";

  return `
    <div class="stat ${type}">
      <p>${label}</p>
      <h3${countAttrs}>${value}</h3>
      ${
        percent !== null
          ? `<div class="stat-meter" title="${percent}% of total"><span style="width: ${percent}%"></span></div>`
          : ""
      }
      ${note ? `<small class="stat-note">${note}</small>` : ""}
    </div>
  `;
}