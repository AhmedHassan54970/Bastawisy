
// Achievement definitions
const achievements = [
    {
        id: "healthy",
        icon: "❤️",
        name: "Healthy Cat",
        description: "24 hours without Feverish",
        target: 86400
    },
    {
        id: "secure",
        icon: "🛡️",
        name: "Safe & Secure",
        description: "24 hours without security alerts",
        target: 86400
    },
    {
        id: "happy",
        icon: "😺",
        name: "Happy Cat",
        description: "1 hour of continuous happiness",
        target: 3600
    }
];

// Create the achievements section
const achievementSection = document.createElement("section");
achievementSection.className = "achievements";

achievementSection.innerHTML = `
    <h2>🏆 Bastawisy Achievements</h2>
    <p class="achievement-subtitle">
        Earn achievements through real system monitoring.
    </p>

    <div class="achievement-grid">
        ${achievements.map(achievement => `
            <div class="achievement-card"
                 id="achievement-${achievement.id}">

                <div class="achievement-icon">
                    ${achievement.icon}
                </div>

                <h3>${achievement.name}</h3>

                <p>${achievement.description}</p>

                <div class="achievement-track">
                    <div class="achievement-fill"
                         id="progress-${achievement.id}"
                         style="width: 0%">
                    </div>
                </div>

                <span id="status-${achievement.id}">
                    🔒 Waiting for monitoring data
                </span>

            </div>
        `).join("")}
    </div>
`;

// Insert achievements before the alerts section
document.querySelector(".alerts")
    .before(achievementSection);

// Update achievement progress
function updateAchievement(id, seconds) {
    const achievement = achievements.find(
        item => item.id === id
    );

    if (!achievement) return;

    const progress = Math.min(
        100,
        Math.max(0, seconds / achievement.target * 100)
    );

    const card = document.getElementById(
        `achievement-${id}`
    );

    const bar = document.getElementById(
        `progress-${id}`
    );

    const status = document.getElementById(
        `status-${id}`
    );

    bar.style.width = `${progress}%`;

    if (progress >= 100) {
        card.classList.add("unlocked");
        status.textContent = "🏆 Unlocked!";
    } else {
        card.classList.remove("unlocked");
        status.textContent =
            `🔒 ${progress.toFixed(1)}% completed`;
    }
}

// Calculate continuous healthy monitoring time
async function updateHealthyAchievement() {
    try {
        const response = await fetch("../data/history.csv", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("History unavailable");
        }

        const csv = await response.text();

        const rows = csv.trim()
            .split("\n")
            .slice(1)
            .map(row => row.split(","));

        if (rows.length === 0) {
            updateAchievement("healthy", 0);
            return;
        }

        const latest = rows[rows.length - 1];
        const latestTime = Number(latest[0]);

        // Reject outdated or invalid collector data
        const age = Date.now() / 1000 - latestTime;

        if (!Number.isFinite(latestTime) ||
            age > 20 || age < 0) {
            updateAchievement("healthy", 0);
            return;
        }

        let healthySeconds = 0;
        let previousTime = latestTime;

        // Search backward through monitoring history
        for (let i = rows.length - 1; i >= 0; i--) {
            const row = rows[i];

            if (row.length !== 8) break;

            const timestamp = Number(row[0]);
            const zombies = Number(row[7]);

            if (!row[0].trim() || !row[7].trim() ||
                !Number.isFinite(timestamp) ||
                !Number.isFinite(zombies)) break;

            // Stop if Feverish condition was detected
            if (zombies !== 0) break;

            // Stop if monitoring was interrupted
            if (previousTime - timestamp > 15 ||
                timestamp > previousTime) break;

            healthySeconds = latestTime - timestamp;
            previousTime = timestamp;

            if (healthySeconds >= 86400) break;
        }

        updateAchievement("healthy", healthySeconds);

    } catch (error) {
        console.error("Achievement error:", error);
        updateAchievement("healthy", 0);

        document.getElementById("status-healthy")
            .textContent = "Monitoring data unavailable";
    }
}

// Update healthy achievement every five seconds
updateHealthyAchievement();
setInterval(updateHealthyAchievement, 5000);

// Calculate continuous secure monitoring time
async function updateSecureAchievement() {
    try {
        const response = await fetch(
            "../data/security_history.csv",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Security history unavailable");
        }

        const csv = await response.text();

        const rows = csv.trim()
            .split("\n")
            .slice(1)
            .map(row => row.split(","));

        if (rows.length === 0) {
            updateAchievement("secure", 0);
            return;
        }

        const latest = rows[rows.length - 1];
        const latestTime = Number(latest[0]);

        // Check whether Guard data is still fresh
        const age = Date.now() / 1000 - latestTime;

        if (!Number.isFinite(latestTime) ||
            age > 25 || age < 0) {

            updateAchievement("secure", 0);

            document.getElementById("status-secure")
                .textContent = "Guard monitoring unavailable";

            return;
        }

        let secureSeconds = 0;
        let previousTime = latestTime;

        // Search backward through security history
        for (let i = rows.length - 1; i >= 0; i--) {
            const row = rows[i];

            if (row.length !== 2) break;

            const timestamp = Number(row[0]);
            const status = row[1].trim();

            if (!row[0].trim() ||
                !Number.isFinite(timestamp)) break;

            // Stop if an alert or unknown result exists
            if (status !== "secure") break;

            // Stop if Guard monitoring was interrupted
            if (previousTime - timestamp > 25 ||
                timestamp > previousTime) break;

            secureSeconds = latestTime - timestamp;
            previousTime = timestamp;

            if (secureSeconds >= 86400) break;
        }

        updateAchievement("secure", secureSeconds);

    } catch (error) {
        console.error("Security achievement error:", error);

        updateAchievement("secure", 0);

        document.getElementById("status-secure")
            .textContent = "Waiting for Guard history";
    }
}

// Update security achievement every ten seconds
updateSecureAchievement();
setInterval(updateSecureAchievement, 10000);


// ==========================================
// Happy Cat achievement
// ==========================================

let happyStartTime = null;
let lastHappyTimestamp = null;
let lastHappyObservation = null;

// Reset the continuous happiness streak
function resetHappyAchievement() {
    happyStartTime = null;
    lastHappyTimestamp = null;
    lastHappyObservation = null;

    updateAchievement("happy", 0);
}

// Track the actual mood received from app.js
function trackHappyAchievement(mood, timestamp) {

    const now = Date.now() / 1000;
    const age = now - timestamp;

    // Reject non-happy moods and invalid monitoring data
    if (mood !== "happy" ||
        !Number.isFinite(timestamp) ||
        age > 20 || age < 0) {

        resetHappyAchievement();
        return;
    }

    // Start a new streak after a monitoring interruption
    if (happyStartTime === null ||
        timestamp - lastHappyTimestamp > 15 ||
        timestamp < lastHappyTimestamp ||
        now - lastHappyObservation > 15) {

        happyStartTime = timestamp;
    }

    // Record the latest valid observation
    lastHappyTimestamp = timestamp;
    lastHappyObservation = now;

    // Calculate continuous happiness duration
    const happySeconds = timestamp - happyStartTime;

    updateAchievement("happy", happySeconds);
}

// Reset progress if live monitoring stops
setInterval(() => {

    if (lastHappyObservation !== null &&
        Date.now() / 1000 - lastHappyObservation > 15) {

        resetHappyAchievement();

        document.getElementById("status-happy")
            .textContent = "Live monitoring interrupted";
    }

}, 5000);
