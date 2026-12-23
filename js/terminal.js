import { initLoader, loadComponent } from './main.js';

initLoader();

await Promise.all([
	loadComponent("/html/header.html", "header"),
	loadComponent("/html/footer.html", "footer")
]).catch(console.error);



const terminalForm = document.getElementById("terminal-form");
const commandInput = document.getElementById("command-input");
const terminalOutput = document.getElementById("terminal-output");
const bootButton = document.getElementById("boot-button");
const startupAudio = new Audio("/assets/audio/bootup.mp3");
startupAudio.volume = 0.3;
let isBooted = false;



// Terminal output
function clearTerminal() {
	terminalOutput.replaceChildren();
}

function addOutput(text, className = "") {
	const line = document.createElement("p");
	line.textContent = text;

	if (className) {
		line.classList.add(className);
	}

	terminalOutput.appendChild(line);
	terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function showSplashScreen() {
	clearTerminal();
	const splashArt = `
  mmm...               mmmmmm             mmm   mm            mmmmmmmm
  ###  ###             ""##""             ###   ##            """##"""
  ########               ##               ##"#  ##               ##
  ## ## ##               ##               ## ## ##               ##
  ## "" ##               ##               ##  #m##               ##
  ##    ##     ##      mm##mm      ##     ##   ###     ##        ##     ##
  ""    ""     ""      """"""      ""     ""   """     ""        ""     ""


mmmmmmmm                                   ##                         mmmm
"""##"""                                   ""                         ""##
   ##      m####m    ##m####  ####m##m   ####     ##m####m   m#####m    ##
   ##     ##mmmm##   ##"      ## ## ##     ##     ##"   ##   " mmm##    ##
   ##     ##""""""   ##       ## ## ##     ##     ##    ##  m##"""##    ##
   ##     "##mmmm#   ##       ## ## ##  mmm##mmm  ##    ##  ##mmm###    ##mmm
   ""       """""    ""       "" "" ""  """"""""  ""    ""   """" ""     """"
`;
	addOutput(splashArt, "terminal-splash-art");
	addOutput("EARLY BUILD // IT WILL CHANGE", "terminal-splash-note");
	addOutput("Type help to explore the available commands.", "terminal-splash-note");
}



// Terminal startup
async function bootTerminal() {
	isBooted = false;
	commandInput.disabled = true;
	bootButton.disabled = true;
	commandInput.placeholder = "Booting...";
	bootButton.textContent = "◌ BOOTING";
	clearTerminal();

	const bootMessages = [
		"M.I.N.T. // Multistage Interference Navigation Test",
		"[  OK  ] Loading Linux kernel 1.2-mintos",
		"[  OK  ] CPU: PawCore 8 cores",
		"[  OK  ] GPU: RTX PixelFur",
		"[  OK  ] RAM: DDR5 64GB",
		"[  OK  ] Mounted /home/mint",
		"[  OK  ] Started NetworkManager",
		"[  OK  ] Started Electromagnetic Field Daemon",
		"[  OK  ] Reached target Den Interface",
		"",
		"Logging in as Admin...",
	];

	let finishAudio;
	const audioFinished = new Promise((resolve) => {
		finishAudio = () => {
			startupAudio.removeEventListener("ended", finishAudio);
			startupAudio.removeEventListener("error", finishAudio);
			resolve();
		};
		startupAudio.addEventListener("ended", finishAudio, { once: true });
		startupAudio.addEventListener("error", finishAudio, { once: true });
	});

	try {
		startupAudio.pause();
		startupAudio.currentTime = 0;
		await startupAudio.play();
	} catch {
		finishAudio();
	}

	for (const message of bootMessages) {
		addOutput(message, "terminal-boot-line");
		await new Promise((resolve) => setTimeout(resolve, 550));
	}

	await audioFinished;
	startupAudio.pause();
	showSplashScreen();
	isBooted = true;
	commandInput.disabled = false;
	commandInput.placeholder = "Type a command...";
	bootButton.disabled = false;
	bootButton.textContent = "↻ RESTART";
	bootButton.setAttribute("aria-label", "Restart M.I.N.T. terminal");
	commandInput.focus();
}



// Terminal commands
async function showIpAddress() {
	addOutput("Requesting your IP...");

	try {
		const response = await fetch("/api/ip", { cache: "no-store" });
		if (!response.ok) {
			throw new Error("IP endpoint unavailable");
		}

		const contentType = response.headers.get("content-type") || "";
		let ipAddress = "";

		if (contentType.includes("application/json")) {
			const data = await response.json();
			ipAddress = data.ip || data.address || "";
		} else {
			ipAddress = (await response.text()).trim();
		}

		if (!ipAddress) {
			throw new Error("No IP address returned");
		}

		addOutput(`Your IP address is: ${ipAddress}`, "terminal-result");
	} catch {
		addOutput("Could not reach /api/ip...", "terminal-error");
	}
}

function playTrill() {
	const trillAudio = new Audio("/assets/audio/trill.mp3");
	trillAudio.volume = 0.24;
	trillAudio.play().catch(() => {
		addOutput("The raccoon trill could not be played.", "terminal-error");
	});
	addOutput("Playing a raccoon trill...");
}

const commandHandlers = {
	help: () => addOutput("Available commands: help, clear, ip, trill"),
	clear: clearTerminal,
	ip: showIpAddress,
	trill: playTrill
};

bootButton.addEventListener("click", bootTerminal);

terminalForm?.addEventListener("submit", async (event) => {
	event.preventDefault();
	if (!isBooted) return;

	const command = commandInput.value.trim().toLowerCase();
	if (!command) return;

	commandInput.value = "";
	if (command !== "clear") {
		addOutput(`> ${command}`, "terminal-command");
	}

	if (!Object.hasOwn(commandHandlers, command)) {
		addOutput(`Unknown command: ${command}. Try help.`);
		return;
	}

	const runCommand = commandHandlers[command];
	commandInput.disabled = true;
	try {
		await runCommand();
	} catch {
		addOutput("That command ran into a problem.", "terminal-error");
	} finally {
		commandInput.disabled = false;
		commandInput.focus();
	}
});
