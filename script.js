const soundToggle = document.querySelector("#sound-toggle");
const modeToggle = document.querySelector(".mode button");
const modeImage = modeToggle.querySelector("img");
const sunIcon = modeImage.src;
const moonIcon = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iaXNvLTg4NTktMSI/Pg0KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDI2LjEuMCwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPg0KPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIyNHB4IiBoZWlnaHQ9IjI0cHgiIGJhc2VQcm9maWxlPSJiYXNpYyI+DQo8cGF0aCBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMDAwMDAwO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDsiIGQ9Ik0xNS4wMTgsMi45OTgNCglDMTYuNTUxLDQuNTM1LDE3LjUsNi42NTcsMTcuNSw5YzAsNC42OTQtMy44MDYsOC41LTguNSw4LjVjLTIuMzQzLDAtNC40NjUtMC45NDktNi4wMDItMi40ODJDNC4yNiwxOC43ODMsNy44MSwyMS41LDEyLDIxLjUNCgljNS4yNDcsMCw5LjUtNC4yNTMsOS41LTkuNUMyMS41LDcuODEsMTguNzgzLDQuMjYsMTUuMDE4LDIuOTk4eiIvPg0KPC9zdmc+";

modeToggle.setAttribute("aria-label", "Toggle display mode");
modeToggle.setAttribute("aria-pressed", "false");
modeImage.alt = "Toggle display mode";

modeToggle.addEventListener("click", () => {
    const isMoon = modeToggle.getAttribute("aria-pressed") === "true";
    modeToggle.setAttribute("aria-pressed", String(!isMoon));
    modeImage.src = isMoon ? sunIcon : moonIcon;
});

soundToggle.addEventListener("click", () => {
    const isMuted = soundToggle.getAttribute("aria-pressed") === "true";
    soundToggle.setAttribute("aria-pressed", String(!isMuted));
    soundToggle.setAttribute("aria-label", isMuted ? "Mute" : "Unmute");
    soundToggle.querySelector(".sound-on").style.display = isMuted ? "" : "none";
    soundToggle.querySelector(".sound-off").style.display = isMuted ? "none" : "";
});