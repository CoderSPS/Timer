    const soundToggle = document.querySelector("#sound-toggle");
    const modeToggle = document.querySelector(".mode button");
    const modeImage = modeToggle.querySelector("img");
    const hoursButton = document.getElementById("hours-button");
    const colonHours = document.getElementById("colon-hours");
    let showHours = false;
    const sunIcon = modeImage.src;
    const moonIcon = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iaXNvLTg4NTktMSI/Pg0KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDI2LjEuMCwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPg0KPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIyNHB4IiBoZWlnaHQ9IjI0cHgiIGJhc2VQcm9maWxlPSJiYXNpYyI+DQo8cGF0aCBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMDAwMDAwO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDsiIGQ9Ik0xNS4wMTgsMi45OTgNCglDMTYuNTUxLDQuNTM1LDE3LjUsNi42NTcsMTcuNSw5YzAsNC42OTQtMy44MDYsOC41LTguNSw4LjVjLTIuMzQzLDAtNC40NjUtMC45NDktNi4wMDItMi40ODJDNC4yNiwxOC43ODMsNy44MSwyMS41LDEyLDIxLjUNCgljNS4yNDcsMCw5LjUtNC4yNTMsOS41LTkuNUMyMS41LDcuODEsMTguNzgzLDQuMjYsMTUuMDE4LDIuOTk4eiIvPg0KPC9zdmc+";

    modeToggle.setAttribute("aria-label", "Toggle display mode");
    modeToggle.setAttribute("aria-pressed", "false");
    modeImage.alt = "Toggle display mode";

    modeToggle.addEventListener("click", () => {
        const isMoon = modeToggle.getAttribute("aria-pressed") === "true";
        modeToggle.setAttribute("aria-pressed", String(!isMoon));
        modeImage.src = isMoon ? sunIcon : moonIcon;
        document.body.classList.toggle("light-mode");
        saveSettings();
    });

    soundToggle.addEventListener("click", () => {
        const isMuted = soundToggle.getAttribute("aria-pressed") === "true";
        soundToggle.setAttribute("aria-pressed", String(!isMuted));
        soundToggle.setAttribute("aria-label", isMuted ? "Mute" : "Unmute");
        soundToggle.querySelector(".sound-on").style.display = isMuted ? "" : "none";
        soundToggle.querySelector(".sound-off").style.display = isMuted ? "none" : "";
        saveSettings();
    });

    const hours = document.getElementById("hours");
    const minutes = document.getElementById("minutes");
    const seconds = document.getElementById("seconds");

    const startButton = document.getElementById("start-button");
    const resetButton = document.getElementById("reset-button");

    let defaultseconds = 5 * 60;
    let remainingSeconds = defaultseconds;
    let timerInterval = null;

    function updateDisplay() {
        const hrs = Math.floor(remainingSeconds / 3600);
        const mins = Math.floor((remainingSeconds % 3600) / 60);
        const secs = remainingSeconds % 60;

        hours.value = String(hrs).padStart(2, "0");
        minutes.value = String(mins).padStart(2, "0");
        seconds.value = String(secs).padStart(2, "0");

        if (timerInterval !== null) {
        document.title = showHours
            ? `${hours.value}:${minutes.value}:${seconds.value} — Minimal Timer`
            : `${minutes.value}:${seconds.value} — Minimal Timer`;
        } else {
            document.title = "Minimal Timer";
        }
    }
    updateDisplay();

    startButton.addEventListener("click", () => {
        if (currentMode !== "timer") return;
        if (timerInterval !== null || remainingSeconds <= 0) return;
        
        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateDisplay();

            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                document.body.classList.remove("running");

                hours.disabled = false;
                minutes.disabled = false;
                seconds.disabled = false;

                playCompletionChime();
            }
        }, 1000);

        document.body.classList.add("running");

        hours.disabled = true;
        minutes.disabled = true;
        seconds.disabled = true;
    }, true);

    function pauseTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        document.body.classList.remove("running");

        hours.disabled = false;
        minutes.disabled = false;
        seconds.disabled = false;
    }

    resetButton.addEventListener("click", () => {
        clearInterval(timerInterval);
        timerInterval = null;
        hours.disabled = false;
        minutes.disabled = false;
        seconds.disabled = false;
        remainingSeconds = defaultseconds;
        updateDisplay();
        if (defaultseconds >= 3600) {
            showHours = true;
            hours.classList.remove("hidden");
            colonHours.classList.remove("hidden");
            hoursButton.textContent = "-h";
        }

        updateDisplay();
    });

    function setTimerFromInput() {
        if   (currentMode !== "timer") return;
        const hrs = Math.max(0, parseInt(hours.value) || 0);
        const mins = Math.max(0, parseInt(minutes.value) || 0);
        const secs = Math.max(0, parseInt(seconds.value) || 0);

        defaultseconds = hrs * 3600 + mins * 60 + secs;
        remainingSeconds = defaultseconds;
        updateDisplay();
    }

    [hours, minutes, seconds].forEach(input => {
        input.addEventListener("focus", () => {
            input.select();
        });

        input.addEventListener("input", () => {
            input.value = input.value.replace(/\D/g, "").slice(0, 2);
        });

        input.addEventListener("blur", setTimerFromInput);

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                input.blur();
            }
        });
    });

    document.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest("input")) return;

        if (timerInterval !== null) {
            pauseTimer(); 
        } else {
            startButton.click();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.code === "Space" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
            e.preventDefault();
            if (timerInterval !== null) {
                pauseTimer(); 
            } else {
                startButton.click();
            }
        }
    });

    hoursButton.addEventListener("click", (e) => {
        e.stopPropagation();
        if (timerInterval !== null) return;

        showHours = !showHours;

        hours.classList.toggle("hidden", !showHours);
        colonHours.classList.toggle("hidden", !showHours);

        hoursButton.textContent = showHours ? "-h" : "+h";

        if (showHours) {
            hours.focus();
            hours.select();
        } else {
            hours.value = "00";
            setTimerFromInput();
        }
    });


    let audioCTX = null;

    function playCompletionChime() {
        const isMuted = soundToggle.getAttribute("aria-pressed") === "true";
        if (isMuted) return;

        if (!audioCTX) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioCTX = new AudioContext();
        }

        if (audioCTX.state === "suspended") {
            audioCTX.resume();
        }

        const now = audioCTX.currentTime;
        const notes = [523.25, 659.25, 1046.50]; 

        notes.forEach((freq, i) => {
        const osc = audioCTX.createOscillator();
        const gain = audioCTX.createGain();
        
        osc.type = "sine";
        const startTime = now + i * 0.3;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.1, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.5);

        osc.connect(gain);
        gain.connect(audioCTX.destination);

        osc.start(startTime);
        osc.stop(startTime + 2.6);
        });
    }

    const settingsButton = document.getElementById("settings-button");
    const settingsBackdrop = document.getElementById("settings-backdrop");
    const settingsPanel = document.getElementById("settings-panel");
    const settingsClose = document.getElementById("settings-close");
    const optBlink = document.getElementById("opt-blink");
    const optLoop = document.getElementById("opt-loop");
    const optDefaultMins = document.getElementById("opt-default-minutes");

    function openSettings() {
        if (timerInterval !== null) return; // Don't open while timer is running
        settingsBackdrop.classList.remove("hidden");
    }

    function closeSettings() {
        settingsBackdrop.classList.add("hidden");
    }

    settingsButton.addEventListener("click", (e) => {
        e.stopPropagation();
        openSettings();
    });

    settingsClose.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSettings();
    });

    settingsBackdrop.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === settingsBackdrop) closeSettings();
    });

    settingsPanel.addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !settingsBackdrop.classList.contains("hidden")) {
            closeSettings();
        }
    });

    optBlink.addEventListener("change", () => {
        document.body.classList.toggle("blink-colon", optBlink.checked);
        saveSettings();
    });

    optDefaultMins.addEventListener("change", () => {
        const mins = Math.max(1, parseInt(optDefaultMins.value, 10) || 5);
        optDefaultMins.value = mins;
        defaultseconds = mins * 60;
        if (timerInterval === null) {
            remainingSeconds = defaultseconds;
            updateDisplay();
        }
        saveSettings();
    });

    function saveSettings() {
        const settings = {
            lightMode: document.body.classList.contains("light-mode"),
            muted: soundToggle.getAttribute("aria-pressed") === "true",
            blinkColon: optBlink.checked,
            autoLoop: optLoop.checked,
            defaultMins: parseInt(optDefaultMins.value, 10) || 5
        };
        localStorage.setItem("minimal-timer-settings", JSON.stringify(settings));
    }

    function loadSettings() {
        const saved = localStorage.getItem("minimal-timer-settings");
        if (!saved) return;

        let settings;
        try {
            settings = JSON.parse(saved);
        } catch {
            return;
        }

        if (settings.lightMode) {
            document.body.classList.add("light-mode");
            modeToggle.setAttribute("aria-pressed", "true");
            modeImage.src = moonIcon;
        }

        if (settings.muted) {
            soundToggle.setAttribute("aria-pressed", "true");
            soundToggle.setAttribute("aria-label", "Unmute");
            soundToggle.querySelector(".sound-on").style.display = "none";
            soundToggle.querySelector(".sound-off").style.display = "";
        }

        optBlink.checked = Boolean(settings.blinkColon);
        document.body.classList.toggle("blink-colon", optBlink.checked);

        optLoop.checked = Boolean(settings.autoLoop);
        document.body.classList.toggle("auto-loop", optLoop.checked);

        if (settings.defaultMins >=1) {
            optDefaultMins.value = settings.defaultMins;
            defaultseconds = settings.defaultMins * 60;
            remainingSeconds = defaultseconds;
            if (defaultseconds >= 3600) {
                showHours = true;
                hours.classList.remove("hidden");
                colonHours.classList.remove("hidden");
                hoursButton.textContent = "-h";
            }
            updateDisplay();
        }
    }

    loadSettings();

