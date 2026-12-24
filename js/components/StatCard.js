export function StatCard(label, value, type = "") {
  return `
    <div class="stat ${type}">
      <p>${label}</p>
      <h3>${value}</h3>
    </div>
  `;
}