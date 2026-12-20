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
# Keep the screen on in GNOME (Debian's default desktop, also under Wayland).
if command -v gsettings >/dev/null; then
  gsettings set org.gnome.desktop.session idle-delay 0 2>/dev/null
  gsettings set org.gnome.desktop.screensaver lock-enabled false 2>/dev/null
  gsettings set org.gnome.settings-daemon.plugins.power sleep-inactive-ac-type nothing 2>/dev/null
fi
URL="file://$DIR/index.html"
for b in chromium chromium-browser google-chrome google-chrome-stable microsoft-edge; do
  if command -v "\$b" >/dev/null; then
    exec "\$b" --kiosk --no-first-run --noerrdialogs --disable-infobars --disable-session-crashed-bubble --disable-translate "\$URL"
  fi
done
for b in firefox firefox-esr; do command -v "\$b" >/dev/null && exec "\$b" --kiosk "\$URL"; done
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