const DEFAULT_SPOTIFY_URL = "https://open.spotify.com/playlist/37i9dQZF1DX0Yxoavh5qJV"; 
const optSpotify = document.getElementById("opt-spotify");
const spotifyPlayer = document.getElementById("spotify-player");
const spotifyFrame = document.getElementById("spotify-iframe");
const spotifyClose = document.getElementById("spotify-close");

function getSpotifyEmbedUrl(url) {
    if (!url) return "";
    const match = url.match(/open\.spotify\.com\/(playlist|album|track)\/([a-zA-Z0-9]+)/);
    if (!match) return "";
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
}

function applySpotifyUrl(url) {
    const embedUrl = getSpotifyEmbedUrl(url);
    if (embedUrl) {
        spotifyFrame.src = embedUrl;
        spotifyPlayer.classList.remove("hidden");
    } else {
        spotifyFrame.src = "";
        spotifyPlayer.classList.add("hidden");
    }
}

optSpotify.addEventListener("change", () => {
    const url = optSpotify.value.trim();
    applySpotifyUrl(url);
    localStorage.setItem("minimal-timer-spotify", url);
});

spotifyClose.addEventListener("click", (e) => {
    e.stopPropagation();
    spotifyFrame.src = "";
    spotifyPlayer.classList.add("hidden");
    optSpotify.value = "";
    localStorage.setItem("minimal-timer-spotify", "");
});

