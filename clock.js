// Full-screen digital clock.
//
// The time is drawn on a canvas. We measure the real shape of the digits
// (not the font's empty padding) and stretch them so the time fills as much
// of the screen as possible, centered, on any screen size.

const FONT_FAMILY = "digitalFont";
const REFERENCE_TEXT = "88:88:88"; // widest possible time; the font is monospace so every time has this width
const MARGIN = 0.04;               // empty border around the time, as a fraction of the screen (4%)
const MAX_STRETCH = 3;             // the digits may be at most 3x taller than normal (the old version used 2x)

const canvas = document.getElementById("clock");
const ctx = canvas.getContext("2d");
const styles = getComputedStyle(document.documentElement);
const CLOCK_COLOR = styles.getPropertyValue("--clock-color").trim() || "#00FFFF";
const BACKGROUND_COLOR = styles.getPropertyValue("--background-color").trim() || "#000000";

let layout = null;

function pad(number) { // 5 -> "05"
    return String(number).padStart(2, "0");
}

function getTime() {
    const now = new Date();
    return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

// Work out how big to draw the time for the current screen size.
function computeLayout() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    // Measure the digits at a reference size.
    const baseSize = 100;
    ctx.font = `${baseSize}px ${FONT_FAMILY}`;
    const m = ctx.measureText(REFERENCE_TEXT);
    const inkLeft = m.actualBoundingBoxLeft;
    const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const inkAscent = m.actualBoundingBoxAscent;
    const inkHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;

    const availableWidth = width * (1 - 2 * MARGIN);
    const availableHeight = height * (1 - 2 * MARGIN);

    // Fill the width, then stretch vertically to fill the height (within a limit, so it stays readable).
    let scaleX = availableWidth / inkWidth;
    let scaleY = availableHeight / inkHeight;
    if (scaleY > scaleX * MAX_STRETCH) scaleY = scaleX * MAX_STRETCH;
    if (scaleY < scaleX) scaleX = scaleY; // very wide screens: keep normal proportions instead of squashing

    const drawnWidth = inkWidth * scaleX;
    const drawnHeight = inkHeight * scaleY;

    layout = {
        dpr,
        width,
        height,
        baseSize,
        scaleX,
        scaleY,
        // Position of the text origin so that the digits are exactly centered.
        x: (width - drawnWidth) / 2 + inkLeft * scaleX,
        y: (height - drawnHeight) / 2 + inkAscent * scaleY,
    };
}

function draw() {
    if (!layout) computeLayout();
    const { dpr, width, height, baseSize, scaleX, scaleY, x, y } = layout;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, width, height);

    ctx.font = `${baseSize}px ${FONT_FAMILY}`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = CLOCK_COLOR;
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);
    ctx.fillText(getTime(), 0, 0);
}

// Redraw exactly when the second changes, so the clock never lags or skips.
function tick() {
    draw();
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
}

function onResize() {
    layout = null;
    draw();
}

// Keep the screen from going to sleep (works in browsers that support it).
async function keepScreenOn() {
    try {
        if ("wakeLock" in navigator) await navigator.wakeLock.request("screen");
    } catch (e) { /* not supported or not allowed; ignore */ }
}

function goFullscreen() {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
    }
}

window.addEventListener("resize", onResize);
document.addEventListener("click", goFullscreen); // click anywhere to go fullscreen (when not started in kiosk mode)
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") keepScreenOn();
});

// Wait for the digital font before measuring, otherwise the size would be based on a fallback font.
document.fonts.load(`100px ${FONT_FAMILY}`, REFERENCE_TEXT)
    .catch(() => {})
    .then(() => {
        layout = null;
        tick();
        keepScreenOn();
    });
