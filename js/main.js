import { loadProducts, saveProducts } from "./services/storage.js";
import { renderDashboard } from "./pages/dashboard.js";
import { openAddProductModal } from "./pages/addProduct.js";

const app = document.getElementById("content");
let products = loadProducts();

function render() {
  renderDashboard(app, products);
}

document.getElementById("addBtn").addEventListener("click", () => {
  openAddProductModal((newProduct) => {
    products = [newProduct, ...products]; // naya product sabse upar
    saveProducts(products);
    render();
  });
});

render();