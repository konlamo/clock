# clock
This repo includes the V2 of TheBridgeBelgium's clock (clock.py) and the V3 of TheBridgeBelgium's clock. V3 is currently the last version.
V3 runs in the web browser, instead of a runnable python file with tkinter.

## How it looks
- Cyan digits (`#00FFFF`) on a black background. Change them in `styles.css` (`--clock-color`, `--background-color`).
- The digits are drawn as 7-segment bars, like an LED clock, instead of using a font. Every bar has the same
  thickness, so the digits can be made very tall (up to 5x taller than wide) without the horizontal bars
  getting thicker than the vertical ones, which is what happened when the digital-7 font was stretched.
- Every digit has the same width (monospace), so the time never moves around.
- The time is drawn on a canvas and fills the whole screen. It stays centered on any screen size or shape.
  Bar thickness, spacing and maximum stretch can be changed at the top of `clock.js`.
- The mouse pointer is hidden, and the clock tries to keep the screen awake.
- Click anywhere to go full screen when it is opened by hand.

The old digital-7-mono font is still in the fonts folder but is no longer used.

## Start the clock automatically when the PC boots
Run the installer for the PC's operating system **once**, from inside this folder:

| OS      | Install                                    | Remove |
|---------|--------------------------------------------|--------|
| Windows | double-click `autostart\install-windows.bat` (uses Microsoft Edge) | `autostart\uninstall-windows.bat` |
| Linux   | `bash autostart/install-linux.sh` (Chromium, Chrome, Edge or Firefox) | `rm ~/.config/autostart/clock.desktop` |
| macOS   | `bash autostart/install-macos.sh` (needs Google Chrome) | see the top of the script |

The clock then opens full screen (kiosk mode) at every login. Turn on **automatic login** for the
user account so it also starts after a reboot without anyone typing a password.
To close the clock in kiosk mode press `Alt+F4` (Windows/Linux) or `Cmd+Q` (macOS).

Do not move the clock folder after installing; run the installer again if you do.

Docker is still on the to-do, so I can update the code from home, instead of having to update it on the device itself.
