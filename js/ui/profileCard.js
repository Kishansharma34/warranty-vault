import { icon } from "../utils/icons.js";
import { getName, setName, getInitials } from "../services/profile.js";
import { askText } from "./dialog.js";
import { toast } from "./toast.js";

const host = document.getElementById("profileCard");

function render() {
  host.innerHTML = `
    <button type="button" class="profile-btn" aria-label="Naam badlo">
      <span class="avatar" aria-hidden="true"></span>
      <span class="profile-text">
        <strong></strong>
        <small>Naam badalne ke liye click karo</small>
      </span>
      <span class="profile-edit" aria-hidden="true">${icon("pencil")}</span>
    </button>`;
  host.querySelector(".avatar").textContent = getInitials();
  host.querySelector("strong").textContent = getName();
}

if (host) {
  render();

  host.addEventListener("click", async (e) => {
    if (!e.target.closest(".profile-btn")) return;
    const value = await askText({
      title: "Aapka naam",
      message: "Dashboard par yehi naam dikhega.",
      icon: icon("user"),
      value: getName(),
      confirmText: "Save",
    });
    if (value) {
      setName(value);
      toast("Naam update ho gaya");
    }
  });

  window.addEventListener("profile-changed", () => {
    render();
    const greet = document.querySelector("[data-greeting-name]");
    if (greet) greet.textContent = getName().split(" ")[0];
  });
}