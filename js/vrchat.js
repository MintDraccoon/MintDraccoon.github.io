import { initLoader, loadComponent, initEnlargeable } from './main.js';

initLoader();
initEnlargeable();

await Promise.all([
	loadComponent("/html/header.html", "header"),
	loadComponent("/html/footer.html", "footer")
]).catch(console.error);



// gallery
const gallery = document.getElementById("gallery");
const maxImage = 156;
const imagePath = "/assets/vrchat/vrchat NUMBER.webp";

for (let imageNumber = maxImage; imageNumber >= 1; imageNumber--) {
	const item = document.createElement("div");
	const loader = document.createElement("div");
	const water = document.createElement("div");
	const imageElement = document.createElement("img");

	item.className = "gallery-item";
	loader.className = "gallery-loader";
	water.className = "gallery-water";
	imageElement.className = "enlargeable";
	imageElement.alt = `VRChat image ${imageNumber}`;

	loader.appendChild(water);
	item.append(loader, imageElement);
	gallery.appendChild(item);
}

async function loadImage(item, imageNumber, index) {
	const loader = item.querySelector(".gallery-loader");
	const water = item.querySelector(".gallery-water");
	const imageElement = item.querySelector("img");

	try {
		const response = await fetch(imagePath.replace("NUMBER", imageNumber));

		if (!response.ok) {
			throw new Error(`Failed to load image ${imageNumber}`);
		}

		const total = parseInt(response.headers.get("content-length")) || 0;
		const reader = response.body.getReader();
		const chunks = [];
		let loaded = 0;

		while (true) {
			const { done, value } = await reader.read();

			if (done) break;

			chunks.push(value);
			loaded += value.length;

			if (total) {
				water.style.setProperty("--progress", `${loaded / total * 100}%`);
			}
		}

		const imageData = new Blob(chunks);
		imageElement.src = URL.createObjectURL(imageData);

		await imageElement.decode();
		URL.revokeObjectURL(imageElement.src);

		water.style.setProperty("--progress", "100%");

		const delay = Math.max(0, 100 * Math.pow(0.102, index));
		await new Promise(resolve => setTimeout(resolve, delay));

		item.classList.add("loaded");
	} catch (error) {
		console.error(`Image ${imageNumber} failed:`, error);
		loader.remove();
	}
}

async function loadImages() {
	const batchSize = 4;
	for (let start = 0; start < gallery.children.length; start += batchSize) {
		const batch = Array.from(gallery.children).slice(start, start + batchSize);
		await Promise.all(batch.map((item, offset) =>
			loadImage(item, maxImage - start - offset, start + offset)
		));
	}
}

loadImages();