const savedSpotify = localStorage.getItem("minimal-timer-spotify");
if (savedSpotify) {
    optSpotify.value = savedSpotify;
    applySpotifyUrl(savedSpotify);
} else if (savedSpotify === null) {
    optSpotify.value = DEFAULT_SPOTIFY_URL;
    applySpotifyUrl(DEFAULT_SPOTIFY_URL);
}

document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "f" && document.activeElement.tagName !== "INPUT") {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }
});

const pipButton = document.getElementById("pip-button");
let pipWindow = null;

function syncPipDisplay() {
    if (!pipWindow || pipWindow.closed) return;
    const pipTime = pipWindow.document.getElementById("pip-time");
    if (!pipTime) return;
    pipTime.textContent = showHours
        ? `${hours.value}:${minutes.value}:${seconds.value}`
        : `${minutes.value}:${seconds.value}`;
}

async function togglePipTimer() {
    if (pipWindow && !pipWindow.closed) {
        pipWindow.close();
        pipWindow = null;
        return;
    }

    if ("documentPictureInPicture" in window) {
        try {
            pipWindow = await window.documentPictureInPicture.requestWindow({
                width: 240,
                height: 110
            });

            const isLight = document.body.classList.contains("light-mode");
            const bg = isLight ? "#FAFAF9" : "#0c0a09";
            const fg = isLight ? "#1C1917" : "#f5f5f4";

            pipWindow.document.body.style.cssText = `
            margin: 0;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: ${bg};
            color: ${fg};
            font-family: "JetBrains Mono", monospace;
            font-size: 2.75rem;
            font-weight: 200;
            font-variant-numeric: tabular-nums;
            cursor: pointer;
            user-select: none;
            `;

            const display = pipWindow.document.createElement("div");
            display.id = "pip-time";
            pipWindow.document.body.appendChild(display);
            syncPipDisplay();

            pipWindow.document.body.addEventListener("click", () => {
                if (timerInterval !== null) {
                    pauseTimer();
                } else {
                    startButton.click();
                }
            });

            const pipSyncInterval = setInterval(() => {
                if (!pipWindow || pipWindow.closed) {
                    clearInterval(pipSyncInterval);
                    return;
                }
                syncPipDisplay();
            }, 250);
        } catch (error) {
            console.error("Error creating Picture-in-Picture window:", error);
        }
    } else {
        window.open(
            window.location.href,
            "MinimalTimerPopup",
            "width=300,height=160,menubar=no,toolbar=no,location=no,status=no"
        );
    }
}

if (pipButton) {
    pipButton.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePipTimer();
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "p" && document.activeElement.tagName !== "INPUT") {
        togglePipTimer();
    }
});

let currentMode = "timer";
const modeButtons = document.querySelectorAll(".mode-btn");
const alarmPicker = document.getElementById("alarm-picker");
const alarmTimeInput = document.getElementById("alarm-time");
const alarmStatus = document.getElementById("alarm-status");

