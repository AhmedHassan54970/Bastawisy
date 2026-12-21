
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

const modeToggle = document.getElementById("mode-toggle");
const modeStatus = document.getElementById("mode-status");
const demoButtons = document.getElementById("demo-buttons");
const demoNotice = document.getElementById("demo-notice");

// Switch between Real Mode and Demo Mode
modeToggle.addEventListener("click", () => {

    demoMode = !demoMode;

    if (demoMode) {

        modeToggle.textContent = "Disable Demo Mode";
        modeStatus.textContent = "Demo Mode - Simulated Mood";

        demoButtons.hidden = false;
        demoNotice.hidden = false;

        modeStatus.classList.add("demo-active");

        setMood("happy");

    } else {

        modeToggle.textContent = "Enable Demo Mode";
        modeStatus.textContent = "Real Mode - Live Monitoring";

        demoButtons.hidden = true;
        demoNotice.hidden = true;

        modeStatus.classList.remove("demo-active");

        document.getElementById("mood").textContent =
            "Updating...";

        document.getElementById("mood").className = "";

        document.getElementById("message").textContent =
            "Restoring live system mood...";

        document.getElementById("ascii-face").textContent = "";

        updateMetrics();
        updateAlerts();
    }
});

// Handle manual mood selection
demoButtons.querySelectorAll("[data-mood]").forEach(button => {

    button.addEventListener("click", () => {

        if (!demoMode) return;

        const selectedMood = button.dataset.mood;

        if (Object.hasOwn(moods, selectedMood)) {
            setMood(selectedMood);
        }
    });
});

// ==========================================
// Achievement integration
// ==========================================

// Forward the actual mood to the achievement system
function reportAchievementMood(mood, timestamp) {
    if (typeof trackHappyAchievement === "function") {
        trackHappyAchievement(mood, timestamp);
    }
}

// Prevent overlapping monitoring requests
let metricsUpdating = false;

// ==========================================
// Live system monitoring
// ==========================================

setMood("happy");

// Read the latest system measurements
async function updateMetrics() {

    if (metricsUpdating) return;

    metricsUpdating = true;

    try {
        const response = await fetch("../data/history.csv", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Cannot read history.csv");
        }

        const csv = await response.text();
        const rows = csv.trim().split("\n").slice(1);

        if (rows.length === 0) {
            reportAchievementMood("unknown", 0);
            return;
        }

        // Extract the latest measurement
        const latest = rows[rows.length - 1].split(",");

        if (latest.length !== 8 ||
            latest.some(value =>
                !value.trim() ||
                !Number.isFinite(Number(value))
            )) {

            reportAchievementMood("unknown", 0);
            return;
        }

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

        if (age > 20 || age < 0) {

            reportAchievementMood("unknown", 0);

            if (!demoMode) {
                document.getElementById("message").textContent =
                    "Collector is offline or data is outdated.";
            } else {
                demoNotice.textContent =
                    "Simulated mood. Collector data is outdated.";
            }

            return;
        }

        // Restore the normal demo notice
        if (demoMode) {
            demoNotice.textContent =
                "Simulated mood only. System metrics and security alerts remain live.";
        }

        // Check for continuous low CPU activity
        data.idleSeconds = 0;

        for (let i = rows.length - 1; i >= 0; i--) {

            const row = rows[i].split(",");

            if (row.length !== 8 ||
                !row[0].trim() ||
                !row[1].trim() ||
                !Number.isFinite(Number(row[0])) ||
                !Number.isFinite(Number(row[1]))) break;

            if (Number(row[1]) >= 10) break;

            if (i < rows.length - 1) {

                const next = rows[i + 1].split(",");
                const gap = Number(next[0]) - Number(row[0]);

                if (gap > 15 || gap < 0) break;
            }

            data.idleSeconds =
                data.timestamp - Number(row[0]);
        }

        // Read real Brain and Guard results
        data.predictedProblem = await updatePrediction();
        data.securityAlert = await updateSecurity();

        // Detect the actual system mood
        const realMood = detectMood(data);

        // Track real happiness only when monitoring is valid
        if (typeof data.predictedProblem === "boolean" &&
            typeof data.securityAlert === "boolean" &&
            Date.now() / 1000 - data.timestamp <= 20) {

            reportAchievementMood(realMood, data.timestamp);

        } else {

            reportAchievementMood("unknown", 0);
        }

        // Automatically change mood only in Real Mode
        if (!demoMode) {
            setMood(realMood);
        }

    } catch (error) {

        console.error("Collector connection error:", error);

        reportAchievementMood("unknown", 0);

        if (!demoMode) {
            document.getElementById("message").textContent =
                "Waiting for collector data...";
        } else {
            demoNotice.textContent =
                "Simulated mood. Collector data is unavailable.";
        }

    } finally {

        metricsUpdating = false;
    }
}

// ==========================================
// Recent alerts
// ==========================================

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

// ==========================================
// Brain prediction
// ==========================================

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

        // Check prediction freshness
        const modified = Date.parse(
            response.headers.get("Last-Modified") || ""
        );

        const age = (Date.now() - modified) / 1000;

        if (!Number.isFinite(age) || age > 60 || age < 0) {
            return null;
        }

        if (prediction.mood === "worried") return true;
        if (prediction.mood === "happy") return false;

        return null;

    } catch (error) {

        document.getElementById("prediction").textContent =
            "Waiting for Brain prediction...";

        return null;
    }
}

// ==========================================
// Guard security status
// ==========================================

async function updateSecurity() {
    try {
        const response = await fetch("../data/security.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Guard unavailable");
        }

        const security = await response.json();

        // Preserve detected security alerts
        if (security.securityAlert === true) {
            return true;
        }

        // Verify the completed Guard monitoring result
        const historyResponse = await fetch(
            "../data/security_history.csv",
            { cache: "no-store" }
        );

        if (!historyResponse.ok) return null;

        const history = await historyResponse.text();

        const rows = history.trim()
            .split("\n")
            .slice(1);

        if (rows.length === 0) return null;

        const latest = rows[rows.length - 1].split(",");

        if (latest.length !== 2) return null;

        const timestamp = Number(latest[0]);
        const status = latest[1].trim();

        const age = Date.now() / 1000 - timestamp;

        if (!Number.isFinite(timestamp) ||
            age > 25 || age < 0) {
            return null;
        }

        if (status === "alert") return true;

        if (status === "secure" &&
            security.securityAlert === false) {
            return false;
        }

        return null;

    } catch (error) {

        console.error("Guard connection error:", error);

        return null;
    }
}

// ==========================================
// Automatic dashboard refresh
// ==========================================

updateMetrics();
updateAlerts();

setInterval(updateMetrics, 5000);
setInterval(updateAlerts, 5000);
