#!/usr/bin/env bash
# Makes the clock start full screen every time this Mac logs in.
# Run once:  bash autostart/install-macos.sh
# To undo:   launchctl unload ~/Library/LaunchAgents/be.thebridge.clock.plist && rm ~/Library/LaunchAgents/be.thebridge.clock.plist
set -e

DIR="$(cd "$(dirname "$0")/.." && pwd)"
PLIST="$HOME/Library/LaunchAgents/be.thebridge.clock.plist"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[ -x "$CHROME" ] || { echo "Google Chrome is required: install it in /Applications first." >&2; exit 1; }

mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>be.thebridge.clock</string>
  <key>ProgramArguments</key><array>
    <string>$CHROME</string><string>--kiosk</string><string>--no-first-run</string>
    <string>file://$DIR/index.html</string>
  </array>
  <key>RunAtLoad</key><true/>
</dict></plist>
P
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST"
# Keep the display awake.
sudo pmset -a displaysleep 0 sleep 0 || echo "Could not change sleep settings; set Display sleep to Never in System Settings."
echo "Done. The clock will open full screen at every login."