let stopwatchStart = null;
let stopwatchElapsed = 0;
let stopwatchInterval = null;
let alarmInterval = null;
let alarmTarget = null;

function formatHMS(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    hours.value = String(h).padStart(2, "0");
    minutes.value = String(m).padStart(2, "0");
    seconds.value = String(s).padStart(2, "0");
}

function formatAlarmTime(date) {
    const h12 = date.getHours() % 12 || 12;
    const m = date.getMinutes();
    hours.value = String(h12).padStart(2, "0");
    minutes.value = String(m).padStart(2, "0");
}

function formatAlarmLabel(hhmm) {
    const [hstr, mStr] = hhmm.split(":");
    const h = parseInt(hstr, 10);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    const m = parseInt(mStr, 10);
    return `${h12}:${mStr} ${suffix}`;
}

function stopAllModes() {
    clearInterval(timerInterval);
    timerInterval = null;
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    clearInterval(alarmInterval);
    alarmInterval = null;
    document.body.classList.remove("running");
    hours.disabled = false;
    minutes.disabled = false;
    seconds.disabled = false;
}

function switchMode(mode) {
    stopAllModes();
    currentMode = mode;

    modeButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === mode);
    });

    if (mode === "timer") {
        alarmPicker.classList.add("hidden");
        hoursButton.classList.remove("hidden");
        hours.classList.toggle("hidden", !showHours);
        colonHours.classList.toggle("hidden", !showHours);
        hours.readOnly = false;
        minutes.readOnly = false;
        seconds.readOnly = false;
        seconds.classList.remove("hidden");
        seconds.previousElementSibling.classList.remove("hidden");
        updateDisplay();
    } else if (mode === "stopwatch") {
        alarmPicker.classList.add("hidden");
        hoursButton.classList.add("hidden");
        hours.classList.remove("hidden");
        colonHours.classList.remove("hidden");
        hours.readOnly = true;
        minutes.readOnly = true;
        seconds.readOnly = true;
        seconds.classList.remove("hidden");
        formatHMS(Math.floor(stopwatchElapsed / 1000));
    } else if (mode === "alarm") {
        alarmPicker.classList.remove("hidden");
        hoursButton.classList.add("hidden");
        hours.classList.remove("hidden");
        colonHours.classList.remove("hidden");
        hours.readOnly = true;
        minutes.readOnly = true;
        seconds.readOnly = true;
        seconds.classList.add("hidden");
        seconds.previousElementSibling.classList.add("hidden");
        alarmStatus.textContent = alarmTarget
            ? `alarm set for ${formatAlarmLabel(alarmTarget)}`
            : "pick a time";
        formatAlarmTime(new Date());
    }
}

modeButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        switchMode(btn.dataset.mode);
    });
});

startButton.addEventListener("click", (e) => {
    if (currentMode === "timer") return;

    e.stopImmediatePropagation();

    if (currentMode === "stopwatch") {
        if (stopwatchInterval) {
            stopwatchElapsed += Date.now() - stopwatchStart;
            clearInterval(stopwatchInterval);
            stopwatchInterval = null;
            document.body.classList.remove("running");
        } else {
            stopwatchStart = Date.now();
            document.body.classList.add("running");
            hours.disabled = true;
            minutes.disabled = true;
            seconds.disabled = true;
            stopwatchInterval = setInterval(() => {
                const totalSec = Math.floor((stopwatchElapsed + Date.now() - stopwatchStart) / 1000);
                formatHMS(totalSec);
            }, 250);
        }
    }

    if (currentMode === "alarm") {
        if (!alarmTimeInput.value) {
            alarmStatus.textContent = "Alarm set for ${formatAlarmLabel(alarmTarget)}";
            return;
        }
        alarmTarget = alarmTimeInput.value;
        alarmStatus.textContent = `alarm set for ${alarmTarget}`;
        document.body.classList.add("running"); 

        clearInterval(alarmInterval);
        alarmInterval = setInterval(() => {
            const now = new Date();
            const hh = String(now.getHours()).padStart(2, "0");
            const mm = String(now.getMinutes()).padStart(2, "0");
            formatAlarmTime(now);

            if (`${hh}:${mm}` === alarmTarget && now.getSeconds() === 0) {
                clearInterval(alarmInterval);
                alarmInterval = null;
                document.body.classList.remove("running");
                alarmStatus.textContent = "time's up";
                if (typeof playCompletionChime === "function") {
                    playCompletionChime();
                }
            }
        }, 500);
    }
}, true);

resetButton.addEventListener("click", (e) => {
    if (currentMode === "timer") return;
    e.stopImmediatePropagation();
    stopAllModes();

    if (currentMode === "stopwatch") {
        stopwatchElapsed = 0;
        formatHMS(0);
    } else if (currentMode === "alarm") {
        alarmTarget = null;
        alarmStatus.textContent = "pick a time";
    }
}, true);