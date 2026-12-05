# Android guide — current development build

This project is currently a browser game, not a signed Android APK.

1. Host the project root with a static web server (for local testing: `python3 -m http.server 8000`).
2. Open the host address in Chrome on Android. A phone on the same Wi-Fi uses the computer's LAN IP, not `localhost`.
3. Use the on-screen virtual joystick to move and the action buttons to interact/run.
4. Open Social and set the multiplayer WebSocket URL. On a public deployment it must be `wss://...`; `ws://` is suitable only for local development/trusted LAN testing.
5. Rotate the device or resize the browser if needed. Browser UI safe-area and physical-device performance have not been tested on hardware in this batch.

No APK, Play Store package, Android signing configuration, or native wrapper is included. Do not treat browser emulation as proof of physical Android compatibility.
