@echo off
REM Makes the clock start full screen every time this Windows PC boots / logs in.
REM Double-click this file once. To undo: run uninstall-windows.bat.

set "CLOCK=%~dp0..\index.html"
for %%I in ("%CLOCK%") do set "CLOCK=%%~fI"
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "LAUNCHER=%STARTUP%\start-clock.bat"

> "%LAUNCHER%" echo @echo off
>> "%LAUNCHER%" echo REM Wait a few seconds so the desktop is ready.
>> "%LAUNCHER%" echo timeout /t 5 /nobreak ^>nul
>> "%LAUNCHER%" echo start "" msedge --kiosk "%CLOCK%" --edge-kiosk-type=fullscreen --no-first-run --disable-features=Translate

REM Keep the screen on (no sleep / no screen off while plugged in).
powercfg /change monitor-timeout-ac 0
powercfg /change standby-timeout-ac 0

echo.
echo Done. The clock will open full screen at the next login.
echo Launcher created: "%LAUNCHER%"
echo Tip: set Windows to log in automatically (netplwiz) so it also starts without typing a password.
pause
