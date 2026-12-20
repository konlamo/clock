#!/usr/bin/env bash
# Makes the clock start full screen every time this Linux PC logs in to the desktop.
# Run once:  bash autostart/install-linux.sh      To undo:  rm ~/.config/autostart/clock.desktop
set -e

DIR="$(cd "$(dirname "$0")/.." && pwd)"
LAUNCHER="$DIR/autostart/start-clock.sh"

cat > "$LAUNCHER" <<SCRIPT
#!/usr/bin/env bash
sleep 5   # wait for the desktop to be ready
# Keep the screen on (X11 only; ignored elsewhere).
command -v xset >/dev/null && { xset s off; xset -dpms; xset s noblank; } 2>/dev/null
URL="file://$DIR/index.html"
for b in chromium chromium-browser google-chrome google-chrome-stable microsoft-edge; do
  if command -v "\$b" >/dev/null; then
    exec "\$b" --kiosk --no-first-run --noerrdialogs --disable-infobars --disable-session-crashed-bubble --disable-translate "\$URL"
  fi
done
command -v firefox >/dev/null && exec firefox --kiosk "\$URL"
echo "No supported browser found (install chromium or firefox)." >&2
SCRIPT
chmod +x "$LAUNCHER"

mkdir -p "$HOME/.config/autostart"
cat > "$HOME/.config/autostart/clock.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Clock
Exec=$LAUNCHER
X-GNOME-Autostart-enabled=true
DESKTOP

echo "Done. The clock will open full screen at the next login."
echo "Tip: enable automatic login in your desktop settings so it starts without a password."
