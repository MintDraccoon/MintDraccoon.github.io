import { initLoader, loadComponent } from './main.js';

initLoader();

await Promise.all([
	loadComponent("/html/header.html", "header"),
	loadComponent("/html/footer.html", "footer")
]).catch(console.error);

const ConsoleForm = document.getElementById("console-form");
const CommandInput = document.getElementById("command-input");
const ConsoleOutput = document.getElementById("console-output");
const BootButton = document.getElementById("boot-button");
const StartupAudio = new Audio("/assets/audio/Startup.mp3");
StartupAudio.volume = 0.3;

let IsBooted = false;
let BootSequenceId = 0;

export function clearConsole() {
	ConsoleOutput.replaceChildren();
}

window.clearConsole = clearConsole;

function addOutput(Text, ClassName = "") {
	const Line = document.createElement("p");
	Line.textContent = Text;
	if (ClassName) Line.classList.add(ClassName);
	ConsoleOutput.appendChild(Line);
	ConsoleOutput.scrollTop = ConsoleOutput.scrollHeight;
}

function showSplashScreen() {
	clearConsole();
	addOutput("╔══════════════════════════════════════╗", "console-splash");
	addOutput("       M.I.N.T. DEN TERMINAL", "console-splash-title");
	addOutput("╚══════════════════════════════════════╝", "console-splash");
	addOutput("EARLY BUILD // IT WILL CHANGE", "console-splash-note");
	addOutput("");
	addOutput("Type /help to explore the available commands.");
}

async function bootConsole() {
	const CurrentSequence = ++BootSequenceId;
	IsBooted = false;
	CommandInput.disabled = true;
	CommandInput.placeholder = "Booting M.I.N.T....";
	BootButton.disabled = true;
	BootButton.textContent = "◌ BOOTING";
	clearConsole();

	const BootMessages = [
		"M.I.N.T. DEN TERMINAL // STARTUP",
		"Checking den systems... OK",
		"Waking up the raccoon network... OK",
		"Loading shiny things... OK"
	];

	let ResolveAudio;
	const AudioFinished = new Promise((Resolve) => {
		ResolveAudio = Resolve;
		const FinishAudio = () => Resolve();
		StartupAudio.addEventListener("ended", FinishAudio, { once: true });
		StartupAudio.addEventListener("error", FinishAudio, { once: true });
	});

	try {
		StartupAudio.pause();
		StartupAudio.currentTime = 0;
		await StartupAudio.play();
	} catch (Error) {
		// Continue the boot sequence without sound if playback is unavailable.
		ResolveAudio();
	}

	for (const Message of BootMessages) {
		if (CurrentSequence !== BootSequenceId) return;
		addOutput(Message, "console-boot-line");
		await new Promise(Resolve => setTimeout(Resolve, 450));
	}

	await AudioFinished;
	if (CurrentSequence !== BootSequenceId) return;

	StartupAudio.pause();
	showSplashScreen();
	IsBooted = true;
	CommandInput.disabled = false;
	CommandInput.placeholder = "Type a command...";
	BootButton.disabled = false;
	BootButton.textContent = "↻ RESTART";
	BootButton.setAttribute("aria-label", "Restart M.I.N.T. terminal");
	CommandInput.focus();
}

async function showIpAddress() {
	addOutput("Requesting your IP from the den terminal...");

	try {
		const Response = await fetch("/api/ip", { cache: "no-store" });
		if (!Response.ok) throw new Error("IP endpoint unavailable");

		const ContentType = Response.headers.get("content-type") || "";
		let IpAddress = "";

		if (ContentType.includes("application/json")) {
			const Data = await Response.json();
			IpAddress = Data.ip || Data.address || "";
		} else {
			IpAddress = (await Response.text()).trim();
		}

		if (!IpAddress) throw new Error("No IP address returned");
		addOutput(`Your IP address is: ${IpAddress}`, "console-result");
	} catch (Error) {
		addOutput("Could not reach /api/ip...", "console-error");
	}
}

BootButton.addEventListener("click", bootConsole);

ConsoleForm?.addEventListener("submit", async (Event) => {
	Event.preventDefault();
	if (!IsBooted) return;

	const Command = CommandInput.value.trim().toLowerCase();
	if (!Command) return;

	CommandInput.value = "";

	if (Command === "/clear") {
		clearConsole();
		return;
	}

	addOutput(`> ${Command}`, "console-command");

	if (Command === "/ip") {
		CommandInput.disabled = true;
		await showIpAddress();
		CommandInput.disabled = false;
		CommandInput.focus();
		return;
	}

	if (Command === "/trill") {
		const TrillAudio = new Audio("/assets/audio/Raccoon_Trill.mp3");
		TrillAudio.volume = 0.24;
		TrillAudio.play().catch(() => {
			addOutput("The raccoon trill could not be played.", "console-error");
		});
		addOutput("*plays a soft raccoon trill*");
		return;
	}

	if (Command === "/help") {
		addOutput("Available commands: /help, /ip, /trill, /clear");
		return;
	}

	addOutput(`Unknown command: ${Command}. Try /help.`);
});
