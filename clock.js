// Full-screen digital clock.
//
// The digits are drawn as 7-segment bars (like an LED clock) instead of using
// a stretched font. Every bar has the same thickness, so the digits can be made
// as tall as the screen without the horizontal bars getting thicker than the
// vertical ones. The time fills as much of the screen as possible, centered.

const MARGIN_SIDES = 0.04;    // empty border left and right, as a fraction of the screen width (4%)
const MARGIN_TOP_BOTTOM = 0.08; // empty border top and bottom, as a fraction of the screen height (8%)
const THICKNESS = 0.26;       // bar thickness, as a fraction of a digit's width
const SEGMENT_GAP = 0.23;     // small gap between bars, as a fraction of the bar thickness
const DIGIT_SPACING = 0.7;    // space between two digits, in bar thicknesses
const COLON_WIDTH = 3.2;      // width of the space taken by a colon, in bar thicknesses
const MAX_HEIGHT_RATIO = 5;   // a digit is at most 5x taller than wide (like the old stretched font)
const MIN_HEIGHT_RATIO = 1.6; // on very wide screens, keep digits at least this tall compared to their width

const canvas = document.getElementById("clock");
const ctx = canvas.getContext("2d");
const styles = getComputedStyle(document.documentElement);
const CLOCK_COLOR = styles.getPropertyValue("--clock-color").trim() || "#00FFFF";
const BACKGROUND_COLOR = styles.getPropertyValue("--background-color").trim() || "#000000";

// Which of the 7 bars are lit for each digit.
//   a = top, b = top right, c = bottom right, d = bottom,
//   e = bottom left, f = top left, g = middle
const DIGITS = {
    "0": "abcdef", "1": "bc",     "2": "abdeg", "3": "abcdg",  "4": "bcfg",
    "5": "acdfg",  "6": "acdefg", "7": "abc",   "8": "abcdefg", "9": "abcdfg",
};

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

    const availableWidth = width * (1 - 2 * MARGIN_SIDES);
    const availableHeight = height * (1 - 2 * MARGIN_TOP_BOTTOM);

    // Total width of "88:88:88" measured in digit widths:
    // 6 digits + 3 gaps inside the pairs + 2 colons.
    const widthInDigits = 6 + THICKNESS * (3 * DIGIT_SPACING + 2 * COLON_WIDTH);

    let digitWidth = availableWidth / widthInDigits;
    let digitHeight = Math.min(availableHeight, digitWidth * MAX_HEIGHT_RATIO);
    if (digitHeight < digitWidth * MIN_HEIGHT_RATIO) { // very wide screen: limited by height instead
        digitWidth = digitHeight / MIN_HEIGHT_RATIO;
    }
    const t = digitWidth * THICKNESS;
    const totalWidth = digitWidth * widthInDigits;

    layout = {
        dpr, width, height, t,
        digitWidth, digitHeight,
        x: (width - totalWidth) / 2,
        y: (height - digitHeight) / 2,
    };
}

// A bar with pointed ends, from (x0, y0) to (x1, y1), horizontal or vertical.
function bar(x0, y0, x1, y1, t) {
    const h = t / 2;
    ctx.beginPath();
    if (y0 === y1) { // horizontal
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + h, y0 - h);
        ctx.lineTo(x1 - h, y0 - h);
        ctx.lineTo(x1, y0);
        ctx.lineTo(x1 - h, y0 + h);
        ctx.lineTo(x0 + h, y0 + h);
    } else { // vertical
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + h, y0 + h);
        ctx.lineTo(x0 + h, y1 - h);
        ctx.lineTo(x0, y1);
        ctx.lineTo(x0 - h, y1 - h);
        ctx.lineTo(x0 - h, y0 + h);
    }
    ctx.closePath();
    ctx.fill();
}

function drawDigit(digit, x, y, w, hgt, t) {
    const on = DIGITS[digit] || "";
    const g = t * SEGMENT_GAP;
    const left = x + t / 2, right = x + w - t / 2;
    const top = y + t / 2, middle = y + hgt / 2, bottom = y + hgt - t / 2;

    if (on.includes("a")) bar(left + g, top, right - g, top, t);
    if (on.includes("g")) bar(left + g, middle, right - g, middle, t);
    if (on.includes("d")) bar(left + g, bottom, right - g, bottom, t);
    if (on.includes("f")) bar(left, top + g, left, middle - g, t);
    if (on.includes("b")) bar(right, top + g, right, middle - g, t);
    if (on.includes("e")) bar(left, middle + g, left, bottom - g, t);
    if (on.includes("c")) bar(right, middle + g, right, bottom - g, t);
}

function drawColon(x, y, hgt, t) {
    const cx = x + (COLON_WIDTH * t) / 2;
    for (const at of [hgt / 3, (hgt * 2) / 3]) {
        ctx.fillRect(cx - t / 2, y + at - t / 2, t, t);
    }
}

function draw() {
    if (!layout) computeLayout();
    const { dpr, width, height, t, digitWidth, digitHeight, y } = layout;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = CLOCK_COLOR;

    let x = layout.x;
    const text = getTime();
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ":") {
            drawColon(x, y, digitHeight, t);
            x += COLON_WIDTH * t;
        } else {
            drawDigit(ch, x, y, digitWidth, digitHeight, t);
            x += digitWidth;
            if (text[i + 1] !== ":" && i + 1 < text.length) x += DIGIT_SPACING * t;
        }
    }
}

// Redraw exactly when the second changes, so the clock never lags or skips.
function tick() {
    draw();
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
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

window.addEventListener("resize", () => { layout = null; draw(); });
document.addEventListener("click", goFullscreen); // click anywhere to go fullscreen (when not started in kiosk mode)
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") keepScreenOn();
});

tick();
keepScreenOn();
