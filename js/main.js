// loader
export function initLoader() {
	const loader = document.getElementById("loader");
	if (!loader) return;

	let isHidden = false;

	const removeLoader = () => loader.remove();

	const hideLoader = () => {
		if (isHidden) return;
		isHidden = true;

		loader.classList.add("fade-out");
		loader.addEventListener("transitionend", removeLoader, { once: true });

		setTimeout(removeLoader, 1500);
	};

	const safetyTimer = setTimeout(hideLoader, 1500);

	if (document.readyState === "complete") {
		clearTimeout(safetyTimer);
		hideLoader();
	} else {
		window.addEventListener("load", () => {
			clearTimeout(safetyTimer);
			hideLoader();
		}, { once: true });
	}
}



// Load Components
const componentCache = new Map();

export async function loadComponent(filePath, targetId, { content = {}, afterLoad } = {}) {
	const target = document.getElementById(targetId);

	if (!target) {
		throw new Error(`[Components] target #${targetId} not found`);
	}

	try {
		let html = componentCache.get(filePath);

		if (html === undefined) {
			const response = await fetch(filePath);

			if (!response.ok) {
				throw new Error(`${response.status} ${response.statusText}`);
			}

			html = await response.text();
			componentCache.set(filePath, html);
		}

		target.innerHTML = html;

		for (const [selector, data] of Object.entries(content)) {
			const element = target.querySelector(selector);

			if (!element) {
				throw new Error(`Element "${selector}" not found in ${filePath}`);
			}

			if (typeof data === "object" && data !== null && "html" in data) {
				element.innerHTML = data.html;
			} else {
				element.textContent = data;
			}
		}

		if (targetId === "header") {
			initSiteSettings(target);
		}

		await afterLoad?.(target);

		return target;
	} catch (error) {
		console.error(`[Components] Failed to load ${filePath}:`, error);
		throw error;
	}
}



// Site Display Settings
function initSiteSettings(header) {
	const themeToggle = header.querySelector("#theme-toggle");
	const fontToggle = header.querySelector("#font-toggle");

	if (!themeToggle || !fontToggle) return;

	const settingsKey = "mintypaws-display-settings";
	let theme = "dark";
	let font = "retro";

	try {
		const savedSettings = JSON.parse(localStorage.getItem(settingsKey) || "{}") || {};
		theme = savedSettings.theme === "light" ? "light" : "dark";
		font = savedSettings.font === "readable" ? "readable" : "retro";
	} catch (error) {
		console.warn("Could not load display settings:", error);
	}

	const saveSettings = () => {
		try {
			localStorage.setItem(settingsKey, JSON.stringify({ theme: theme, font: font }));
		} catch (error) {
			console.warn("Could not save display settings:", error);
		}
	};

	const applySettings = () => {
		document.body.classList.toggle("light-theme", theme === "light");
		document.body.classList.toggle("easy-font", font === "readable");
		themeToggle.textContent = theme === "light" ? "☀️" : "🌙";
		themeToggle.setAttribute("aria-pressed", theme === "light");
		themeToggle.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
		fontToggle.setAttribute("aria-pressed", font === "readable");
		fontToggle.setAttribute("aria-label", font === "readable" ? "Use the retro font" : "Use a simpler font");
	};

	themeToggle.addEventListener("click", () => {
		theme = theme === "dark" ? "light" : "dark";
		applySettings();
		saveSettings();
	});

	fontToggle.addEventListener("click", () => {
		font = font === "retro" ? "readable" : "retro";
		applySettings();
		saveSettings();
	});

	applySettings();
}



// Enlargeable
export function initEnlargeable() {
	document.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) return;

		const img = event.target.closest(".enlargeable");
		if (!img) return;

		const lightbox = document.createElement("div");
		const previousFocus = document.activeElement;
		lightbox.classList.add("image-lightbox");
		lightbox.setAttribute("role", "dialog");
		lightbox.setAttribute("aria-modal", "true");
		lightbox.tabIndex = -1;

		const enlargedImage = document.createElement("img");
		enlargedImage.src = img.src;
		enlargedImage.alt = img.alt;
		lightbox.setAttribute("aria-label", img.alt || "Enlarged image");

		lightbox.appendChild(enlargedImage);
		document.body.appendChild(lightbox);
		lightbox.focus();

		const closeLightbox = () => {
			lightbox.remove();
			document.removeEventListener("keydown", handleKeydown);
			if (previousFocus instanceof HTMLElement) previousFocus.focus();
		};

		const handleKeydown = (keyEvent) => {
			if (keyEvent.key === "Escape") {
				closeLightbox();
			} else if (keyEvent.key === "Tab") {
				keyEvent.preventDefault();
				lightbox.focus();
			}
		};

		document.addEventListener("keydown", handleKeydown);

		lightbox.addEventListener("click", (clickEvent) => {
			if (clickEvent.target === lightbox) closeLightbox();
		});
	});
}
