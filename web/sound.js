// Sound settings
let soundEnabled = false;
let audioContext;
let previousMood = null;

// Different tones for each mood
const moodSounds = {
    happy: [523, 659, 784],
    tired: [440, 330, 220],
    hungry: [350, 350, 450],
    feverish: [440, 370, 440],
    scared: [880, 440, 880],
    worried: [440, 523, 392],
    sleeping: [330, 262, 196]
};

// Play a sequence of tones
function playMoodSound(mood) {
    if (!soundEnabled || !audioContext) return;

    const notes = moodSounds[mood];
    if (!notes) return;

    notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime + index * 0.2;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(
            0.001, start + 0.18
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(start);
        oscillator.stop(start + 0.2);
    });
}

// Create the sound control button
const soundButton = document.createElement("button");
soundButton.textContent = "Enable Sound";
soundButton.id = "sound-toggle";
soundButton.type = "button";

document.querySelector(".demo-controls")
    .appendChild(soundButton);

// Enable or disable sound
soundButton.addEventListener("click", async () => {
    if (soundEnabled) {
        soundEnabled = false;
        soundButton.textContent = "Enable Sound";
        return;
    }

    try {
        audioContext ??= new AudioContext();
        await audioContext.resume();

        soundEnabled = true;
        soundButton.textContent = "Disable Sound";

        playMoodSound("happy");
    } catch (error) {
        console.error("Sound error:", error);
    }
});

// Observe mood changes without modifying app.js
const moodElement = document.getElementById("mood");

previousMood = moodElement.textContent.trim().toLowerCase();

const moodObserver = new MutationObserver(() => {
    const currentMood =
        moodElement.textContent.trim().toLowerCase();

    if (!Object.hasOwn(moodSounds, currentMood)) return;

    if (currentMood !== previousMood) {
        previousMood = currentMood;
        playMoodSound(currentMood);
    }
});

moodObserver.observe(moodElement, {
    childList: true,
    characterData: true,
    subtree: true
});