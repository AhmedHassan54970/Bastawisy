
// System thresholds
const CPU_CORES = 20;
const CPU_THRESHOLD = 70;
const LOAD_THRESHOLD = CPU_CORES * 0.70;

// Demo Mode is disabled by default
let demoMode = false;

// Bastawisy's seven moods and messages
const moods = {
    happy: {
        message: "El donya tamam ya basha!",
        face: "( ^_^ )"
    },
    tired: {
        message: "Erhamny ya basha, ana ta3ban!",
        face: "( -_- )"
    },
    hungry: {
        message: "Ana ga3an, faddy shwayet space!",
        face: "( T_T )"
    },
    feverish: {
        message: "Ana 3ayan ya basha!",
        face: "( x_x )"
    },
    scared: {
        message: "Fe haga mesh tabee3eya!",
        face: "( O_O )"
    },
    worried: {
        message: "Ana 2al2an men elly gay!",
        face: "( o_o )"
    },
    sleeping: {
        message: "Sebny anam shwaya...",
        face: "( -.- ) zZ"
    }
};

// Update Bastawisy's appearance
function setMood(mood) {
    document.getElementById("pet-image").src =
        `images/${mood}.png`;

    const moodElement = document.getElementById("mood");

    moodElement.textContent =
        mood.charAt(0).toUpperCase() + mood.slice(1);

    moodElement.className = mood;

    document.getElementById("message").textContent =
        moods[mood].message;

    document.getElementById("ascii-face").textContent =
        moods[mood].face;
}

// Determine mood according to system conditions
function detectMood(data) {
    if (data.securityAlert) {
        return "scared";
    }

    if (data.zombies >= 1) {
        return "feverish";
    }

    if (data.disk > 85) {
        return "hungry";
    }

    if (data.cpu > CPU_THRESHOLD ||
        data.load > LOAD_THRESHOLD) {
        return "tired";
    }

    if (data.predictedProblem) {
        return "worried";
    }

    if (data.idleSeconds >= 180) {
        return "sleeping";
    }

    return "happy";
}

// ==========================================
// Demo Mode controls
// ==========================================

// Get Demo Mode interface elements
const modeToggle = document.getElementById("mode-toggle");
const modeStatus = document.getElementById("mode-status");
const demoButtons = document.getElementById("demo-buttons");
const demoNotice = document.getElementById("demo-notice");

// Switch between Real Mode and Demo Mode
modeToggle.addEventListener("click", () => {

    // Reverse the current operating mode
    demoMode = !demoMode;

    if (demoMode) {

        // Enable manual mood selection
        modeToggle.textContent = "Disable Demo Mode";
        modeStatus.textContent = "Demo Mode - Simulated Mood";

        demoButtons.hidden = false;
        demoNotice.hidden = false;

        modeStatus.classList.add("demo-active");

        // Start the demonstration with Happy mood
        setMood("happy");

    } else {

        // Restore automatic mood detection
        modeToggle.textContent = "Enable Demo Mode";
        modeStatus.textContent = "Real Mode - Live Monitoring";

        demoButtons.hidden = true;
        demoNotice.hidden = true;

        modeStatus.classList.remove("demo-active");

        // Wait for fresh system data
        document.getElementById("mood").textContent =
            "Updating...";
        document.getElementById("mood").className = "";

        document.getElementById("message").textContent =
            "Restoring live system mood...";

        document.getElementById("ascii-face").textContent = "";

        // Refresh real system conditions immediately
        updateMetrics();
        updateAlerts();
    }
});

// Handle manual mood selection
demoButtons.querySelectorAll("[data-mood]").forEach(button => {

    button.addEventListener("click", () => {

        // Manual selection is allowed only in Demo Mode
        if (!demoMode) return;

        const selectedMood = button.dataset.mood;

        // Validate and display the selected mood
        if (Object.hasOwn(moods, selectedMood)) {
            setMood(selectedMood);
        }
    });
});

// ==========================================
// Live system monitoring
// ==========================================

// Initial mood
setMood("happy");

