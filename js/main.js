import { dummyProducts } from "./data/dummyProducts.js";
import { renderDashboard } from "./pages/dashboard.js";

const content = document.getElementById("content");

renderDashboard(content, dummyProducts);