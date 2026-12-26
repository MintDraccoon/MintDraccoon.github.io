import { initLoader, loadComponent } from "./main.js";

initLoader();

await Promise.all([
	loadComponent("/html/header.html", "header"),
	loadComponent("/html/footer.html", "footer")
]).catch(console.error);

const licenseButton = document.getElementById("license-toggle");
const licenseDetails = document.getElementById("license-details");

licenseButton?.addEventListener("click", () => {
	const isOpen = licenseDetails.classList.toggle("is-open");
	licenseButton.setAttribute("aria-expanded", String(isOpen));
	licenseButton.textContent = isOpen ? "Show less" : "Show full license";
});
