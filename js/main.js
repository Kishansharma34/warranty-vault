import { getWarrantyStatus } from "./utils/warrantyStatus.js";

const result = getWarrantyStatus("2024-01-12", 24);
console.log(result);

document.getElementById("status").textContent =
  `Status: ${result.status} | Days left: ${result.daysLeft}`;