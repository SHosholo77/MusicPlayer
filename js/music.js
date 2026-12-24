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
const artistTitleEl = document.querySelector(".artist-name h3") || document.querySelector(".artist-name");
const descriptionEl = document.querySelector(".description");

function getArtistName(track) {
    return (
        track?.user?.name ||
        track?.user?.handle ||
        "Unknown Artist"
    );
}

function getTrackDescription(track) {
    const rawDesc = typeof track?.description === "string" ? track.description.trim() : "";
    if (rawDesc) return rawDesc;

    const parts = [];
    if (track?.title) parts.push(`Title: ${track.title}`);
    if (track?.genre) parts.push(`Genre: ${track.genre}`);
    if (track?.mood) parts.push(`Mood: ${track.mood}`);
    if (track?.duration) parts.push(`Duration: ${formatTime(track.duration)}`);

    return parts.length
        ? parts.join(" • ")
        : "No description available for this track.";
}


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
    if (artistTitleEl) {
        artistTitleEl.textContent = getArtistName(track);
    }

    if (descriptionEl) {
        descriptionEl.textContent = syncTrackDescription(track);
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

const LONG_DESC_CHAR_LIMIT = 180;
const LONG_DESC_LINE_LIMIT = 3;
let descriptionModalEl = null;

function ensureDescriptionModal() {
    if (descriptionModalEl) return descriptionModalEl;

    const modal = document.createElement("div");
    modal.className = "description-overlay";
    modal.style.cssText = [
        "position: fixed",
        "inset: 0",
        "z-index: 9999",
        "display: none",
        "align-items: center",
        "justify-content: center",
        "padding: 24px",
        "background: rgba(0, 0, 0, 0.72)",
        "backdrop-filter: blur(6px)"
    ].join(";");

    const box = document.createElement("div");
    box.className = "description-modal";
    box.style.cssText = [
        "width: min(560px, 92vw)",
        "max-height: 75vh",
        "overflow-y: auto",
        "padding: 20px 22px",
        "border-radius: 14px",
        "background: #111",
        "color: #fff",
        "border: 1px solid rgba(255, 255, 255, 0.18)",
        "box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65)",
        "direction: rtl",
        "text-align: right"
    ].join(";");

    const header = document.createElement("div");
    header.style.cssText = [
        "display: flex",
        "align-items: center",
        "justify-content: space-between",
        "gap: 12px",
        "margin-bottom: 12px",
        "padding-bottom: 10px",
        "border-bottom: 1px solid rgba(255, 255, 255, 0.14)"
    ].join(";");

    const title = document.createElement("div");
    title.className = "description-modal-title";
    title.textContent = "دیسکریپشن اینه";
    title.style.cssText = "font-weight: 700; font-size: 16px;";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = [
        "border: none",
        "background: rgba(255, 255, 255, 0.12)",
        "color: #fff",
        "width: 30px",
        "height: 30px",
        "border-radius: 8px",
        "cursor: pointer",
        "font-size: 15px"
    ].join(";");
    closeBtn.addEventListener("click", hideDescriptionModal);

    const body = document.createElement("div");
    body.className = "description-modal-body";
    body.style.cssText = [
        "white-space: pre-wrap",
        "line-height: 1.7",
        "font-size: 14px",
        "direction: ltr",
        "text-align: left"
    ].join(";");

    header.append(title, closeBtn);
    box.append(header, body);
    modal.appendChild(box);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) hideDescriptionModal();
    });

    document.body.appendChild(modal);
    descriptionModalEl = modal;
    return modal;
}

function hideDescriptionModal() {
    if (!descriptionModalEl) return;
    descriptionModalEl.style.display = "none";
}

function isDescriptionTooLong(text) {
    if (!descriptionEl) return false;
    const normalized = text.trim();
    if (!normalized) return false;

    const lineCount = normalized.split(/\r?\n/).length;
    if (lineCount > LONG_DESC_LINE_LIMIT || normalized.length > LONG_DESC_CHAR_LIMIT) {
        return true;
    }

    const computed = getComputedStyle(descriptionEl);
    const lineHeight = parseFloat(computed.lineHeight);
    if (!Number.isNaN(lineHeight) && lineHeight > 0) {
        return descriptionEl.scrollHeight > lineHeight * LONG_DESC_LINE_LIMIT + 4;
    }
    return false;
}
