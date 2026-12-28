# Agartha Messenger

![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-Offline%20Ready-5a0fc8?style=flat-square&logo=pwa&logoColor=white)
![Crypto](https://img.shields.io/badge/E2EE-ECDH%20P--256%20%2B%20AES--GCM--256-10b981?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Firebase%20RTDB-ffca28?style=flat-square&logo=firebase&logoColor=black)
![UI](https://img.shields.io/badge/UI-Liquid%20Glass%2060fps-38bdf8?style=flat-square)

**[Live App (GitHub Pages)](https://b198-thedev.github.io/agartha-messenger/agartha-web/)**

An end-to-end encrypted (E2EE) Progressive Web App (PWA) messenger built for private friend groups, featuring multi-device group key synchronization, voice calls, place/venue recommendations, and a custom 60 fps **Liquid Glass** optical UI engine.

---

## Screenshots

| Liquid Glass Settings | Local Ollama AI Recommendations (E2EE) |
| :---: | :---: |
| <img src="docs/screenshots/agartha-settings.png" width="320" alt="Agartha Liquid Glass Settings" /> | <img src="docs/screenshots/agartha-ai.png" width="320" alt="Agartha Local AI Recommendations" /> |

---

## Key Features

- **End-to-End Encryption (Web Crypto API):** Client-side `ECDH (P-256)` key agreement and `AES-GCM-256` message encryption so plaintext stays on user devices.
- **Multi-Device Group Key Sync:** Supports a main group and custom rooms with key wrapping/unwrapping, key rotation, and extra device private key recovery (`CUSTOM-GROUP-AES-GCM`).
- **Hardened Authentication Hashing:** Password derivation using `PBKDF2` (`SHA-256`, 100k iterations) with per-user salts.
- **Voice Calling & Group Controls:** In-app call modal, group settings, unread badges, customizable notification sounds, and in-app toast alerts.
- **Venue Recommendations:** Built-in place suggestion and map lookup flow inside the group experience.
- **Custom Liquid Glass Engine (`liquid-glass.js`):** Platform-aware 60 fps optical glass controller with tailored rendering paths for iOS, Chromium, and Gecko browsers.
- **Installable PWA:** Full `manifest.json`, mobile viewport/safe-area tuning, Apple web-app meta tags, and Service Worker (`sw.js`) caching with live update banners.

---

## Project Structure

```text
agartha-web/
├── index.html           # App shell, modals, PWA & Apple mobile meta tags
├── style.css            # Responsive Liquid Glass design system
├── liquid-glass.js      # 60 fps platform-aware optical glass engine
├── app.js               # Messaging, E2EE key management, calls & state logic
├── firebase-config.js   # Firebase Realtime Database client configuration
├── sw.js                # Service Worker for caching & app update lifecycle
├── manifest.json        # PWA install manifest & maskable icons
└── icon-*.png / .svg    # App icons (192x192, 512x512, SVG)
```

---

## Security Architecture Overview

1. **Key Generation & Wrapping:** Each device maintains an `ECDH P-256` keypair (JWK). Symmetric room/message keys (`AES-GCM-256`) are wrapped per recipient using derived shared secrets.
2. **Encryption at Rest & in Transit:** Messages store only encrypted metadata (`v`, `alg`, `roomId`, `keyId`, `iv`, `ct`) inside Firebase Realtime Database.
3. **Note on Deployment:** If you self-host this project, configure your own `agartha-web/firebase-config.js`, apply strict Firebase Realtime Database Security Rules, and restrict your API key by HTTP referrer in Google Cloud Console.

---

## Running Locally

Serve `agartha-web/` over HTTP/HTTPS (required for Web Crypto API and Service Workers):

```bash
cd agartha-web
python -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.

---

## Contributors

- **Uygar Deniz** ([B198-thedev](https://github.com/B198-thedev))
- [Ardaa44](https://github.com/Ardaa44)
