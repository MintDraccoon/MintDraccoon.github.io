// Loader
export function initLoader() {
	const Loader = document.getElementById("loader");
	if (!Loader) return;

	let IsHidden = false;

	const RemoveLoader = () => Loader.remove();

	const HideLoader = () => {
		if (IsHidden) return;
		IsHidden = true;

		Loader.classList.add("fade-out");
		Loader.addEventListener("transitionend", RemoveLoader, { once: true });

		setTimeout(RemoveLoader, 1500);
	};

	const SafetyTimer = setTimeout(HideLoader, 1500);

	if (document.readyState === "complete") {
		clearTimeout(SafetyTimer);
		HideLoader();
	} else {
		window.addEventListener("load", () => {
			clearTimeout(SafetyTimer);
			HideLoader();
		}, { once: true });
	}
}



// Load Components
const ComponentCache = new Map();

export async function loadComponent(FilePath, TargetId, { Content = {}, AfterLoad } = {}) {
	const Target = document.getElementById(TargetId);

	if (!Target) {throw new Error(`[Components] Target #${TargetId} not found`);}

	try {
		let HTML = ComponentCache.get(FilePath);

		if (HTML === undefined) {
			const Response = await fetch(FilePath);

			if (!Response.ok) {throw new Error(`${Response.status} ${Response.statusText}`);}

			HTML = await Response.text();
			ComponentCache.set(FilePath, HTML);
		}

		Target.innerHTML = HTML;

		for (const [Selector, Data] of Object.entries(Content)) {
			const Element = Target.querySelector(Selector);

			if (!Element) {throw new Error(`Element "${Selector}" not found in ${FilePath}`);}

			if (typeof Data === "object" && Data !== null && "html" in Data) {
				Element.innerHTML = Data.html;
			} else {
				Element.textContent = Data;
			}
		}

		if (TargetId === "header") {
			initSiteSettings(Target);
		}

		await AfterLoad?.(Target);

		return Target;
	} catch (Error) {console.error(`[Components] Failed to load ${FilePath}:`, Error); throw Error;}
}



// Site Display Settings
function initSiteSettings(Header) {
	const ThemeToggle = Header.querySelector("#theme-toggle");
	const FontToggle = Header.querySelector("#font-toggle");

	if (!ThemeToggle || !FontToggle) return;

	const SettingsKey = "mintypaws-display-settings";
	let Theme = "dark";
	let Font = "retro";

	try {
		const SavedSettings = JSON.parse(localStorage.getItem(SettingsKey) || "{}") || {};
		Theme = SavedSettings.theme === "light" ? "light" : "dark";
		Font = SavedSettings.font === "readable" ? "readable" : "retro";
	} catch (Error) {
		console.warn("Could not load display settings:", Error);
	}

	const SaveSettings = () => {
		try {
			localStorage.setItem(SettingsKey, JSON.stringify({ theme: Theme, font: Font }));
		} catch (Error) {
			console.warn("Could not save display settings:", Error);
		}
	};

	const ApplySettings = () => {
		document.body.classList.toggle("light-theme", Theme === "light");
		document.body.classList.toggle("easy-font", Font === "readable");
		ThemeToggle.textContent = Theme === "light" ? "☀️" : "🌙";
		ThemeToggle.setAttribute("aria-pressed", Theme === "light");
		ThemeToggle.setAttribute("aria-label", `Switch to ${Theme === "light" ? "dark" : "light"} mode`);
		FontToggle.setAttribute("aria-pressed", Font === "readable");
		FontToggle.setAttribute("aria-label", `Switch to the ${Font === "readable" ? "retro" : "simpler"} font`);
	};

	ThemeToggle.addEventListener("click", () => {
		Theme = Theme === "dark" ? "light" : "dark";
		ApplySettings();
		SaveSettings();
	});

	FontToggle.addEventListener("click", () => {
		Font = Font === "retro" ? "readable" : "retro";
		ApplySettings();
		SaveSettings();
	});

	ApplySettings();
}



// Enlargeable
export function initEnlargeable() {
	document.addEventListener("click", (event) => {
		const img = event.target.closest(".enlargeable");
		if (!img) return;

		const overlay = document.createElement("div");
		overlay.classList.add("img-overlay");

		const bigImg = document.createElement("img");
		bigImg.src = img.src;
		bigImg.alt = img.alt;
		bigImg.classList.add("img-popup");

		overlay.appendChild(bigImg);
		document.body.appendChild(overlay);

		overlay.addEventListener("click", () => {overlay.remove();});
	});
}
