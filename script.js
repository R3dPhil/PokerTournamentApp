
const currentFileName = decodeURIComponent(window.location.pathname.split("/").pop() || "") || "PokerturnierApp.html";

const ranking = document.getElementById("player-ranking");
const heartAlive = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="
        M20.8 4.6
        a5.5 5.5 0 0 0-7.8 0
        L12 5.7
        l-1.1-1.1
        a5.5 5.5 0 0 0-7.8 7.8
        L12 21
        l8.8-8.6
        a5.5 5.5 0 0 0 0-7.8Z" 
        fill="currentColor"/>
    </svg>
`;
const heartDead = `
    <svg viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="2"
         stroke-linecap="round"
         aria-hidden="true">
        <path d="M20.8 4.6
        a5.5 5.5 0 0 0-7.8 0
        L12 5.7
        l-1.1-1.1
        a5.5 5.5 0 0 0-7.8 7.8
        L12 21
        l8.8-8.6
        a5.5 5.5 0 0 0 0-7.8Z" 
        "/>
        <path d="M2 2L22 22"/>
    </svg>
`;
var duration = 0 * 60 * 1000; // 15 Minuten in Millisekunden
var remaining = duration;
let deadline = 0;
let interval = null;
let settingsMessageTimeout = null;

/* CUSTOM ZOOM */
let zoom = 1.3;
let shuffleduration = 2000;

let tournament = null;
let blindsStructure = null;
let inBreak = false;
let currentLevel = 1; // start bei 1 nicht 0!
let currentStructureId = null;

const minZoom = 0.5;
const maxZoom = 2.5;
const zoomStep = 0.05;

const Pokernmitsiggi = {
    id: "51ac35f1-171c-48a7-9845-bd02dcadee59",
    name: "Pokern mit Siggi",
    startingStack: 2850,
    defaultDuration: 12,
    defaultBreakDuration: 10,
    levels: [
        { smallBlind: 5, bigBlind: 10, ante: 0, duration: 20 },
        { smallBlind: 10, bigBlind: 20, ante: 0, duration: 12 },
        { smallBlind: 15, bigBlind: 30, ante: 0, duration: 12 },
        { smallBlind: 20, bigBlind: 40, ante: 0, duration: 12 },
        { smallBlind: 30, bigBlind: 60, ante: 0, duration: 12 },
        { smallBlind: 40, bigBlind: 80, ante: 0, duration: 12 },
        { smallBlind: 60, bigBlind: 120, ante: 0, duration: 12 },
        { smallBlind: 80, bigBlind: 160, ante: 0, duration: 12 },
        { smallBlind: 100, bigBlind: 200, ante: 0, duration: 12 },
        { smallBlind: 200, bigBlind: 400, ante: 0, duration: 12 },
        { smallBlind: 300, bigBlind: 600, ante: 0, duration: 12 },
        { smallBlind: 500, bigBlind: 1000, ante: 0, duration: 12 },
        { smallBlind: 700, bigBlind: 1400, ante: 0, duration: 12 },
        { smallBlind: 1000, bigBlind: 2000, ante: 0, duration: 12 },
        { smallBlind: 1500, bigBlind: 3000, ante: 0, duration: 12 },
        { smallBlind: 2500, bigBlind: 5000, ante: 0, duration: 12 },
        { smallBlind: 5000, bigBlind: 10000, ante: 0, duration: 12 },
        { smallBlind: 7500, bigBlind: 15000, ante: 0, duration: 200 }
    ],
    updatedAt: "2026-12-02T23:08:56.277Z"
};

// Overview blind display
const nextBlinds = document.getElementById("next-blinds");
const playerCount = document.getElementById("player-count");
const averageStack = document.getElementById("average-stack");
const smallBlind = document.getElementById("small-blind");
const bigBlind = document.getElementById("big-blind");
const ante = document.getElementById("ante");

const timer = document.getElementById("timer");
const progress = document.getElementById("progress");
const toggle = document.getElementById("toggle-timer");
const levelDisplay = document.getElementById("level");

const tournamentForm = document.getElementById("tournament-settings-form");
const tournamentName = document.getElementById("tournament-name"); // in settings
const tournamentTitle = document.getElementById("tournament-title"); // in header
const participantNames = document.getElementById("participant-names");
const tableCountInput = document.getElementById("table-count");
const tournamentMessage = document.getElementById("tournament-message");

const blindForm = document.getElementById("blind-settings-form");
const blindLevels = document.getElementById("blind-levels");
const blindTemplate = document.getElementById("blind-level-template");
const structureName = document.getElementById("structure-name");
const startingStack = document.getElementById("starting-stack");
const blindInterval = document.getElementById("blind-interval");
const breakInterval = document.getElementById("break-interval");
let breakPopoverId = 0;
const savedStructures = document.getElementById("saved-structures");
const settingsMessage = document.getElementById("settings-message");
const addLevelButton = document.getElementById("add-level");
const structureFile = document.getElementById("structure-file");
const reseatButton = document.getElementById("reseat-players");

const tutorialButton = document.getElementById("tutorial-button");
const tutorialDialog = document.getElementById("tutorial-dialog");
const closeTutorialButton = document.getElementById("close-tutorial");
const hideTutorialButton = document.getElementById("hide-tutorial-button");
const settingsButton = document.getElementById("settingsbutton");
const navButtons = document.querySelectorAll(".header-buttons [data-view]");
const views = {
    blinds: document.getElementById("main-content"),
    tables: document.getElementById("table-page"),
    settings: document.getElementById("settings")
};
let currentView = "blinds";
let previousTournamentView = "blinds";
const reseatOverviewButton = document.getElementById("reseat-players-overview");

const levelFields = ["smallBlind", "bigBlind", "ante", "duration"];
const storageKey = "poker-blind-structures";


// Logo Settings

const defaultLogo = "https://www.sigma.uni-rostock.de/storages/uni-rostock/_processed_/b/f/csm_CD_SIGMA_LOGO_PLOT_9d077a0a35.png";

const logoSelect = document.getElementById("saved-logos");
const logoFile = document.getElementById("logo-file");
const logoPreview = document.getElementById("logo-preview");

let customLogo = getStorage("tournament-logo");
let customLogoName = getStorage("tournament-logo-name");
let selectedLogo = getStorage("selected-logo") || "default";

function getStorage(key, fallback = null) {
    try {
        return localStorage.getItem(key) ?? fallback;
    } catch {
        return fallback;
    }
}

function setStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn(`Speichern unter '${key}' nicht möglich:`, error);
    }
}

function removeStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch {
        // Ignorieren, wenn localStorage unter file:/// gesperrt ist
    }
}



/* INITIALISIERUNG */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => generateBlindLevelsFromStructure(Pokernmitsiggi));
} else {
    generateBlindLevelsFromStructure(Pokernmitsiggi);
}

try {
    updateStructureSelect();
} catch (error) {
    showSettingsMessage("Gespeicherte Strukturen konnten nicht geladen werden.");
}


/* ========================================
   CHIP-RECHNER (MIT FILE SYSTEM ACCESS API)
   ======================================== */

function readHtmlChipDefaults() {
    const dataScript = document.getElementById("default-chip-data");
    try {
        return JSON.parse(dataScript.textContent);
    } catch (error) {
        console.error("Standard-Chipverteilung konnte nicht gelesen werden:", error);
    }
    return [];
}

let defaultChipDistribution = readHtmlChipDefaults();
// Arbeitskopie für die aktuelle Sitzung
let chipState = structuredClone(defaultChipDistribution);
// Merkt sich das FileHandle, falls die Datei in dieser Sitzung schon einmal ausgewählt wurde
let htmlFileHandle = null;

const chipCalculator = document.getElementById("chip-calculator");
const toggleChipCalcButton = document.getElementById("toggle-chip-calculator");
const closeChipCalcButton = document.getElementById("close-chip-calculator");
const resetChipCalcButton = document.getElementById("reset-chip-distribution");
const applyChipStackButton = document.getElementById("apply-chip-stack");
const chipRowsContainer = document.getElementById("chip-distribution-rows");
const chipRowTemplate = document.getElementById("chip-row-template");
const chipPlayerCountDisplay = document.getElementById("chip-calc-player-count");
const chipTotalChipsDisplay = document.getElementById("chip-calc-total-chips");
const chipTotalValueDisplay = document.getElementById("chip-calc-total-value");

function getEffectivePlayerCount() {
    const entered = readParticipants().length;
    return entered > 0 ? entered : 1;
}

function getMaxChipsPerPlayer(inventory, playerCount) {
    return Math.floor(Math.max(0, inventory) / Math.max(1, playerCount));
}

function hasChipDefaultsChanged() {
    return chipState.some((chip, index) => {
        const def = defaultChipDistribution[index];
        return !def || chip.inventory !== def.inventory || chip.perPlayer !== def.perPlayer;
    });
}

function updateChipTableValues() {
    if (!chipRowsContainer) return;

    const enteredPlayers = readParticipants().length;
    const effectivePlayers = getEffectivePlayerCount();
    chipPlayerCountDisplay.textContent = enteredPlayers > 0
        ? String(enteredPlayers)
        : "0 (Vorschau für 1)";

    let totalChips = 0;
    let totalValue = 0;

    chipRowsContainer.querySelectorAll("tr").forEach((row, index) => {
        const chip = chipState[index];
        const maxAllowed = getMaxChipsPerPlayer(chip.inventory, effectivePlayers);

        if (chip.perPlayer > maxAllowed) {
            chip.perPlayer = maxAllowed;
        }

        const remainingChips = Math.max(0, chip.inventory - chip.perPlayer * effectivePlayers);
        const subtotal = chip.value * chip.perPlayer;

        totalChips += chip.perPlayer;
        totalValue += subtotal;

        const remainingCell = row.querySelector(".chip-remaining-cell");
        remainingCell.textContent = remainingChips.toLocaleString("de-DE");
        remainingCell.classList.toggle("empty", remainingChips === 0 && chip.inventory > 0);

        row.querySelector('[data-step="-1"]').disabled = chip.perPlayer <= 0;
        row.querySelector('[data-step="1"]').disabled = chip.perPlayer >= maxAllowed;
        row.querySelector(".chip-per-player-value").textContent = String(chip.perPlayer);
        row.querySelector(".chip-subtotal-cell").textContent = subtotal.toLocaleString("de-DE");
    });

    chipTotalChipsDisplay.textContent = totalChips.toLocaleString("de-DE");
    chipTotalValueDisplay.textContent = totalValue.toLocaleString("de-DE");
    applyChipStackButton.disabled = totalValue <= 0;
}

function renderChipCalculator() {
    if (!chipRowsContainer || !chipRowTemplate) return;

    const fragment = document.createDocumentFragment();

    chipState.forEach((chip, index) => {
        const clone = chipRowTemplate.content.cloneNode(true);
        const row = clone.querySelector("tr");

        row.querySelector(".chip-badge").textContent = chip.value.toLocaleString("de-DE");

        const inventoryInput = row.querySelector(".chip-inventory-input");
        inventoryInput.value = chip.inventory;
        inventoryInput.dataset.index = String(index);
        inventoryInput.setAttribute("aria-label", `Anzahl ${chip.value}er Chips im Koffer`);

        row.querySelector('[data-step="-1"]').dataset.index = String(index);
        row.querySelector('[data-step="1"]').dataset.index = String(index);

        fragment.appendChild(row);
    });

    chipRowsContainer.replaceChildren(fragment);
    updateChipTableValues();
}

function syncChipCalculatorPlayers() {
    if (!chipCalculator || chipCalculator.hidden) return;
    updateChipTableValues();
}

async function closeChipCalculatorWithPrompt() {
    if (!chipCalculator || chipCalculator.hidden) return;

    if (hasChipDefaultsChanged()) {
        const shouldSave = await customConfirm(
            "Du hast die Standard-Chipverteilung bearbeitet.\n\n Es öffnet sich gleich ein Fenster um eine Kopie dieser Seite zu erstellen.)",
            "Standardwerte in Datei speichern",
            "Datei auswählen/speichern"
        );

        if (shouldSave) {
            await saveDefaultsToHtmlFile(chipState);
        }
    }

    chipCalculator.hidden = true;
    toggleChipCalcButton?.setAttribute("aria-expanded", "false");
}

async function toggleChipCalculator(forceOpen = null) {
    if (!chipCalculator || !toggleChipCalcButton) return;
    const currentlyHidden = chipCalculator.hidden;
    const shouldOpen = forceOpen !== null ? forceOpen : currentlyHidden;

    if (!shouldOpen) {
        await closeChipCalculatorWithPrompt();
        return;
    }

    chipCalculator.hidden = false;
    toggleChipCalcButton.setAttribute("aria-expanded", "true");
    renderChipCalculator();
}

toggleChipCalcButton?.addEventListener("click", () => {
    toggleChipCalculator();
});

closeChipCalcButton?.addEventListener("click", async () => {
    await closeChipCalculatorWithPrompt();
    toggleChipCalcButton?.focus();
});

// Setzt die Arbeitskopie auf die in der HTML gespeicherten Defaults zurück
resetChipCalcButton?.addEventListener("click", () => {
    const effectivePlayers = getEffectivePlayerCount();
    chipState = structuredClone(defaultChipDistribution).map(item => ({
        ...item,
        perPlayer: Math.min(item.perPlayer, getMaxChipsPerPlayer(item.inventory, effectivePlayers))
    }));
    renderChipCalculator();
});

// Live-Berechnung während des Tippens auf der Arbeitskopie (ohne Fokusverlust)
chipRowsContainer?.addEventListener("input", event => {
    const input = event.target.closest(".chip-inventory-input");
    if (!input) return;

    const index = Number(input.dataset.index);
    const inventory = Math.max(0, Math.floor(Number(input.value) || 0));
    chipState[index].inventory = inventory;

    updateChipTableValues();
});

// Enter im Koffer-Input verhindert Formular-Submit und verlässt das Feld sauber
chipRowsContainer?.addEventListener("keydown", event => {
    const input = event.target.closest(".chip-inventory-input");
    if (!input || event.key !== "Enter") return;

    event.preventDefault();
    input.blur();
});

chipRowsContainer?.addEventListener("click", event => {
    const button = event.target.closest(".chip-step-btn");
    if (!button) return;

    const index = Number(button.dataset.index);
    const step = Number(button.dataset.step);
    const effectivePlayers = getEffectivePlayerCount();
    const maxAllowed = getMaxChipsPerPlayer(chipState[index].inventory, effectivePlayers);

    chipState[index].perPlayer = Math.max(
        0,
        Math.min(maxAllowed, chipState[index].perPlayer + step)
    );
    updateChipTableValues();
});

applyChipStackButton?.addEventListener("click", async () => {
    const totalValue = chipState.reduce((sum, chip) => sum + chip.value * chip.perPlayer, 0);
    if (totalValue <= 0) return;

    startingStack.value = String(totalValue);
    showSettingsMessage(`Startstack auf ${totalValue.toLocaleString("de-DE")} übernommen.`, true);
    await closeChipCalculatorWithPrompt();
    startingStack.focus();
});


// Navigation behandelt Spiellevel und Pausen als gleichwertige Phasen.
function getLevelPhases() {
    return (blindsStructure?.levels ?? []).flatMap((level, index) => {
        const phases = [{ level: index + 1, isBreak: false }];
        if (level.breakAfter) phases.push({ level: index + 1, isBreak: true });
        return phases;
    });
}

function getCurrentPhaseIndex(phases = getLevelPhases()) {
    return phases.findIndex(phase => phase.level === currentLevel && phase.isBreak === inBreak);
}

function buildCleanDomSnapshot(newDefaults) {
    const formattedJson = JSON.stringify(newDefaults, null, 8)
        .split("\n")
        .map((line, i) => (i === 0 ? line : "    " + line))
        .join("\n");

    const docClone = document.documentElement.cloneNode(true);

    // Default-JSON im Klon aktualisieren
    const cloneScript = docClone.querySelector("#default-chip-data");
    if (cloneScript) {
        cloneScript.textContent = `\n    ${formattedJson}\n    `;
    }

    // Laufzeit-Inhalte im Klon bereinigen, damit nichts doppelt gespeichert wird
    docClone.querySelector("#chip-calculator")?.setAttribute("hidden", "");
    docClone.querySelector("#toggle-chip-calculator")?.setAttribute("aria-expanded", "false");
    docClone.querySelector("#chip-distribution-rows")?.replaceChildren();
    docClone.querySelector("#blind-levels")?.replaceChildren();
    docClone.querySelector("#level-track")?.replaceChildren();
    docClone.querySelector("#player-ranking")?.replaceChildren();
    docClone.querySelector("#eliminated-players")?.replaceChildren();
    docClone.querySelector("#table-overview")?.replaceChildren();

    return "<!DOCTYPE html>\n" + docClone.outerHTML;
}

async function saveDefaultsToHtmlFile(newDefaults) {
    const formattedJson = JSON.stringify(newDefaults, null, 8)
        .split("\n")
        .map((line, i) => (i === 0 ? line : "    " + line))
        .join("\n");

    const scriptRegex = new RegExp(
        '(<script\\s+id="default-chip-data"\\s+type="application\\/json">)[\\s\\S]*?(<\\/script>)'
    );

    if ("showSaveFilePicker" in window) {
        try {
            if (!htmlFileHandle) {
                htmlFileHandle = await window.showSaveFilePicker({
                    id: "poker-tournament-html",
                    suggestedName: currentFileName,
                    types: [{
                        description: "HTML-Datei",
                        accept: { "text/html": [".html", ".htm"] }
                    }]
                });
            }

            let updatedHtml = null;

            // Falls eine bestehende HTML-Datei überschrieben wird, deren Originaltext direkt lesen
            try {
                const existingFile = await htmlFileHandle.getFile();
                if (existingFile.size > 0) {
                    const existingText = await existingFile.text();
                    if (scriptRegex.test(existingText)) {
                        updatedHtml = existingText.replace(
                            scriptRegex,
                            `$1\n    ${formattedJson}\n    $2`
                        );
                    }
                }
            } catch {
                // Neue Datei oder noch kein Lesezugriff -> DOM-Snapshot nutzen
            }

            if (!updatedHtml) {
                updatedHtml = buildCleanDomSnapshot(newDefaults);
            }

            const writable = await htmlFileHandle.createWritable();
            await writable.write(updatedHtml);
            await writable.close();
        } catch (error) {
            if (error.name === "AbortError") {
                return false;
            }
            console.error("Fehler bei showSaveFilePicker:", error);
            htmlFileHandle = null;
            await customAlert(
                "Die Datei konnte nicht gespeichert werden: " + error.message,
                "Speichern fehlgeschlagen"
            );
            return false;
        }
    } else {
        // Fallback für Firefox / Safari
        const updatedHtml = buildCleanDomSnapshot(newDefaults);
        const blob = new Blob([updatedHtml], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = currentFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    // Aktuelles DOM und laufende Sitzung synchronisieren
    const dataScript = document.getElementById("default-chip-data");
    if (dataScript) {
        dataScript.textContent = `\n    ${formattedJson}\n    `;
    }
    defaultChipDistribution = structuredClone(newDefaults);

    showSettingsMessage(`Standard-Chipverteilung in ${currentFileName} gespeichert.`);
    return true;
}

function renderLevelStepper() {
    const track = document.getElementById("level-track");
    const previousButton = document.getElementById("previous-level");
    const nextButton = document.getElementById("next-level");
    const phases = getLevelPhases();
    const totalLevels = blindsStructure?.levels.length ?? 0;
    const phaseIndex = getCurrentPhaseIndex(phases);
    const previousPhase = Number(track.dataset.currentPhase);
    const signature = phases.map(phase => `${phase.level}:${Number(phase.isBreak)}`).join(",");
    const rebuild = track.dataset.phaseSignature !== signature;

    previousButton.disabled = phaseIndex <= 0;
    nextButton.disabled = phaseIndex < 0 || phaseIndex >= phases.length - 1;
    levelDisplay.textContent = totalLevels ? `Level ${currentLevel} / ${totalLevels}` : "Level –";

    if (rebuild) {
        const fragment = document.createDocumentFragment();
        phases.forEach((phase, index) => {
            if (index > 0) {
                const connector = document.createElement("div");
                connector.className = "level-connector";
                connector.dataset.phase = index;
                fragment.appendChild(connector);
            }
            const step = document.createElement("button");
            step.type = "button";
            step.className = "level-step";
            step.classList.toggle("pause-step", phase.isBreak);
            step.dataset.phase = index;
            step.dataset.level = phase.level;
            step.dataset.break = String(phase.isBreak);
            fragment.appendChild(step);
        });
        track.replaceChildren(fragment);
        track.dataset.phaseSignature = signature;
    }

    const levelChanged = Number.isInteger(previousPhase) && previousPhase !== phaseIndex && !rebuild;
    const animate = levelChanged && track.getClientRects().length > 0;
    const forward = phaseIndex > previousPhase;
    const stagger = animate ? Math.min(Math.abs(phaseIndex - previousPhase) - 1, 4) : 0;

    track.querySelectorAll(".level-step").forEach(step => {
        const index = Number(step.dataset.phase);
        const phase = phases[index];
        const active = index === phaseIndex;
        const completed = index < phaseIndex;
        step.classList.toggle("active", active);
        step.classList.toggle("completed", completed);
        step.classList.remove("pause-expired");
        if (!active || levelChanged) step.classList.remove("level-impact");

        const structure = blindsStructure.levels[phase.level - 1];
        step.textContent = phase.isBreak ? "Ⅱ" : completed ? "✓" : phase.level;
        step.title = phase.isBreak
            ? `Pause nach Level ${phase.level}: ${structure.breakDuration ?? blindsStructure.defaultBreakDuration ?? 10} min`
            : `Level ${phase.level}: ${structure.smallBlind} / ${structure.bigBlind}`;
        step.setAttribute("aria-label", step.title);
        if (active) {
            step.setAttribute("aria-current", "step");
            if (animate) {
                step.style.setProperty("--flow-order", stagger);
                void step.offsetWidth;
                step.classList.add("level-impact");
            }
        } else {
            step.removeAttribute("aria-current");
            step.style.removeProperty("--flow-order");
        }
    });

    track.querySelectorAll(".level-connector").forEach(connector => {
        const index = Number(connector.dataset.phase);
        const completed = index <= phaseIndex;
        const changed = connector.classList.contains("completed") !== completed;
        const order = forward ? index - previousPhase - 1 : previousPhase - index;
        connector.style.setProperty("--flow-order", animate && changed ? Math.max(0, Math.min(order, 4)) : 0);
        connector.classList.toggle("completed", completed);
    });

    track.dataset.currentLevel = currentLevel;
    track.dataset.currentPhase = phaseIndex;
    syncPauseMarker();

    const activeStep = track.querySelector(".level-step.active");
    if (activeStep && track.clientWidth > 0) {
        track.scrollTo({
            left: activeStep.getBoundingClientRect().left - track.getBoundingClientRect().left
                + track.scrollLeft - track.clientWidth / 2 + activeStep.offsetWidth / 2
        });
    }
    return animate;
}

function syncPauseMarker() {
    const track = document.getElementById("level-track");
    track.classList.toggle("pause-running", inBreak && interval !== null);
    const active = track.querySelector(".pause-step.active");
    if (active) active.classList.toggle("pause-expired", inBreak && remaining === 0);
}

function changeLevel(level, isBreak = false) {
    if (!blindsStructure || !Number.isInteger(level) || level < 1 || level > blindsStructure.levels.length) return;
    if (isBreak && !blindsStructure.levels[level - 1].breakAfter) return;
    if (level === currentLevel && isBreak === inBreak) return;

    pauseClock();
    inBreak = isBreak;
    currentLevel = level;
    updateblindsstuff();
}

function navigateLevel(direction) {
    const phases = getLevelPhases();
    const phase = phases[getCurrentPhaseIndex(phases) + direction];
    if (phase) changeLevel(phase.level, phase.isBreak);
}

/*TURNIER-SOUNDS (3B Level-Up & 3C Pause) */
let tournamentAudioCtx = null;
// Toggle-Status speichern & beim Aktivieren kurze Hörprobe abspielen

function getTournamentAudioContext() {
    if (!tournamentAudioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) tournamentAudioCtx = new AudioCtx();
    }
    if (tournamentAudioCtx?.state === "suspended") {
        tournamentAudioCtx.resume();
    }
    return tournamentAudioCtx;
}

function playTone(ctx, { freq, type = "sine", start = 0, duration = 0.3, gain = 0.3, attack = 0.012 }) {
    const now = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), now + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
}

// 3B. Heller Dur-Dreiklang (Level-Up)
function playLevelUpSound() {
    const soundCheckbox = document.getElementById("toggle-sound");
    if (soundCheckbox && !soundCheckbox.checked) return;

    const ctx = getTournamentAudioContext();
    if (!ctx) return;

    [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
        playTone(ctx, { freq, type: "sine", start: i * 0.09, duration: 0.65, gain: 0.32 });
    });
}

// 3C. Tiefer Pausen-Gong (Pause)
function playBreakSound() {
    const soundCheckbox = document.getElementById("toggle-sound");
    if (soundCheckbox && !soundCheckbox.checked) return;

    const ctx = getTournamentAudioContext();
    if (!ctx) return;

    playTone(ctx, { freq: 196.0, type: "sine", start: 0, duration: 1.9, gain: 0.55, attack: 0.02 });
    playTone(ctx, { freq: 392.0, type: "sine", start: 0, duration: 1.1, gain: 0.14, attack: 0.015 });
}

document.addEventListener("keydown", event => {
    if (event.repeat) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;

    if (event.code === "Space" && currentView === "blinds") {
        event.preventDefault();
        if (interval === null) startClock();
        else pauseClock();
    } else if (event.key === "Delete" && (currentView === "tables" || currentView === "blinds")) {
        event.preventDefault();
        removesmallesttable();
    }
});

// Pfeiltasten wechseln zwischen den Turnieransichten, nicht die Panelbreite.
document.addEventListener("keydown", event => {
    let adkey = false;
    if (event.defaultPrevented) return;
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (!document.getElementById("shuffle-overlay").hidden) return;

    if (event.key === "Escape" && currentView === "settings") {
        event.preventDefault();
        switchView(previousTournamentView);
        return;
    }

    if (event.target.closest("input, textarea, select, [contenteditable]")) return;

    if (event.key === "a" || event.key === "d") {
        event.preventDefault();
        adkey = true;
    } else if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();

    const viewOrder = ["blinds", "tables", "settings"];
    const currentIndex = viewOrder.indexOf(currentView);
    let direction = 0;

    if (adkey) {
        direction = event.key === "d" ? 1 : -1;
    } else {
        direction = event.key === "ArrowRight" ? 1 : -1;
    }

    const nextIndex =
        (currentIndex + direction + viewOrder.length) % viewOrder.length;

    switchView(viewOrder[nextIndex]);
});

document.getElementById("previous-level")
    .addEventListener("click", () => {
        navigateLevel(-1);
    });

document.getElementById("next-level")
    .addEventListener("click", () => {
        navigateLevel(1);
    });

document.getElementById("level-track")
    .addEventListener("click", event => {
        const step = event.target.closest(".level-step");

        if (!step) return;

        changeLevel(Number(step.dataset.level), step.dataset.break === "true");
    });


if (selectedLogo === "custom" && !customLogo) {
    selectedLogo = "default";
}

document.addEventListener("click", () => {
    window.addEventListener("beforeunload", event => {
        if (!tournament) return;

        event.preventDefault();
        event.returnValue = true;
    });
}, { once: true });

function renderLogoPattern(panel) {
    let pattern = panel.querySelector(":scope > .logo-pattern");

    if (!pattern) {
        pattern = document.createElement("div");
        pattern.className = "logo-pattern";
        pattern.setAttribute("aria-hidden", "true");
        panel.prepend(pattern);
    }

    const styles = getComputedStyle(panel);

    const size = parseFloat(styles.getPropertyValue("--logo-size"));
    const gap = parseFloat(styles.getPropertyValue("--logo-gap"));
    const spacing = size + gap;

    const rect = pattern.getBoundingClientRect();

    const startCol = Math.floor(rect.left / spacing) - 2;
    const endCol = Math.ceil(rect.right / spacing) + 2;

    const startRow = Math.floor(rect.top / spacing) - 2;
    const endRow = Math.ceil(rect.bottom / spacing) + 2;

    const fragment = document.createDocumentFragment();

    for (let row = startRow; row < endRow; row++) {
        for (let col = startCol; col < endCol; col++) {
            const logo = document.createElement("div");

            logo.className = "logo-pattern-item";

            const offset = row % 2 !== 0 ? spacing / 2 : 0;

            logo.style.left = `${col * spacing + offset - rect.left}px`;
            logo.style.top = `${row * spacing - rect.top}px`;

            fragment.appendChild(logo);
        }
    }

    pattern.replaceChildren(fragment);
}

const logoPatternPanels = document.querySelectorAll(
    ".left-side, .right-side, #table-overview"
);

const logoPatternObserver = new ResizeObserver(entries => {
    for (const entry of entries) {
        if (entry.target.getClientRects().length > 0) {
            renderLogoPattern(entry.target);
        }
    }
});

logoPatternPanels.forEach(panel => {
    logoPatternObserver.observe(panel);
});

function setLogo(src) {
    if (logoPreview) {
        logoPreview.hidden = !src;

        if (src) {
            logoPreview.src = src;
        } else {
            logoPreview.removeAttribute("src");
        }
    }

    document.documentElement.style.setProperty(
        "--tournament-logo",
        src ? `url("${src}")` : "none"
    );
}
function renderLogoSelection() {
    const customOption = logoSelect.querySelector('[value="custom"]');

    customOption.hidden = !customLogo;
    customOption.textContent = customLogoName || "Eigenes Logo";

    logoSelect.value = selectedLogo;

    switch (selectedLogo) {
        case "none":
            setLogo(null);
            break;

        case "custom":
            setLogo(customLogo || defaultLogo);
            break;

        default:
            setLogo(defaultLogo);
    }
}

logoSelect.addEventListener("change", () => {
    if (logoSelect.value === "fromPC") {
        logoFile.value = "";
        logoFile.click();
        logoSelect.value = selectedLogo;
        return;
    }

    selectedLogo = logoSelect.value;

    setStorage("selected-logo", selectedLogo);

    renderLogoSelection();
});

logoFile.addEventListener("change", () => {
    const file = logoFile.files[0];

    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        customLogo = reader.result;
        customLogoName = file.name;
        selectedLogo = "custom";

        try {
            setStorage("tournament-logo", customLogo);
            setStorage("tournament-logo-name", customLogoName);
            setStorage("selected-logo", selectedLogo);
        } catch (error) {
            console.error("Logo konnte nicht gespeichert werden:", error);
        }

        renderLogoSelection();
    };

    reader.readAsDataURL(file);
});


// Logo beim Seitenaufruf laden
renderLogoSelection();



navButtons.forEach(button => {
    button.addEventListener("click", () => switchView(button.dataset.view));
});

document.getElementById("add-participants-button")
    .addEventListener("click", () => switchView("settings"));

document.getElementById("table-overview-add-participants")
    .addEventListener("click", () => switchView("settings"));

// für die Console:
function setShuffleSpeed(speed) {
    document.documentElement.style.setProperty("--shuffle-speed", speed);
    return;
}

function createPokerTable(table, players, maxSeats) {
    const tableElement = document.createElement("div");
    tableElement.className = "poker-table";

    // Tischmitte
    const center = document.createElement("div");
    center.className = "poker-table-center";

    const title = document.createElement("div");
    title.className = "poker-table-title";
    title.textContent = `Tisch ${table}`;

    const count = document.createElement("div");
    count.className = "poker-table-count";
    count.textContent = `${players.length} / ${maxSeats} Spieler`;

    const progress = document.createElement("progress");
    progress.className = "poker-table-progress";
    progress.max = maxSeats;
    progress.value = players.length;

    center.append(title, count, progress);
    tableElement.appendChild(center);

    // Sitzplätze erstellen
    for (let seat = 1; seat <= maxSeats; seat++) {
        const player = players.find(player => player.seat === seat);

        const seatElement = createPokerSeat(seat, player, maxSeats);

        tableElement.appendChild(seatElement);
    }

    return tableElement;
}

// Kleine Hintergrundlogos ein- und ausschalten
const smallLogos = document.getElementById("small-logos");
const soundToggle = document.getElementById("toggle-sound");

function updateTutorialButtons() {
    document.body.classList.toggle(
        "hide-small-logos",
        !smallLogos.checked
    );
    document.body.classList.toggle(
        "hide-sound-toggle",
        !soundToggle.checked
    );

    setStorage("small-logos", String(smallLogos.checked));
    setStorage("tournament-sound", String(soundToggle.checked));
}

// Gespeicherte Einstellung laden (Standard: aktiviert)
smallLogos.checked = getStorage("small-logos") !== "false";
soundToggle.checked = getStorage("tournament-sound") !== "false";

smallLogos.addEventListener("change", updateTutorialButtons);
soundToggle.addEventListener("change", updateTutorialButtons);

updateTutorialButtons();

function createPokerSeat(seat, player, maxSeats) {
    const seatElement = document.createElement("div");

    seatElement.className = "poker-seat";
    seatElement.dataset.seat = seat;
    seatElement.classList.toggle("free", !player);

    // Sitzplatzposition berechnen
    const angle = -Math.PI / 2 + (seat - 1) * 2 * Math.PI / maxSeats;

    const x = 50 + 36 * Math.cos(angle);
    const y = 50 + 38 * Math.sin(angle);

    seatElement.style.left = `${x}%`;
    seatElement.style.top = `${y}%`;

    // Sitzplatznummer
    const number = document.createElement("span");
    number.className = "poker-seat-number";
    number.textContent = seat;

    // Spieler
    const playerContainer = document.createElement("div");
    playerContainer.className = "poker-seat-player";

    const status = document.createElement("span");
    status.className = "poker-seat-status";

    const name = document.createElement("span");
    name.className = "poker-seat-player-name";
    name.textContent = player ? player.name : "Frei";
    name.title = name.textContent;

    if (player?.dealer) {
        name.classList.add("player-dealer");
    }

    if (player) {
        seatElement.dataset.playerId = player.id;
    }

    playerContainer.append(status, name);
    seatElement.append(number, playerContainer);

    return seatElement;
}

function renderTableOverview() {
    console.log("Rendering table overview...");
    const overview = document.getElementById("table-overview");

    overview.replaceChildren();

    const emptyState = document.getElementById("table-overview-empty");
    const summary = document.getElementById("table-page-summary");
    const activePlayers = tournament?.players.filter(player => player.alive) ?? [];
    const maxSeats = tournament?.maxSeats;
    const tables = [...new Set(
        activePlayers.map(player => player.table)
    )].sort((a, b) => a - b);

    const tableCount = tables.length;

    const columns = tableCount <= 1 ? 1
        : tableCount <= 4 ? 2
            : 3;

    const rows = Math.max(1, Math.ceil(tableCount / columns));
    overview.dataset.tableCount = tables.length;

    overview.style.setProperty("--table-columns", columns);
    overview.style.setProperty("--table-rows", rows);


    const hasTables = tableCount > 0 && Number.isInteger(maxSeats) && maxSeats > 0;
    overview.hidden = !hasTables;
    emptyState.hidden = hasTables;
    reseatOverviewButton.hidden = !hasTables;
    summary.textContent = hasTables
        ? `${activePlayers.length} / ${tournament.players.length} Spieler · ${tables.length} ${tables.length === 1 ? "Tisch" : "Tische"}`
        : "";

    if (!hasTables) return;

    // Jeden Tisch rendern
    for (const table of tables) {
        const players = activePlayers.filter(player => player.table === table);

        overview.appendChild(createPokerTable(table, players, maxSeats));
    }
}

function showCustomDialog(message, options = {}) {
    const {
        title = "Hinweis",
        type = "alert",
        confirmText = "Verstanden",
        cancelText = "Abbrechen"
    } = options;

    const dialog = document.getElementById("custom-dialog");
    const confirmButton = document.getElementById("custom-dialog-confirm");
    const cancelButton = document.getElementById("custom-dialog-cancel");

    dialog.dataset.type = type;

    document.getElementById("custom-dialog-title").textContent = title;
    document.getElementById("custom-dialog-message").textContent = message;

    confirmButton.textContent = confirmText;
    cancelButton.textContent = cancelText;

    cancelButton.hidden = type !== "confirm";

    return new Promise(resolve => {
        dialog.returnValue = "";

        function handleKeydown(event) {
            if (event.key === "Enter") {
                event.preventDefault();

                if (!event.repeat) confirmButton.click();
            }
        }

        dialog.addEventListener("keydown", handleKeydown);

        dialog.addEventListener("close", () => {
            dialog.removeEventListener("keydown", handleKeydown);

            resolve(dialog.returnValue === "confirm");
        }, { once: true });

        dialog.showModal();

        if (type === "confirm") {
            cancelButton.focus();
        } else {
            confirmButton.focus();
        }
    });
}

function customAlert(message, title = "Hinweis") {
    return showCustomDialog(message, {
        title,
        type: "alert",
        confirmText: "Verstanden"
    });
}

function customConfirm(message, title = "Bestätigung", confirmText = "Bestätigen") {
    return showCustomDialog(message, {
        title,
        type: "confirm",
        confirmText
    });
}

async function removesmallesttable() {
    if (!tournament) {
        if (await customConfirm(
            "Du musst zunächst ein Turnier erstellen. Möchtest du die Turniereinstellungen öffnen?",
            "Kein Turnier vorhanden",
            "Einstellungen öffnen"
        )) {
            switchView("settings");
        }
        return false;
    }

    console.log("Reseating players...2");
    let smallestCount = Infinity;
    let smallestTable = [];
    const tableMap = new Map();

    // Aktive Spieler pro Tisch zählen
    for (const player of tournament.players) {
        if (!player.alive) continue;

        tableMap.set(
            player.table,
            (tableMap.get(player.table) ?? 0) + 1
        );
    }

    // Prüfen, ob ein Tisch aufgelöst werden kann (nicht bei nur einem)
    if (tableMap.size <= 1) {
        await customAlert(
            "Es gibt nur noch den Finaltable.",
            "Tischauflösung nicht möglich"
        );

        return false;
    }

    const tablecounts = Array.from(tableMap, ([table, count]) => ({ table, count }));

    tablecounts.forEach(table => {
        if (table.count < smallestCount) {
            smallestCount = table.count;
            smallestTable = [table.table];
        } else if (table.count === smallestCount) {
            smallestTable.push(table.table);
        }
    });
    // Bei Gleichstand zufälligen Tisch auflösen
    const tabletodelete = smallestTable[Math.floor(Math.random() * smallestTable.length)];

    // Spieler des aufzulösenden Tisches
    const playerstomove = tournament.players.filter(player => player.alive && player.table === tabletodelete);

    // Verbleibende Tische        
    const remainingTables = tablecounts.filter(table => table.table !== tabletodelete);

    // Neue Tischverteilung vorberechnen
    const moves = planTableRemoval(playerstomove, remainingTables);

    // Prüfen, ob genügend freie Sitzplätze vorhanden sind
    if (moves === null) {
        await customAlert(
            "Es stehen nicht genügend freie Sitzplätze zur Verfügung. \n Es müssen zuerst weitere Spieler eliminiert werden, bevor ein Tisch aufgelöst werden kann.",
            "Nicht genug freie Sitzplätze"
        );
        return false;
    }

    // Animierte Vorschau und Bestätigung
    if (!await confirmRemoveTable(
        tabletodelete,
        playerstomove,
        remainingTables,
        moves
    )) {
        return false;
    }

    document.getElementById("remove-table-message-2").textContent = "";

    // Erst jetzt die tatsächliche Tischverteilung anwenden
    for (const move of moves) {
        move.player.table = move.table;
        move.player.seat = move.seat;
    }

    // Spielertabelle aktualisieren
    renderPlayerRanking(tournament.players);

    return true;
}

reseatButton.addEventListener("click", () => { removesmallesttable(); });
reseatOverviewButton.addEventListener("click", () => { removesmallesttable(); });

function getFreeSeats(table, maxSeats) {
    const occupiedSeats = new Set();
    const freeSeats = [];

    // Belegte Sitzplätze ermitteln
    for (const player of tournament.players) {
        if (player.alive && player.table === table) {
            occupiedSeats.add(player.seat);
        }
    }

    // Alle Sitzplätze auf Verfügbarkeit prüfen
    for (let seat = 1; seat <= maxSeats; seat++) {
        if (!occupiedSeats.has(seat)) {
            freeSeats.push(seat);
        }
    }

    return freeSeats;
}

function planTableRemoval(playerstomove, remainingTables) {
    const tables = remainingTables.map(table => ({
        ...table,
        freeSeats: getFreeSeats(table.table, tournament.maxSeats)
    }));

    const moves = [];

    for (const player of playerstomove) {
        const availableTables = tables.filter(table =>
            table.freeSeats.length > 0
        );

        if (availableTables.length === 0) {
            return null;
        }

        const smallestCount = Math.min(
            ...availableTables.map(table => table.count)
        );
        const equallySmallTables = availableTables.filter(table =>
            table.count === smallestCount
        );
        const targetTable = equallySmallTables[
            Math.floor(Math.random() * equallySmallTables.length)
        ];

        moves.push({
            player,
            table: targetTable.table,
            seat: targetTable.freeSeats.shift()
        });

        targetTable.count++;
    }

    return moves;
}

function confirmRemoveTable(tabletodelete, playerstomove, remainingTables, moves) {
    const dialog = document.getElementById("remove-table-dialog");
    const message = document.getElementById("remove-table-message");
    const message2 = document.getElementById("remove-table-message-2");
    const confirmButton = document.getElementById("confirm-remove-table");
    const cancelButton = document.getElementById("cancel-remove-table");

    const playersContainer = document.getElementById("remove-table-players");
    const tablesContainer = document.getElementById("remove-table-remaining");

    const playerElements = new Map();
    const tableElements = new Map();

    let preview = false;

    // Dialog zurücksetzen
    confirmButton.textContent = "Tisch auflösen";
    cancelButton.textContent = "Abbrechen";



    message.textContent =
        `Soll Tisch ${tabletodelete} aufgelöst und sollen seine Spieler auf die verbleibenden Tische verteilt werden?`;

    document.getElementById("remove-table-number").textContent =
        tabletodelete;

    document.getElementById("remove-table-player-count").textContent =
        playerstomove.length;

    document.getElementById("remove-table-remaining-count").textContent =
        remainingTables.length;

    // Betroffene Spieler anzeigen
    playersContainer.replaceChildren();

    for (const player of playerstomove) {
        const playerElement = document.createElement("span");

        playerElement.className = "remove-table-player";
        playerElement.textContent = player.name;

        if (player.dealer) {
            playerElement.classList.add("player-dealer");
        }

        playersContainer.appendChild(playerElement);

        playerElements.set(player.id, playerElement);
    }

    // Verbleibende Tische anzeigen
    tablesContainer.replaceChildren();

    for (const table of remainingTables) {
        const row = document.createElement("div");
        row.className = "remove-table-row";

        const header = document.createElement("div");
        header.className = "remove-table-row-header";

        const name = document.createElement("span");
        name.textContent = `Tisch ${table.table}`;

        const count = document.createElement("span");
        count.textContent = `${table.count} Spieler`;

        const players = document.createElement("div");
        players.className = "remove-table-row-players";

        header.append(name, count);
        row.append(header, players);

        tablesContainer.appendChild(row);

        tableElements.set(table.table, {
            row,
            count,
            players,
            playerCount: table.count
        });
    }

    // Auf Entscheidung des Nutzers warten
    return new Promise(resolve => {
        dialog.returnValue = "";

        const form = dialog.querySelector("form");
        let animating = false;

        async function handleSubmit(e) {
            e.preventDefault();

            if (animating) return;

            // Abbrechen oder Vorschau verwerfen
            if (e.submitter?.value === "cancel") {
                dialog.close("cancel");
                return;
            }

            // Zweite Bestätigung: Änderungen übernehmen
            if (preview) {
                dialog.close("confirm");
                return;
            }

            // Erste Bestätigung: Animation starten
            animating = true;
            confirmButton.disabled = true;
            cancelButton.disabled = true;

            message2.textContent = "Spieler werden neu verteilt …";

            try {
                for (const move of moves) {
                    const playerElement = playerElements.get(move.player.id);
                    const targetTable = tableElements.get(move.table);

                    await animatePlayerMove(
                        playerElement,
                        targetTable.players
                    );

                    targetTable.playerCount++;

                    targetTable.count.textContent =
                        `${targetTable.playerCount} Spieler`;
                }

                preview = true;

                message2.textContent =
                    "";

                confirmButton.textContent = "Übernehmen";
                cancelButton.textContent = "Abbrechen";
            } catch (error) {
                console.error(error);
                dialog.close("cancel");
            } finally {
                animating = false;
                confirmButton.disabled = false;
                cancelButton.disabled = false;

                if (dialog.open) {
                    confirmButton.focus();
                }
            }
        }

        // Während der Animation Esc blockieren
        function handleCancel(e) {
            if (animating) {
                e.preventDefault();
            }
        }

        function handleKeydown(event) {
            if (!dialog.open || event.key !== "Enter") return;

            event.preventDefault();

            if (event.repeat || animating || confirmButton.disabled) return;

            confirmButton.click();
        }

        form.addEventListener("submit", handleSubmit);
        dialog.addEventListener("cancel", handleCancel);
        document.addEventListener("keydown", handleKeydown);

        dialog.addEventListener("close", () => {
            form.removeEventListener("submit", handleSubmit);
            dialog.removeEventListener("cancel", handleCancel);
            document.removeEventListener("keydown", handleKeydown);

            resolve(dialog.returnValue === "confirm");
        }, { once: true });

        dialog.showModal();
        confirmButton.focus();
    });
}


async function animatePlayerMove(playerElement, targetContainer) {
    const animationDuration = 600;

    // Ursprüngliche Position
    const first = playerElement.getBoundingClientRect();

    // Element in den neuen Container verschieben
    targetContainer.appendChild(playerElement);

    playerElement.classList.add("player-reseated");

    // Neue Position
    const last = playerElement.getBoundingClientRect();

    // Positionsunterschied berechnen
    const deltaX = first.left - last.left;
    const deltaY = first.top - last.top;

    // Bewegung animieren
    const animation = playerElement.animate([
        {
            transform: `translate(${deltaX}px, ${deltaY}px)`,
            opacity: 0.8
        },
        {
            transform: "translate(0, 0)",
            opacity: 1
        }
    ], {
        duration: animationDuration,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)"
    });

    await animation.finished;
}

async function ApplySettings(event) {
    event.preventDefault();

    const name = tournamentName.value.trim();
    const names = readParticipants();
    const tableCount = Number(tableCountInput.value);
    const maxSeats = Number(document.getElementById("max-seats").value);
    const balancedTables = document.getElementById("balanced-tables").checked;

    if (names.length > tableCount * maxSeats) {
        await customAlert(
            "Es stehen nicht genügend Sitzplätze zur Verfügung. (Maximal " + (tableCount * maxSeats) + " Spieler bei " + tableCount + " Tischen mit je " + maxSeats + " Sitzplätzen.)",
            "Nicht genug Sitzpläze"
        );
        document.getElementById("table-count").focus();
        document.getElementById("table-count").select();
        return false;
    }

    const players = names.map((name, index) => ({
        id: index + 1,
        name: name.replace(/\*$/, "").trim(),
        dealer: name.endsWith("*"),
        table: null,
        seat: null,
        place: null,
        alive: true
    }));

    const dealersvstables = players.filter(player => player.dealer).length - tableCount;

    if (dealersvstables < 0) {
        await customAlert(
            "Es stehen nicht genügend Dealer zur Verfügung. \n Mindestens "
            + (Math.abs(dealersvstables) === 1 ? "weiterer Dealer wird" : "weitere Dealer werden")
            + " benötigt.",
            "Nicht genug Dealer"
        );
        document.getElementById("participant-names").focus();
        return false;
    }

    // Eingaben überprüfen
    if (!name) {
        tournamentMessage.textContent = "Bitte einen Turniernamen eingeben.";
        return;
    }
    if (names.length < 2) {
        tournamentMessage.textContent = "Mindestens zwei Teilnehmer erforderlich.";
        return;
    }
    if (!Number.isInteger(tableCount) || tableCount < 1 || tableCount > names.length) {
        tournamentMessage.textContent = "Ungültige Anzahl an Tischen.";
        return;
    }

    if (!await customConfirm(
        "Es werden alle Teilnehmer und Tischzuweisungen zurückgesetzt. " +
        "Ebenso wird die neue Blindstruktur angewendet. Fortfahren?")) {
        return false;
    }

    // Turnierobjekt erzeugen
    tournament = {
        name: name,
        tableCount: tableCount,
        players: randomizePlayers(names, tableCount, players),
        active_players: names.length,
        maxSeats: maxSeats,
        balancedTables: balancedTables,
        elapsedMs: 0,
        clockStartedAt: interval !== null ? performance.now() : null,
        result: null
    };

    clearWinnerOverlay();
    toggle.disabled = remaining <= 0;

    // Turniername aktualisieren
    tournamentTitle.textContent = tournament.name;
    document.title = tournament.name;

    // Player Ranking aktualisieren
    renderPlayerRanking(tournament.players);

    showSettingsMessage("Teilnehmer erfolgreich verteilt.", true);

    //playerCount.textContent = `${tournament.active_players} / ${tournament.players.length}`;

    showShuffleAnimation();

    setTimeout(() => {
        // Bestehende Sitzplatzverteilung
        // Turnier initialisieren
        // Spielertabelle rendern
        // Zur Turnierübersicht wechseln

        hideShuffleAnimation();
    }, shuffleduration - 700);

    switchView("blinds");
}

function showSettingsMessage(message, Short = false) {
    settingsMessage.classList.remove("animated");
    settingsMessage.textContent = message;
    settingsMessage.style.setProperty("--message-delay", Short ? "1s" : "5s");

    void settingsMessage.offsetWidth;
    settingsMessage.classList.add("animated");
}

settingsMessage.addEventListener("animationend", event => {
    if (event.animationName !== "fadeOut") return;

    settingsMessage.textContent = "";
    settingsMessage.classList.remove("animated");
});

function readParticipants() {
    return participantNames.value
        .split("\n")
        .map(name => name.trim())
        .filter(name => name !== "");
}

function updateParticipantCount() {
    const count = readParticipants().length;
    document.getElementById("participant-count").textContent = `${count} Teilnehmer`;
    if (typeof syncChipCalculatorPlayers === "function") {
        syncChipCalculatorPlayers();
    }
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(
            Math.random() * (i + 1)
        );
        const temp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = temp;
    }
    return shuffled;
}

function randomizePlayers(names, tableCount, players) {
    const balancedTables = document.getElementById("balanced-tables").checked;
    const maxSeats = Number(document.getElementById("max-seats").value);
    if (!Number.isInteger(tableCount) || tableCount < 1 || tableCount > names.length) {
        throw new Error("Ungültige Tischanzahl.");
    }

    const dealers = shuffleArray(players.filter(player => player.dealer));
    const regulars = shuffleArray(players.filter(player => !player.dealer));

    if (dealers.length < tableCount) {
        throw new Error(`Für ${tableCount} Tische werden mindestens ${tableCount} Dealer benötigt.`);
    }

    // Zunächst einen Dealer pro Tisch, anschließend die übrigen Spieler
    const shuffled = [
        ...dealers.slice(0, tableCount),
        ...shuffleArray([
            ...dealers.slice(tableCount),
            ...regulars
        ])
    ];

    if (!balancedTables) {
        // Tische nacheinander auffüllen
        return shuffled.map((player, index) => ({
            ...player,
            table: Math.floor(index / maxSeats) + 1,
            seat: (index % maxSeats) + 1
        }));
    } else {
        // Tische gleichmäßig füllen
        return shuffled.map((player, index) => ({
            ...player,
            table: (index % tableCount) + 1,
            seat: Math.floor(index / tableCount) + 1
        }));
    }
}

function eliminatePlayer(player) {
    if (!player.alive) return;

    const activeCount = tournament.players.filter(p => p.alive).length;
    if (activeCount <= 1) return;

    player.place = activeCount;
    player.alive = false;

    tournament.active_players = activeCount - 1;

    // Letzten verbleibenden Spieler als Gewinner markieren
    if (tournament.active_players === 1) {
        const winner = tournament.players.find(p => p.alive);
        winner.place = 1;
    }
}

function reactivatePlayer(player) {
    if (player.alive) return;

    const previousPlace = player.place;

    tournament.players.forEach(p => {
        if (!p.alive && p.place < previousPlace) {
            p.place++;
        }

        if (p.alive) {
            p.place = null;
        }
    });

    player.alive = true;
    player.place = null;

    tournament.active_players = tournament.players.filter(p => p.alive).length;
}

function sortEliminatedPlayers() {
    const eliminatedRanking = document.getElementById("eliminated-players");
    const rows = [...eliminatedRanking.rows];

    rows.sort((a, b) =>
        Number(a.cells[0].textContent) - Number(b.cells[0].textContent)
    );

    rows.forEach(row => eliminatedRanking.appendChild(row));
}

/* EVENT LISTENER PLAYERS */

participantNames.addEventListener(
    "input",
    updateParticipantCount
);

tournamentForm.addEventListener(
    "submit",
    ApplySettings
);

updateParticipantCount();

/* Ende der Spieler-Logik */

/* BLINDSTRUKTUR ANWENDEN */
function pushBlindStructure(structure) {
    pauseClock();

    blindsStructure = structuredClone(structure);
    inBreak = false;
    currentLevel = 1;

    document.getElementById("display-starting-stack").textContent =
        blindsStructure.startingStack.toLocaleString("de-DE");

    // Level-Stepper zurücksetzen
    const track = document.getElementById("level-track");

    track.replaceChildren();
    delete track.dataset.currentLevel;
    delete track.dataset.currentPhase;
    delete track.dataset.phaseSignature;

    updateblindsstuff();

    showSettingsMessage("Blindstruktur angewendet.");
}

function renderClock() {
    const seconds = Math.ceil(remaining / 1000);
    const minutes = Math.floor(seconds / 60);
    timer.textContent = String(minutes).padStart(2, "0") + ":" +
        String(seconds % 60).padStart(2, "0");

    progress.max = duration;
    progress.value = remaining;
    if (!inBreak && !document.getElementById("toggle-auto-advance").checked) {
        if (remaining <= duration / 10 && duration > 0) {
            progress.classList.add("warning");
            timer.classList.add("warning");
        } else {
            progress.classList.remove("warning");
            timer.classList.remove("warning");
        }
    } else {
        progress.classList.remove("warning");
        timer.classList.remove("warning");
    }
    syncPauseMarker();
}

function pauseClock() {
    if (interval !== null) {
        const now = performance.now();

        // Nur tatsächlich laufende Timerzeit zählen; Pausen und Sprünge nicht.
        if (tournament && tournament.clockStartedAt != null) {
            tournament.elapsedMs += Math.max(0, Math.min(now, deadline) - tournament.clockStartedAt);
            tournament.clockStartedAt = null;
        }

        remaining = Math.max(0, deadline - now);
        clearInterval(interval);
        interval = null;
    }
    toggle.textContent = remaining === 0 ? "Abgelaufen" : "Start";
    toggle.disabled = remaining === 0 || Boolean(tournament?.result);
    renderClock();
}

function tick() {
    remaining = Math.max(0, deadline - performance.now());
    if (remaining === 0) {
        pauseClock();
        nextlevel();
    } else {
        renderClock();
    }
}

function nextlevel() {
    if (!blindsStructure) return;

    const level = blindsStructure.levels[currentLevel - 1];
    if (!inBreak && level.breakAfter) {
        inBreak = true;
    } else {
        if (currentLevel >= blindsStructure.levels.length) return;
        inBreak = false;
        currentLevel++;
    }

    updateblindsstuff();
    inBreak ? playBreakSound() : playLevelUpSound();

    if (document.getElementById("toggle-auto-advance").checked) {
        startClock();
    }
}

function updateblindsstuff() {
    const level = blindsStructure.levels[currentLevel - 1];

    document.getElementById("current-blinds").textContent = inBreak ? "Spielpause" : "Aktuelle Blinds";
    timer.closest(".clock").classList.toggle("break-active", inBreak);
    smallBlind.textContent = inBreak ? "–" : level.smallBlind;
    bigBlind.textContent = inBreak ? "–" : level.bigBlind;

    if (!inBreak && level.ante > 0) {
        ante.textContent = level.ante;
        ante.parentElement.style.display = "block";
    } else {
        ante.parentElement.style.display = "none";
    }

    if (tournament) {
        updateAverageStack();
    }

    if (currentLevel < blindsStructure.levels.length) {
        const nextlevel = blindsStructure.levels[currentLevel];

        nextBlinds.textContent =
            `${nextlevel.smallBlind} / ${nextlevel.bigBlind}`;
    } else {
        nextBlinds.textContent = "– / –";
    }

    duration = (inBreak ? (level.breakDuration ?? blindsStructure.defaultBreakDuration ?? 10) : level.duration) * 60 * 1000;

    resetClock();

    // Level-Stepper aktualisieren
    const levelChanged = renderLevelStepper();

    // Timer und Blindgruppe beim Levelwechsel animieren
    if (levelChanged) {
        const animatedElements = [
            timer,
            levelDisplay,
            document.querySelector(".blind-values"),
            ante.parentElement
        ];

        animatedElements.forEach(element => {
            element.classList.remove("level-reveal");

            void element.offsetWidth;

            element.classList.add("level-reveal");
        });
    }
}

function updateAverageStack() {
    if (!tournament || !blindsStructure) {
        return;
    } else {
        if (tournament.active_players == NaN || tournament.active_players == 0) {
            return;
        }
        const level = blindsStructure.levels[currentLevel - 1];
        const stacks = blindsStructure.startingStack * tournament.players.length / tournament.active_players;
        averageStack.textContent = stacks.toLocaleString("de-DE", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        })
            + " (" + (stacks / level.bigBlind).toLocaleString("de-DE", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            }) + " BB)";
    }
    return;
}

function startClock() {
    if (interval !== null || remaining <= 0 || tournament?.result) return;
    const now = performance.now();
    if (tournament) tournament.clockStartedAt = now;
    deadline = now + remaining;
    interval = setInterval(tick, 100);
    toggle.textContent = "Pause";
    syncPauseMarker();
}

function resetClock() {
    remaining = duration;
    toggle.textContent = "Start";
    toggle.disabled = Boolean(tournament?.result);
    progress.classList.remove("warning");
    timer.classList.remove("warning");
    renderClock();
}

toggle.addEventListener("click", () => {
    if (interval === null) startClock();
    else pauseClock();
});

document.getElementById("reset-timer").addEventListener("click", () => {
    pauseClock();
    resetClock();
});

/*    BLIND SETTINGS    */
function readBlindLevels() {
    const rows = blindLevels.querySelectorAll(".blind-level-entry");

    return [...rows].map(row => {
        const level = {};
        levelFields.forEach(field => {
            level[field] = Number(row.querySelector(`[name="${field}"]`).value);
        });
        level.breakAfter = row.querySelector('[name="breakAfter"]').checked;
        const breakValue = row.querySelector('[name="breakDuration"]').value;
        level.breakDuration = level.breakAfter && breakValue !== "" ? Number(breakValue) : null;
        return level;
    });
}

function suggestNextLevel() {
    const levels = readBlindLevels();
    const defaultDuration = Number(blindInterval.value) || 15;

    // Erstes Level
    if (levels.length === 0) {
        return {
            smallBlind: 25,
            bigBlind: 50,
            ante: 0,
            duration: defaultDuration
        };
    }

    // Nachfolgendes Level
    const last = levels[levels.length - 1];
    const smallBlind = Math.max(5, Math.round(last.smallBlind * 1.5 / 5) * 5);
    const bigBlind = smallBlind * 2;

    return {
        smallBlind: smallBlind,
        bigBlind: bigBlind,
        ante: last.ante > 0 ? bigBlind : 0,
        duration: defaultDuration
    };
}

function addBlindLevel(level = null) {
    const values = level ?? suggestNextLevel();
    const clone = blindTemplate.content.cloneNode(true);
    const row = clone.querySelector(".blind-level-entry");

    levelFields.forEach(field => {
        row.querySelector(`[name="${field}"]`).value = values[field];
    });

    const checkbox = row.querySelector('[name="breakAfter"]');
    const customDuration = row.querySelector('[name="breakDuration"]');
    const popover = row.querySelector(".break-duration-popover");
    const trigger = row.querySelector(".break-duration-trigger");

    checkbox.checked = values.breakAfter === true;
    customDuration.value = values.breakDuration ?? "";
    popover.id = `break-duration-popover-${++breakPopoverId}`;
    trigger.setAttribute("popovertarget", popover.id);
    row.querySelector(".set-break-duration").setAttribute("popovertarget", popover.id);
    row.querySelector(".close-break-popover").addEventListener("click", () => {
        customDuration.value = "";
        refreshBreakRow(row);
        updateStructureSummary();
        popover.hidePopover();
        trigger.focus();
    });
    checkbox.addEventListener("change", () => refreshBreakRow(row));
    customDuration.addEventListener("input", () => refreshBreakRow(row));
    refreshBreakRow(row);

    row.querySelector(".remove-level").addEventListener("click", () => {
        removeBlindLevel(row);
    });

    blindLevels.appendChild(clone);
    updateBlindLevels();
}

function refreshBreakRow(row) {
    const checkbox = row.querySelector('[name="breakAfter"]');
    const input = row.querySelector('[name="breakDuration"]');
    const panel = row.querySelector(".blind-break-row");
    const trigger = row.querySelector(".break-duration-trigger");

    panel.hidden = !checkbox.checked;
    input.disabled = !checkbox.checked;
    input.placeholder = breakInterval.value || "10";
    trigger.textContent = `${input.value || input.placeholder} Min. ▾`;
    trigger.title = input.value ? "Individuelle Pausendauer" : "Standardpausendauer";
    if (!checkbox.checked && row.querySelector(".break-duration-popover").matches(":popover-open")) {
        row.querySelector(".break-duration-popover").hidePopover();
    }
}

function removeBlindLevel(row) {
    if (blindLevels.children.length <= 1) return;
    row.remove();
    updateBlindLevels();
}

function updateBlindLevels() {
    const rows = blindLevels.querySelectorAll(".blind-level-entry");

    rows.forEach((row, index) => {
        row.querySelector(".blind-level-title").textContent = index + 1;
        row.querySelector(".blind-level-title").setAttribute("aria-label", `Level ${index + 1}`);
        row.querySelector(".remove-level").setAttribute("aria-label", `Level ${index + 1} entfernen`);
        row.querySelector(".remove-level").disabled = rows.length <= 1;
        row.querySelector('[name="breakAfter"]').setAttribute("aria-label", `Pause nach Level ${index + 1}`);
    });

    updateStructureSummary();
    showSettingsMessage("");
}

function updateStructureSummary() {
    const levels = readBlindLevels();
    const breakCount = levels.filter(level => level.breakAfter).length;
    const totalMinutes = levels.reduce((sum, level) => sum + level.duration +
        (level.breakAfter ? (level.breakDuration ?? (Number(breakInterval.value) || 10)) : 0), 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    document.getElementById("level-count").textContent = `${levels.length} Level · ${breakCount} ${breakCount > 1 ? "Pausen" : "Pause"}`;
    document.getElementById("total-duration").textContent = `${hours} h ${minutes} min`;
}

/* BLINDSTRUKTUR ERZEUGEN */

function getBlindStructure() {
    return {
        id: currentStructureId ?? (
            globalThis.crypto?.randomUUID?.() ??
            `${Date.now()}-${Math.random().toString(36).slice(2)}`
        ),
        name: structureName.value.trim(),
        startingStack: Number(startingStack.value),
        defaultDuration: Number(blindInterval.value),
        defaultBreakDuration: Number(breakInterval.value),
        levels: readBlindLevels(),
        updatedAt: new Date().toISOString()
    };
}

/* VALIDIERUNG */

function validateBlindStructure() {
    for (const row of blindLevels.querySelectorAll(".blind-level-entry")) {
        const input = row.querySelector('[name="breakDuration"]');
        if (!input.disabled && !input.validity.valid) {
            row.querySelector(".break-duration-popover").showPopover();
            input.reportValidity();
            return false;
        }
    }
    if (!blindForm.reportValidity()) return false;

    try {
        validateImportedStructure(getBlindStructure());
        return true;
    } catch (error) {
        showSettingsMessage(error.message);
        return false;
    }
}

function validateImportedStructure(structure) {
    if (!structure || typeof structure !== "object") {
        throw new Error("Ungültige Blindstruktur.");
    }

    if (typeof structure.name !== "string" || !structure.name.trim()) {
        throw new Error("Name der Blindstruktur fehlt.");
    }

    if (!Number.isInteger(structure.startingStack) || structure.startingStack < 1) {
        throw new Error("Ungültiger Startstack.");
    }

    if (!Number.isInteger(structure.defaultDuration) || structure.defaultDuration < 1) {
        throw new Error("Ungültige Standarddauer.");
    }

    if (structure.defaultBreakDuration !== undefined &&
        (!Number.isInteger(structure.defaultBreakDuration) || structure.defaultBreakDuration < 1)) {
        throw new Error("Ungültige Standardpausendauer.");
    }

    if (!Array.isArray(structure.levels) || structure.levels.length === 0) {
        throw new Error("Keine Blindlevel vorhanden.");
    }

    structure.levels.forEach((level, index) => {
        if (!level || typeof level !== "object") {
            throw new Error(`Level ${index + 1} ist ungültig.`);
        }

        for (const field of levelFields) {
            const minimum = field === "ante" ? 0 : 1;

            if (!Number.isInteger(level[field]) || level[field] < minimum) {
                throw new Error(`Level ${index + 1}: Ungültiger Wert für ${field}.`);
            }
        }

        if (level.breakAfter !== undefined && typeof level.breakAfter !== "boolean") {
            throw new Error(`Level ${index + 1}: Ungültige Pauseneinstellung.`);
        }
        if (level.breakDuration != null &&
            (!Number.isInteger(level.breakDuration) || level.breakDuration < 1)) {
            throw new Error(`Level ${index + 1}: Ungültige Pausendauer.`);
        }

        if (level.bigBlind < level.smallBlind) {
            throw new Error(`Level ${index + 1}: Big Blind kleiner als Small Blind.`);
        }
    });

    return true;
}

/* LOCAL STORAGE */

function getSavedStructures() {
    const data = getStorage(storageKey);
    console.log(data);
    return data ? JSON.parse(data) : [];
}

async function clearstorage() {
    if (!await customConfirm(
        "Alle gespeicherten Blindstrukturen werden gelöscht. Fortfahren?",
        "Blindstrukturen löschen",
        "Fortfahren"
    )) {
        return false;
    }

    removeStorage(storageKey);
    currentStructureId = null;
    updateStructureSelect();
    newBlindStructure();
    showSettingsMessage("Alle gespeicherten Blindstrukturen gelöscht.");
}


function saveBlindStructure(structure) {
    const structures = getSavedStructures();

    const duplicate = structures.some(item =>
        item.name.toLowerCase() === structure.name.toLowerCase() &&
        item.id !== structure.id
    );

    if (duplicate) {
        throw new Error("Dieser Name ist bereits vergeben.");
    }

    const index = structures.findIndex(item => item.id === structure.id);

    if (index >= 0) {
        structures[index] = structure;
    } else {
        structures.push(structure);
    }

    setStorage(storageKey, JSON.stringify(structures));
    currentStructureId = structure.id;
    updateStructureSelect();
    showSettingsMessage("Blindstruktur gespeichert.");
}

/* JSON-EXPORT */

function exportBlindStructure(structure) {
    const json = JSON.stringify(structure, null, 4);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = structure.name.replace(/[<>:"/\\|?*]/g, "_") + ".json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showSettingsMessage("Download gestartet.");
}

/* AUSWAHLMENÜ */

function updateStructureSelect() {
    const structures = getSavedStructures();

    savedStructures.innerHTML = `
        <option value="">Neue Blindstruktur</option>
        <option value="fromPC">Blindstruktur aus Datei laden</option>
    `;

    structures.forEach(structure => {
        const option = document.createElement("option");
        option.value = structure.id;
        option.textContent = structure.name;
        savedStructures.appendChild(option);
    });

    const clearOption = document.createElement("option");
    clearOption.value = "clearStorage";
    clearOption.textContent = "Localen Speicher Löschen";
    savedStructures.appendChild(clearOption);

    savedStructures.value = currentStructureId ?? "";
}

/* BLINDSTRUKTUR IN EDITOR LADEN */

function applyBlindStructure(structure) {
    structureName.value = structure.name;
    startingStack.value = structure.startingStack;
    blindInterval.value = structure.defaultDuration;
    breakInterval.value = structure.defaultBreakDuration ?? 10;

    blindLevels.replaceChildren();
    structure.levels.forEach(level => addBlindLevel(level));
    showSettingsMessage("");
}

/* LOCAL STORAGE LADEN */

function loadBlindStructure(id) {
    const structure = getSavedStructures().find(item => item.id === id);
    if (!structure) {
        if (id === "clearStorage") {
            clearstorage();
            return;
        } else throw new Error("Blindstruktur nicht gefunden.");
    }

    validateImportedStructure(structure);
    currentStructureId = structure.id;
    applyBlindStructure(structure);
    updateStructureSelect();
}

/* JSON-IMPORT */

async function importBlindStructure(file) {
    if (!file) return;

    try {
        const content = await file.text();
        const structure = JSON.parse(content);

        validateImportedStructure(structure);
        currentStructureId = null;
        applyBlindStructure(structure);
        savedStructures.value = "";
        showSettingsMessage(`Blindstruktur "${structure.name}" importiert.`);
    } catch (error) {
        showSettingsMessage("Import fehlgeschlagen: " + error.message);
    } finally {
        structureFile.value = "";
    }
}

/* NEUE BLINDSTRUKTUR */

function newBlindStructure() {
    currentStructureId = null;
    structureName.value = "";
    startingStack.value = 10000;
    blindInterval.value = 15;
    breakInterval.value = 10;

    blindLevels.replaceChildren();
    addBlindLevel();

    showSettingsMessage("");
    savedStructures.value = "";
}

function generateBlindLevelsFromStructure(structure = Pokernmitsiggi) {
    validateImportedStructure(structure);
    currentStructureId = null;

    structureName.value = structure.name;
    startingStack.value = structure.startingStack;
    blindInterval.value = structure.defaultDuration;
    breakInterval.value = structure.defaultBreakDuration ?? 10;

    blindLevels.replaceChildren();
    structure.levels.forEach(level => addBlindLevel(level));

    savedStructures.value = "";
    showSettingsMessage("");
}

/* ZENTRALES FORMULARHANDLING */

function handleBlindForm(event) {
    event.preventDefault();

    if (!validateBlindStructure()) return;

    const structure = getBlindStructure();

    try {
        switch (event.submitter?.id) {
            case "save-settings":
                saveBlindStructure(structure);
                break;

            case "export-blinds":
                exportBlindStructure(structure);
                break;

            case "push-blinds-settings":
                pushBlindStructure(structure);
                break;
        }
    } catch (error) {
        showSettingsMessage("Aktion fehlgeschlagen: " + error.message);
    }
}

/* AUSWAHLHANDLING */

function handleStructureSelect() {
    try {
        const value = savedStructures.value;

        switch (value) {
            case "fromPC":
                structureFile.click();
                savedStructures.value = currentStructureId ?? "";
                break;

            case "":
                newBlindStructure();
                break;

            default:
                loadBlindStructure(value);
                break;
        }
    } catch (error) {
        showSettingsMessage("Laden fehlgeschlagen: " + error.message);
        savedStructures.value = currentStructureId ?? "";
    }
}

function handleStructureFile() {
    importBlindStructure(structureFile.files[0]);
}

function handleAddLevel() {
    addBlindLevel();
}

function handleBlindInput() {
    blindLevels.querySelectorAll(".blind-level-entry").forEach(refreshBreakRow);
    showSettingsMessage("");
    updateStructureSummary();
}

/* EVENT LISTENER */

blindForm.addEventListener("invalid", event => {
    if (event.target.name === "breakDuration") {
        const popover = event.target.closest(".break-duration-popover");
        if (!popover.matches(":popover-open")) popover.showPopover();
    }
}, true);
blindForm.addEventListener("submit", handleBlindForm);
blindForm.addEventListener("input", handleBlindInput);
addLevelButton.addEventListener("click", handleAddLevel);
savedStructures.addEventListener("change", handleStructureSelect);
structureFile.addEventListener("change", handleStructureFile);

/* INITIALISIERUNG */

newBlindStructure();

try {
    updateStructureSelect();
} catch (error) {
    showSettingsMessage("Gespeicherte Strukturen konnten nicht geladen werden.");
}

/* NAVIGATION */

function switchView(view) {
    if (!Object.hasOwn(views, view)) return;

    if (view === "settings" && currentView !== "settings") {
        previousTournamentView = currentView;
    }

    currentView = view;

    for (const [name, element] of Object.entries(views)) {
        element.hidden = name !== view;
    }

    for (const button of navButtons) {
        const active = button.dataset.view === view;
        button.classList.toggle("active", active);

        if (active) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    }

    document.body.classList.toggle("tables-view", view === "tables");

    if (view === "tables") renderTableOverview();
    if (view === "blinds") renderLevelStepper();
}


switchView("blinds");

document.getElementById("balanced-tables").addEventListener("change", (e) => {
    document.getElementById("table-distribution-description").textContent =
        e.target.checked
            ? "Spieler werden möglichst gleichmäßig auf die Tische verteilt."
            : "Tische werden nacheinander bis zur maximalen Kapazität gefüllt.";
});

// Status beim Klicken wechseln // Spieler inactive stellen
const playerTable = document.querySelector(".player-table");

playerTable.addEventListener("click", handlePlayerStatus);




function handlePlayerStatus(event) {
    const button = event.target.closest(".player-status");
    if (!button || !tournament) return;

    const playerRow = button.closest("tr");
    const playerId = Number(playerRow.dataset.playerId);
    const player = tournament.players.find(p => p.id === playerId);

    if (!player) return;

    if (player.alive) {
        eliminatePlayer(player);
    } else {
        reactivatePlayer(player);
    }

    updatePlayerRow(playerRow, player);
    updatePlayerPlaces();
    updatePlayerStats();
    sortEliminatedPlayers();
    renderTableOverview();
    updateTournamentResult();
}

function updatePlayerRow(playerRow, player) {
    playerRow.dataset.alive = String(player.alive);
    playerRow.querySelector(".player-place").textContent = player.place ?? "–";
    playerRow.querySelector(".player-table-number").textContent = player.alive ? player.table : "–";

    updatePlayerStatus(playerRow);

    const target = player.alive
        ? document.getElementById("player-ranking")
        : document.getElementById("eliminated-players");
    target.appendChild(playerRow);
}

function updatePlayerStatus(playerRow) {
    const alive = playerRow.dataset.alive === "true";
    const button = playerRow.querySelector(".player-status");

    button.innerHTML = alive ? heartAlive : heartDead;
    button.setAttribute("aria-pressed", String(alive));
    button.title = alive ? "Spieler ausscheiden lassen" : "Spieler reaktivieren";
}

function updatePlayerStats() {
    if (!tournament) return;
    playerCount.textContent = `${tournament.active_players} / ${tournament.players.length}`;
    updateAverageStack();
}

function renderPlayerRanking(players) {
    const playerRanking = document.getElementById("player-ranking");
    const eliminatedRanking = document.getElementById("eliminated-players");

    playerRanking.replaceChildren();
    eliminatedRanking.replaceChildren();

    players.forEach(player => {
        const playerRow = document.createElement("tr");
        playerRow.dataset.alive = String(player.alive);
        playerRow.dataset.name = player.name;
        playerRow.dataset.playerId = player.id;
        playerRow.dataset.dealer = String(Boolean(player.dealer));

        // Platzierung
        const placeCell = document.createElement("td");
        placeCell.className = "player-place";
        placeCell.textContent = player.place ?? "–";

        // Name und Dealer-Kennzeichnung
        const nameCell = document.createElement("td");
        nameCell.textContent = player.name;

        if (player.dealer) {
            nameCell.classList.add("player-dealer");
            nameCell.title = "Dealer – erfahrener Spieler";
        }

        // Tisch
        const tableCell = document.createElement("td");
        tableCell.className = "player-table-number";
        tableCell.textContent = player.alive ? player.table : "–";

        // Alive
        const statusCell = document.createElement("td");
        const statusButton = document.createElement("button");
        statusButton.className = "player-status";
        statusButton.type = "button";
        statusCell.appendChild(statusButton);

        playerRow.append(placeCell, nameCell, tableCell, statusCell);

        if (player.alive) {
            playerRanking.appendChild(playerRow);
        } else {
            eliminatedRanking.appendChild(playerRow);
        }

        updatePlayerStatus(playerRow);
    });

    const hasPlayers = players.length > 0;

    document.getElementById("add-participants-button").style.display = hasPlayers ? "none" : "flex";
    document.querySelector(".player-table").style.display = hasPlayers ? "table" : "none";
    document.querySelector(".player-list-container").style.padding = hasPlayers ? "0" : "0 0 0 10px";
    reseatButton.hidden = !hasPlayers;

    updatePlayerStats();
    sortEliminatedPlayers();
    renderTableOverview();
}
function updatePlayerPlaces() {
    tournament.players.forEach(player => {
        const playerRow = document.querySelector(
            `tr[data-player-id="${player.id}"]`
        );

        if (!playerRow) return;

        playerRow.querySelector(".player-place").textContent = player.place ?? "–";
    });
}

/* Ab hier Sortierlogik*/
const headers = document.querySelectorAll(
    ".player-table th[data-sort]"
);

let sortColumn = null;
let sortDirection = 1;

function sortPlayers(column) {
    if (sortColumn === column) {
        sortDirection *= -1;
    } else {
        sortColumn = column;
        sortDirection = 1;
    }

    const rows = [...ranking.rows];

    rows.sort((a, b) => {
        let comparison = 0;

        switch (column) {
            case "place": // nonsense
                comparison =
                    Number(a.cells[0].textContent) -
                    Number(b.cells[0].textContent);
                break;

            case "name":
                comparison = a.cells[1].textContent
                    .trim()
                    .localeCompare(
                        b.cells[1].textContent.trim(),
                        "de"
                    );
                break;

            case "table":
                comparison =
                    Number(a.cells[2].textContent) -
                    Number(b.cells[2].textContent);
                break;

            case "alive": // nonsense
                comparison =
                    Number(b.dataset.alive === "true") -
                    Number(a.dataset.alive === "true");
                break;
        }

        return comparison * sortDirection;
    });

    // Bestehende Tabellenzeilen neu anordnen
    rows.forEach(row => ranking.appendChild(row));

    // Sortierindikatoren aktualisieren
    headers.forEach(header => {
        delete header.dataset.direction;
        header.removeAttribute("aria-sort");

        if (header.dataset.sort === column) {
            header.dataset.direction =
                sortDirection === 1 ? "asc" : "desc";

            const ascending = column === "alive"
                ? sortDirection === -1
                : sortDirection === 1;

            header.setAttribute(
                "aria-sort",
                ascending ? "ascending" : "descending"
            );
        }
    });
}

headers.forEach(header => {
    header.addEventListener("click", () => {
        sortPlayers(header.dataset.sort);
    });

    header.tabIndex = 0;

    header.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            sortPlayers(header.dataset.sort);
        }
    });
});

function setZoom(value) {
    zoom = Math.min(maxZoom, Math.max(minZoom, value));
    document.documentElement.style.setProperty("--zoom", zoom);
    showSettingsMessage(`Zoom: ${(zoom * 100).toFixed(0)}%`, true);
    const zoomResetBtn = document.getElementById("help-zoom-reset");
    if (zoomResetBtn) zoomResetBtn.textContent = `${(zoom * 100).toFixed(0)}%`;
}

function handleZoom(event) {
    if (!event.ctrlKey) return;

    event.preventDefault();

    const direction = event.deltaY < 0 ? 1 : -1;
    setZoom(zoom + direction * zoomStep);
}

document.addEventListener("wheel", handleZoom, { passive: false });

/* TUTORIAL */

function showTutorial() {
    tutorialDialog.showModal();
    tutorialButton.setAttribute("aria-expanded", "true");
}

function closeTutorial() {
    tutorialDialog.close();
}

function updateTutorialVisibility() {
    if (hideTutorialButton.checked) {
        setStorage("hide-tutorial-until", Date.now() + 24 * 60 * 60 * 1000); // tutorial für 24 Stunden ausblenden
    } else {
        removeStorage("hide-tutorial-until");
    }

    checkTutorialVisibility();
}

function checkTutorialVisibility() {
    const hiddenUntil = Number(getStorage("hide-tutorial-until"));
    const hidden = Date.now() < hiddenUntil;

    tutorialButton.hidden = hidden;
    hideTutorialButton.checked = hidden;

    if (!hidden) {
        removeStorage("hide-tutorial-until");
    }
}

/* EVENT LISTENER */

tutorialButton.addEventListener("click", showTutorial);
tutorialButton.setAttribute("aria-expanded", "false");
tutorialDialog.addEventListener("close", () => {
    tutorialButton.setAttribute("aria-expanded", "false");
});
closeTutorialButton.addEventListener("click", closeTutorial);
hideTutorialButton.addEventListener("change", updateTutorialVisibility);

/* INITIALISIERUNG */

checkTutorialVisibility();

function initLayoutResizer() {
    const layout = document.getElementById("main-content");
    const resizer = document.getElementById("layout-resizer");
    const changeLayout = document.getElementById("Change-Layout");

    const minWidth = 25;
    const maxWidth = 75;

    const savedWidth = parseFloat(getStorage("layout-width"));
    const oldExpandedWidth = parseFloat(getStorage("layout-expanded-width"));

    // Alte 100%-Collapse-Einstellung auf die letzte normale Breite zurückführen.
    const initialWidth = savedWidth >= 85
        ? oldExpandedWidth
        : savedWidth;

    function setWidth(percentage) {
        const width = Math.max(minWidth, Math.min(maxWidth, percentage));

        layout.style.setProperty("--left-width", `${width}%`);
        resizer.setAttribute("aria-valuenow", String(Math.round(width)));
        resizer.setAttribute("aria-valuetext", `${Math.round(width)} Prozent links`);
    }

    function saveLayout() {
        setStorage("layout-width", layout.style.getPropertyValue("--left-width"));
    }

    setWidth(Number.isFinite(initialWidth) ? initialWidth : 25);
    saveLayout();
    removeStorage("layout-expanded-width");

    // Layoutanpassung aktivieren/deaktivieren
    function updateLayoutResizer() {
        resizer.classList.toggle("disabled", !changeLayout.checked);
        resizer.tabIndex = changeLayout.checked ? 0 : -1;
        resizer.setAttribute("aria-disabled", String(!changeLayout.checked));
    }

    changeLayout.addEventListener("change", updateLayoutResizer);

    resizer.addEventListener("pointerdown", event => {
        if (event.button !== 0 || !changeLayout.checked || currentView !== "blinds") return;

        resizer.setPointerCapture(event.pointerId);
        resizer.classList.add("dragging");
        layout.classList.add("resizing");
    });

    resizer.addEventListener("pointermove", event => {
        if (!resizer.hasPointerCapture(event.pointerId) || !changeLayout.checked) return;

        const rect = layout.getBoundingClientRect();

        if (rect.width === 0) return;

        setWidth((event.clientX - rect.left) / rect.width * 100);
    });

    resizer.addEventListener("lostpointercapture", () => {
        resizer.classList.remove("dragging");
        layout.classList.remove("resizing");
        saveLayout();
    });

    // Bei fokussiertem Trennbalken dienen die Pfeile zur Feinjustierung.
    resizer.addEventListener("keydown", event => {
        if (!changeLayout.checked) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

        event.preventDefault();
        const width = parseFloat(layout.style.getPropertyValue("--left-width"));
        setWidth(width + (event.key === "ArrowRight" ? 5 : -5));
        saveLayout();
    });

    updateLayoutResizer();
}

initLayoutResizer();

async function resetAllBlindSettings() {
    const confirmed = await customConfirm(
        "Möchtest du wirklich alle Eingaben in den Blind-Einstellungen zurücksetzen?",
        "Blind-Einstellungen zurücksetzen",
        "Alles löschen"
    );

    if (!confirmed) return;

    currentStructureId = null;
    structureName.value = "";
    startingStack.value = 1000;
    blindInterval.value = 15;
    breakInterval.value = 10;

    blindLevels.replaceChildren();
    addBlindLevel({
        smallBlind: 5,
        bigBlind: 10,
        ante: 0,
        duration: 15,
        breakAfter: false,
        breakDuration: null
    });

    savedStructures.value = "";
    showSettingsMessage("Blind-Einstellungen wurden zurückgesetzt.", true);
}

document.getElementById("reset-all-blinds")
    ?.addEventListener("click", resetAllBlindSettings);

function showShuffleAnimation() {
    const overlay = document.getElementById("shuffle-overlay");

    overlay.classList.remove("fade-out");
    overlay.hidden = false;
}

function hideShuffleAnimation() {
    const overlay = document.getElementById("shuffle-overlay");

    overlay.classList.add("fade-out");

    setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove("fade-out");
    }, 700);
}

// Animationsklassen nach Abschluss wieder entfernen (Hover bleibt wirksam).
document.querySelector(".right-side").addEventListener("animationend", event => {
    if (event.animationName === "levelImpact") {
        event.target.classList.remove("level-impact");
    } else if (event.animationName === "levelReveal") {
        event.target.classList.remove("level-reveal");
    }
});

/* SIEGEREHRUNG */
function getWinnerOverlay() {
    return document.getElementById("winner-overlay");
}

function formatWinnerDuration(ms) {
    const seconds = Math.floor(Math.max(0, ms) / 1000);
    return [
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60
    ].map(value => String(value).padStart(2, "0")).join(":");
}

function captureTournamentResult() {
    const level = blindsStructure?.levels[currentLevel - 1];
    const startingStack = blindsStructure?.startingStack ?? null;

    return {
        name: tournament.name,
        players: tournament.players
            .filter(player => Number.isInteger(player.place) && player.place >= 1 && player.place <= 4)
            .sort((a, b) => a.place - b.place)
            .map(({ name, place }) => ({ name, place })),
        playerCount: tournament.players.length,
        elapsedMs: tournament.elapsedMs ?? 0,
        level: level ? currentLevel : null,
        blinds: level ? [level.smallBlind, level.bigBlind] : null,
        startingStack,
        totalChips: startingStack === null ? null : startingStack * tournament.players.length
    };
}

function renderWinnerResult(result) {
    const format = value => value == null ? "–" : value.toLocaleString("de-DE");
    const put = (id, value) => {
        document.getElementById(id).textContent = value;
    };

    put("winner-tournament-name", result.name);
    put("winner-player-count", format(result.playerCount));
    put("winner-duration", formatWinnerDuration(result.elapsedMs));
    put("winner-level", format(result.level));
    put("winner-blinds", result.blinds ? result.blinds.map(format).join(" / ") : "– / –");
    put("winner-starting-stack", format(result.startingStack));
    put("winner-total-chips", format(result.totalChips));

    getWinnerOverlay().querySelectorAll(".winner-award").forEach(card => {
        const player = result.players.find(p => p.place === Number(card.dataset.place));
        card.hidden = !player;
        card.querySelector(".winner-name").textContent = player?.name ?? "";
    });
}

function setWinnerConfettiPaused(paused) {
    const overlay = getWinnerOverlay();
    const button = document.getElementById("winner-toggle-confetti");

    overlay.classList.toggle("winner-confetti-paused", paused);
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Konfetti fortsetzen" : "Konfetti stoppen";
}

function createWinnerConfetti() {
    const confetti = document.getElementById("winner-confetti");
    const fragment = document.createDocumentFragment();
    const colors = ["#eac56c", "#c1ced5", "#be8965", "#51ee8a", "#ffffff"];

    for (let i = 0; i < 80; i++) {
        const particle = document.createElement("span");
        particle.className = "winner-particle";
        particle.style.setProperty("--x", `${Math.random() * 100}%`);
        particle.style.setProperty("--particle-color", colors[i % colors.length]);
        particle.style.setProperty("--delay", `${Math.random() * 2.7}s`);
        particle.style.setProperty("--fall", `${3 + Math.random() * 4}s`);
        particle.style.setProperty("--drift", `${(Math.random() - 0.5) * 200}px`);
        particle.style.setProperty("--spin", `${(Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720)}deg`);
        particle.style.setProperty("--particle-width", `${4 + Math.random() * 5}px`);
        particle.style.setProperty("--particle-height", `${6 + Math.random() * 8}px`);
        fragment.appendChild(particle);
    }

    confetti.replaceChildren(fragment);
}

function replayWinnerAnimation() {
    const overlay = getWinnerOverlay();
    if (!overlay.open) return;

    overlay.classList.remove("winner-running");
    setWinnerConfettiPaused(false);
    createWinnerConfetti();
    void overlay.offsetWidth;
    overlay.classList.add("winner-running");
}

function showWinnerOverlay() {
    if (!tournament?.result) return;

    const overlay = getWinnerOverlay();
    renderWinnerResult(tournament.result);

    if (!overlay.open) {
        overlay.classList.remove("show-controls");
        overlay.showModal();
        document.getElementById("winner-heading").focus();
    }
    replayWinnerAnimation();
}

function closeWinnerOverlay() {
    const overlay = getWinnerOverlay();
    if (overlay.open) overlay.close();
}

function clearWinnerOverlay() {
    closeWinnerOverlay();
    document.getElementById("winner-button").hidden = true;
}

function updateTournamentResult() {
    if (!tournament) return;

    if (tournament.active_players !== 1) {
        if (tournament.result) {
            tournament.result = null;
            clearWinnerOverlay();
            toggle.disabled = remaining <= 0;
        }
        return;
    }

    if (tournament.result) return;

    pauseClock();
    tournament.result = captureTournamentResult();
    toggle.disabled = true;
    document.getElementById("winner-button").hidden = false;
    showWinnerOverlay();
}

document.getElementById("winner-button").addEventListener("click", showWinnerOverlay);
document.getElementById("winner-close").addEventListener("click", closeWinnerOverlay);
document.getElementById("winner-replay").addEventListener("click", replayWinnerAnimation);
document.getElementById("winner-toggle-confetti").addEventListener("click", () => {
    setWinnerConfettiPaused(!getWinnerOverlay().classList.contains("winner-confetti-paused"));
});

getWinnerOverlay().addEventListener("keydown", event => {
    const overlay = getWinnerOverlay();

    if (event.key === "Control") {
        if (!event.repeat) {
            const visible = overlay.classList.toggle("show-controls");
            if (!visible && document.activeElement?.closest(".winner-actions")) {
                document.getElementById("winner-heading").focus();
            }
        }
        return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === "Enter" || event.code === "Space" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;

        if (event.key === "Enter") {
            replayWinnerAnimation();
        } else {
            setWinnerConfettiPaused(!overlay.classList.contains("winner-confetti-paused"));
        }
    }
});

getWinnerOverlay().addEventListener("close", () => {
    const overlay = getWinnerOverlay();
    if (overlay.open) return;
    overlay.classList.remove("winner-running", "winner-confetti-paused", "show-controls");
    document.getElementById("winner-confetti").replaceChildren();
});

// Init

renderClock();
renderLevelStepper();
/* TAB-STEUERUNG & ZOOM IM BEDIENBARKEITS-DIALOG */
document.querySelectorAll(".help-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".help-tab-btn").forEach(b => {
            b.classList.remove("active");
            b.setAttribute("aria-selected", "false");
        });
        document.querySelectorAll(".help-tab-panel").forEach(p => p.classList.remove("active"));

        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        document.getElementById(btn.dataset.helpTab).classList.add("active");
    });
});

document.getElementById("help-zoom-out")?.addEventListener("click", () => setZoom(zoom - zoomStep));
document.getElementById("help-zoom-reset")?.addEventListener("click", () => setZoom(1.3));
document.getElementById("help-zoom-in")?.addEventListener("click", () => setZoom(zoom + zoomStep));