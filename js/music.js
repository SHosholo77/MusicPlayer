const APP_NAME = "spiral_player";

const coverImg = document.querySelector(".artistImg");
const progressBarBg = document.querySelector(".progress-bar-bg");
const progressFill = document.querySelector(".progress-fill");
const currentTimeEl = document.querySelector(".current-time span");
const durationTimeEl = document.querySelector(".duration-time span");
const playButton = document.querySelector(".play");
const nextBtn = document.querySelector(".next");
const previousBtn = document.querySelector(".previous");

const audio = new Audio();
audio.crossOrigin = "anonymous";

let api_host = "";
let tracks = [];
let history = [];
let historyIndex = -1;
let lastIndex = -1;

function formatTime(sec) {
    if (isNaN(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
}

async function getAudiusHost() {
    const res = await fetch("https://api.audius.co");
    const json = await res.json();
    if (!json.data || !json.data.length) throw new Error("No host");
    return json.data[Math.floor(Math.random() * json.data.length)];
}

async function fetchTrendingTracks() {
    try {
        api_host = await getAudiusHost();
        const res = await fetch(
            `${api_host}/v1/tracks/trending?limit=50&app_name=${encodeURIComponent(APP_NAME)}`
        );
        const json = await res.json();
        tracks = (json.data || []).filter((t) => t.id && t.duration > 30);
        if (!tracks.length) throw new Error("Empty tracks");
        loadRandomTrack(false);
    } catch (err) {
        console.error("Audius fetch error:", err);
        applyFallbackCover();
        alert("error");
    }

}

function pickRandomIndex() {
    if (tracks.length <= 1) return 0;
    let idx;
    do {
        idx = Math.floor(Math.random() * tracks.length);
    } while (idx === lastIndex);
    lastIndex = idx;
    return idx;
}

const faild_load = "assests/images/fail_load.jpg";

function applyFallbackCover() {
    if (!coverImg) return;
    if (coverImg.dataset.fallbackApplied === "1") return;
    coverImg.dataset.fallbackApplied = "1";
    coverImg.src = faild_load;
}

function setCoverImage(url) {
    if (!coverImg) return;
    if (!url) {
        applyFallbackCover();
        return;
    }
    coverImg.dataset.fallbackApplied = "0";
    coverImg.src = url;
}

if (coverImg) {
    coverImg.addEventListener("error", applyFallbackCover);
    applyFallbackCover();
}

function playTrackAtHistoryIndex(autoPlay = false) {
    const track = history[historyIndex];
    if (!track) return;

    const art =
        track.artwork?.["1000x1000"] ||
        track.artwork?.["480x480"] ||
        track.artwork?.["150x150"] ||
        "";
    setCoverImage(art);

    progressFill.style.width = "0%";
    if (currentTimeEl) currentTimeEl.textContent = "0:00";
    if (durationTimeEl) durationTimeEl.textContent = formatTime(track.duration);

    audio.src = `${api_host}/v1/tracks/${track.id}/stream?app_name=${encodeURIComponent(APP_NAME)}`;
    audio.load();

    if (autoPlay) {
        audio.play().catch((err) => console.error("Playback failed:", err));
    }
}

function loadRandomTrack(autoPlay = false) {
    if (!tracks.length) return;
    const track = tracks[pickRandomIndex()];
    history = history.slice(0, historyIndex + 1);
    history.push(track);
    historyIndex = history.length - 1;
    playTrackAtHistoryIndex(autoPlay);
}

playButton.addEventListener("click", () => {
    if (!audio.src) {
        loadRandomTrack(true);
        return;
    }
    if (audio.paused) {
        audio.play().catch((err) => console.error("Playback failed:", err));
    } else {
        audio.pause();
    }
});

nextBtn.addEventListener("click", () => {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        playTrackAtHistoryIndex(true);
    } else {
        loadRandomTrack(true);
    }
});

previousBtn.addEventListener("click", () => {
    if (historyIndex > 0) {
        historyIndex--;
        playTrackAtHistoryIndex(true);
    }
});

audio.addEventListener("play", () => {
    playButton.className = "fa fa-pause";
});

audio.addEventListener("pause", () => {
    playButton.className = "fa fa-play";
});

audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
        if (durationTimeEl) durationTimeEl.textContent = formatTime(audio.duration);
    }
});

audio.addEventListener("ended", () => {
    loadRandomTrack(true);
});

progressBarBg.addEventListener("click", (e) => {
    if (!audio.duration) return;
    const rect = progressBarBg.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
});

fetchTrendingTracks();