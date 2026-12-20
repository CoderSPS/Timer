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

    let defaultseconds = 5 * 60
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
        if (timerInterval !== null || remainingSeconds <= 0) return;
        
        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateDisplay();

            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                document.body.classList.remove("running");

                hours.disabled = "false";
                minutes.disabled = "false";
                seconds.disabled = "false";

                playCompletionChime();
            }
        }, 1000);

        document.body.classList.add("running");

        hours.disabled = true;
        minutes.disabled = true;
        seconds.disabled = true;

        spotifyPlay();
    });

    function pauseTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        document.body.classList.remove("running");

        hours.disabled = false;
        minutes.disabled = false;
        seconds.disabled = false;

        spotifyPause();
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

        spotifyNext();
        updateDisplay();
    });

    function setTimerFromInput() {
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
        if (e.code === "Space" && document.activeElement.tagName !== "INPUT") {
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

        if (!audioCTX.state === "suspended") {
            audioCTX.resume();
        }

        const now = audioCTX.currentTime;
        const notes = [523.25, 659.25, 1046.50]; 

        notes.forEach((freq, i) => {
        const osc = audioCTX.createOscillator();
        const gain = audioCTX.createGain();
        
        osc.type = "sine";
        const StartTime = now + i * 0.3;
        osc.frequency.setValueAtTime(freq, StartTime);

        gain.gain.setValueAtTime(0.0001, StartTime);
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

        const settings = JSON.parse(saved);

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

    function updateSpotifyConnectButton() {
        const token = localStorage.getItem("spotify_access_token");
        if (token) {
            spotifyConnectButton.textContent = "Spotify Connected";
            spotifyConnectButton.classList.add("connected");
        } else {
            spotifyConnectButton.textContent = "Connect to Spotify";
            spotifyConnectButton.classList.remove("connected");
        }
    }

    optLoop.addEventListener("change", ()   => {
        saveSettings();
    });

    loadSettings();

const SPOTIFY_CLIENT_ID = "c8325cc529074125b6f31de2f455e4e8";
const SPOTIFY_REDIRECT_URI = window.location.origin + window.location.pathname;
const SPOTIFY_SCOPES = "user-read-playback-state user-modify-playback-state";
const spotifyConnectButton = document.getElementById("spotify-connect");

function generateRandomString(length) {
    const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const values = crypto.getRandomValues(new Uint8Array(length));
    return values.reduce((acc, x) => acc + possible[x % possible.length], "");
}

async function sha256(plain) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plain);
    return window.crypto.subtle.digest("SHA-256", data);
}     

function base64Encode(input) {
    return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function startSpotifyAuth() {
    const codeVerifier = generateRandomString(64);

    localStorage.setItem("spotify_code_verifier", codeVerifier);
    
    const hashed = await sha256(codeVerifier);
    const codeChallenge = base64Encode(hashed);

    const authUrl = new URL("https://accounts.spotify.com/authorize");
    authUrl.search = new URLSearchParams({
        response_type: "code",
        client_id: SPOTIFY_CLIENT_ID,
        scope: SPOTIFY_SCOPES,
        code_challenge_method: "S256",
        code_challenge: codeChallenge,
        redirect_uri: SPOTIFY_REDIRECT_URI
    }).toString();

    window.location.href = authUrl.toString();
}

async function exchangeSpotifyCode(code) {
    const codeVerifier = localStorage.getItem("spotify_code_verifier");
    if (!codeVerifier) {
        throw new Error("No code verifier found");
    }
    const respons = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            client_id: SPOTIFY_CLIENT_ID,
            grant_type: "authorization_code",
            code: code,
            redirect_uri: SPOTIFY_REDIRECT_URI,
            code_verifier: codeVerifier
        })
    });

    const data = await respons.json();
    if (data.access_token) {
        localStorage.setItem("spotify_access_token", data.access_token);
        if (data.refresh_token) {
            localStorage.setItem("spotify_refresh_token", data.refresh_token);
        }
        window.history.replaceState({}, document.title, SPOTIFY_REDIRECT_URI);
        updateSpotifyConnectButton();
    }
}

function updateSpotifyConnectButton() {
    const Token = localStorage.getItem("spotify_access_token");
    if (Token) {
        spotifyConnectButton.textContent = "Spotify Connected";
        spotifyConnectButton.classList.add("connected");
    } else {
        spotifyConnectButton.textContent = "Connect to Spotify";
        spotifyConnectButton.classList.remove("connected");
    }
}

SpotifyConnectButton.addEventListener("click", () => {
    e.stopPropagation();
    const token = localStorage.getItem("spotify_access_token");
    if (token) {
        localStorage.removeItem("spotify_access_token");
        localStorage.removeItem("spotify_refresh_token");
        updateSpotifyConnectButton();
    } else {
        startSpotifyAuth();
    }
});

async function spotifyPlay() {
    const token = localStorage.getItem("spotify_access_token");
    if (!token) return;
    await fetch("https://api.spotify.com/v1/me/player/play", {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    }).catch(err => {});
}

async function spotifyPause() {
    const token = localStorage.getItem("spotify_access_token");
    if (!token) return;
    await fetch("https://api.spotify.com/v1/me/player/pause", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    }).catch(err => {});
}

async function spotifyNext() {
    const token = localStorage.getItem("spotify_access_token");
    if (!token) return;
    await fetch("https://api.spotify.com/v1/me/player/next", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    }).catch(err => {});
}

const urlParams = new URLSearchParams(window.location.search);
const spotifyCode = urlParams.get("code");
if (spotifyCode) {
    exchangeSpotifyCode(spotifyCode);
} else {
    updateSpotifyConnectButton();
}