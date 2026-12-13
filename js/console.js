import { initLoader, loadComponent, initEnlargeable } from './main.js';

initLoader();
initEnlargeable();

await Promise.all([

]).catch(console.error);





// IP Joke
const ipElement = document.getElementById("ip");
if (ipElement) {
	fetch("/api/ip", { cache: "no-store" })
		.then(response => {
			if (!response.ok) throw new Error("Could not get IP");
			return response.json();
		})
		.then(async ({ ip, type }) => {
			if (!ip || !type) {
				throw new Error("No IP available");
			}

			if (type === "ipv4") {
				ipElement.textContent = ip;
				return;
			}

			if (type === "ipv6") {
				try {
					const response = await fetch("https://api4.ipify.org?format=json", { cache: "no-store" });
					if (!response.ok) throw new Error("ipify failed");

					const data = await response.json();
					if (data.ip) {
						ipElement.textContent = data.ip;
						return;
					}
				} catch (error) {
					console.log("Could not get IPv4 from ipify:", error);
				}

				ipElement.textContent = ip;
				return;
			}

			throw new Error("Unknown IP type");
		})
		.catch(() => {
			ipElement.textContent = "No IP available";
		});
}



// Initializing Buttons
function initializeButtons() {
	document.querySelectorAll(".enlargeable").forEach((img) => {
		img.style.cursor = "url(/assets/cursor/pointer.png), pointer";
	});
}

initializeButtons();
