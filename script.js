
// YOUR MIND - LOCAL FRONTEND

// MOODBOARD FRONTEND

const notes = document.querySelectorAll(".note");
const selectionCount = document.getElementById("selection-count");
const feelingText = document.getElementById("feeling-note");
const charCount = document.getElementById("character-count");
const saveButton = document.getElementById("save-button");
const statusMessage = document.getElementById("status-message");
const historyContainer = document.getElementById("prev-list");
const refreshButton = document.getElementById("refresh-button");

// LOCAL EXPRESS API
const API_URL = "/api/entries";

const selectedColors = new Set();

// Visitor identification
let visitorId = localStorage.getItem("yourmind");

if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem("yourmind", visitorId);
}

// Colour selection
notes.forEach(note => {
    note.setAttribute("aria-pressed", "false");

    note.addEventListener("click", () => {
        const color = note.dataset.color;

        if (!color) return;

        if (selectedColors.has(color)) {
            selectedColors.delete(color);
            note.classList.remove("selected");
            note.setAttribute("aria-pressed", "false");
        } else {
            selectedColors.add(color);
            note.classList.add("selected");
            note.setAttribute("aria-pressed", "true");
        }

        updateSelectionCount();
    });
});

function updateSelectionCount() {
    const count = selectedColors.size;

    selectionCount.textContent =
        `${count} ${count === 1 ? "selected" : "selected"}`;
}

// Character counter
feelingText.addEventListener("input", () => {
    charCount.textContent = feelingText.value.length;
});

// Status messages
function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? "#b75b52" : "#66866a";
}

// Save entry
saveButton.addEventListener("click", async () => {
    const colors = Array.from(selectedColors);
    const text = feelingText.value.trim();

    if (colors.length === 0 && text.length === 0) {
        showStatus("There's no need for labels here", true);
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Recalling...";

    try {
        const response = await fetch(API_URL, {
});

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Unable to save your thoughts."
            );
        }

        showStatus("Thank you for opening your heart.");

        // Reset selections
        selectedColors.clear();

        notes.forEach(note => {
            note.classList.remove("selected");
            note.setAttribute("aria-pressed", "false");
        });

        feelingText.value = "";
        charCount.textContent = "0";

        updateSelectionCount();

        await loadHistory();

    } catch (error) {
        showStatus(error.message, true);
    } finally {
        saveButton.disabled = false;
        saveButton.innerHTML =
            'The little things matter<span>→</span>';
    }
});

// Load previous entries
async function loadHistory() {
    if (!historyContainer) return;

    historyContainer.textContent = "Recalling memories...";

    try {
        const response = await fetch(
            `${API_URL}?visitorId=${encodeURIComponent(visitorId)}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Unable to retrieve memories."
            );
        }

        renderHistory(result.entries || []);

    } catch (error) {
        historyContainer.textContent =
            "Unable to recall your memories.";

        console.error("History error:", error);
    }
}

// Display previous entries
function renderHistory(entries) {
    historyContainer.replaceChildren();

    if (entries.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent =
            "You have yet to open your heart, why not start now?";

        historyContainer.appendChild(empty);
        return;
    }

    entries.forEach(entry => {
        const card = document.createElement("article");
        card.className = "history-card";

        const colorContainer = document.createElement("div");
        colorContainer.className = "history-colors";

        (entry.colors || []).forEach(color => {
            const colorNote = document.createElement("span");

            colorNote.className = "history-color";
            colorNote.style.backgroundColor = color;

            colorContainer.appendChild(colorNote);
        });

        card.appendChild(colorContainer);

        if (entry.text) {
            const text = document.createElement("p");

            text.className = "history-text";
            text.textContent = entry.text;

            card.appendChild(text);
        }

        const date = document.createElement("p");

        date.className = "history-date";
        date.textContent = new Date(entry.createdAt)
            .toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short"
            });

        card.appendChild(date);
        historyContainer.appendChild(card);
    });
}

// Refresh history
refreshButton.addEventListener("click", loadHistory);

// Initialisation
updateSelectionCount();
charCount.textContent = feelingText.value.length;
loadHistory();