// Read the latest system measurements
async function updateMetrics() {
    try {
        const response = await fetch("../data/history.csv", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Cannot read history.csv");
        }

        const csv = await response.text();
        const rows = csv.trim().split("\n").slice(1);

        if (rows.length === 0) return;

        // Extract the latest measurement
        const latest = rows[rows.length - 1].split(",");

        if (latest.length !== 8) return;

        const data = {
            timestamp: Number(latest[0]),
            cpu: Number(latest[1]),
            ram: Number(latest[2]),
            disk: Number(latest[3]),
            rx: Number(latest[4]),
            tx: Number(latest[5]),
            load: Number(latest[6]),
            zombies: Number(latest[7])
        };

        // Update real metrics in both operating modes
        document.getElementById("cpu").textContent =
            data.cpu + "%";

        document.getElementById("ram").textContent =
            data.ram + "%";

        document.getElementById("disk").textContent =
            data.disk + "%";

        document.getElementById("load").textContent =
            data.load.toFixed(2);

        document.getElementById("rx").textContent =
            (data.rx / 1048576).toFixed(2) + " MiB";

        document.getElementById("tx").textContent =
            (data.tx / 1048576).toFixed(2) + " MiB";

        document.getElementById("zombies").textContent =
            data.zombies;

        // Check whether collector data is outdated
        const age = Date.now() / 1000 - data.timestamp;

        if (age > 20) {

            // Do not overwrite the simulated personality
            if (!demoMode) {
                document.getElementById("message").textContent =
                    "Collector is offline or data is outdated.";
            } else {
                demoNotice.textContent =
                    "Simulated mood. Collector data is outdated.";
            }

            return;
        }

        // Restore the normal demo notice when data is fresh
        if (demoMode) {
            demoNotice.textContent =
                "Simulated mood only. System metrics and security alerts remain live.";
        }

        // Check for continuous low CPU activity
        data.idleSeconds = 0;

        for (let i = rows.length - 1; i >= 0; i--) {
            const row = rows[i].split(",");

            if (Number(row[1]) >= 10) break;

            if (i < rows.length - 1) {
                const next = rows[i + 1].split(",");

                if (Number(next[0]) - Number(row[0]) > 15) {
                    break;
                }
            }

            data.idleSeconds =
                data.timestamp - Number(row[0]);
        }

        // Read real Brain and Guard results
        data.predictedProblem = await updatePrediction();
        data.securityAlert = await updateSecurity();

        // Automatically change mood only in Real Mode
        if (!demoMode) {
            setMood(detectMood(data));
        }

    } catch (error) {
        console.error("Collector connection error:", error);

        // Preserve the manually selected demo mood
        if (!demoMode) {
            document.getElementById("message").textContent =
                "Waiting for collector data...";
        } else {
            demoNotice.textContent =
                "Simulated mood. Collector data is unavailable.";
        }
    }
}

// Read and display the last five real alerts
async function updateAlerts() {
    try {
        const response = await fetch("../data/alerts.log", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Cannot read alerts.log");
        }

        const content = await response.text();

        const alerts = content.trim()
            .split("\n")
            .filter(line => line.trim())
            .slice(-5)
            .reverse();

        const list = document.getElementById("alert-list");

        list.replaceChildren();

        if (alerts.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No alerts recorded.";
            list.appendChild(item);
        }

        alerts.forEach(alert => {
            const item = document.createElement("li");
            item.textContent = alert;
            list.appendChild(item);
        });

    } catch (error) {
        console.error("Alert connection error:", error);
    }
}

// Read the real Brain prediction
async function updatePrediction() {
    try {
        const response = await fetch("../data/prediction.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Prediction unavailable");
        }

        const prediction = await response.json();

        document.getElementById("prediction").textContent =
            prediction.reason;

        return prediction.mood === "worried";

    } catch (error) {
        document.getElementById("prediction").textContent =
            "Waiting for Brain prediction...";

        return false;
    }
}

// Read the real Guard security status
async function updateSecurity() {
    try {
        const response = await fetch("../data/security.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Guard unavailable");
        }

        const security = await response.json();

        return security.securityAlert === true;

    } catch (error) {
        console.error("Guard connection error:", error);
        return false;
    }
}

// Refresh the dashboard every five seconds
// Monitoring continues in both operating modes
updateMetrics();
updateAlerts();

setInterval(updateMetrics, 5000);
setInterval(updateAlerts, 5000);
