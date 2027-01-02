

# Jazz v2 (beta) and React 19 FullyLoFi Very Tiny To-Do App

A modern, fast, and offline-capable micro To-Do application built with **Jazz.tools v2 (beta.9)**, **React 19**, **Vite**, and **Tailwind CSS**. 

The main purpose of this project was to experiment with **Jazz v2** 💙 and celebrate a deep passion for the **LoFi Philosophy** 💗. It demonstrates a true **Local-First architecture** paired with a custom **Cache-First Service Worker** to deliver **instant UI updates** and **seamless offline capabilities**.

<p align="center">
  <img src="https://github.com/user-attachments/assets/31aeb710-6f6d-48ee-8f6c-a1c60ba7012c" style="width: 320px; height: auto; object-fit: contain;" alt="App Mobile Preview" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img width="276" height="600" alt="offline-mobile3" src="https://github.com/user-attachments/assets/cd808507-a36f-4d5f-aaf0-994a5a92ba30" />
</p>

---

## Features

* **Local-First & SQLite WASM Storage**: Powered by Jazz v2 (beta) using WebAssembly (WASM) backed by SQLite, persisted locally via IndexedDB (`jazz-idb`) and OPFS (Origin Private File System) for ultra-fast, encrypted local-first data persistence.
* **Same-Origin Backend Proxy (`/jazz`)**: Lightweight Express + WebSocket backend proxy (`api/jazz.ts`) communicating securely with the Jazz sync Mesh (`v2.sync.jazz.tools`) while serving the built static frontend.
* **100% Offline Capable**: Custom Cache-First Service Worker ensures the application loads instantly and remains 100% operational without an active internet connection.
* **Automatic Mesh Synchronization**: Background real-time state sync with `cloud.jazz.tools` as soon as network connectivity is restored.
* **High-Performance Memory Isolation**: Configured with COOP (`same-origin`) and COEP (`credentialless`) headers for optimal browser memory isolation (`SharedArrayBuffer`).
* **Passkey & Recovery Phrase Identity Management**: Seamless account creation and session restoration using a **Passkey button** or a **Recovery Phrase manager**, ensuring persistent user identity across devices and browser sessions (see "Other UI Screenshots" section at the end of the README)
* **Dual UI Paradigm Exploration**: Interactive toggle between traditional controlled React state and an approach leveraging native HTML `FormData` and React 19 actions.
* **Installable PWA with Persistent Storage & Install Nudge**: Configured web app manifest for seamless desktop and mobile installation, requesting `navigator.storage.persist()` (on launch in standalone mode, and on first write in browser tabs or unpersisted PWAs) to protect offline data against browser eviction, while gently encouraging browser-tab visitors to install via a dismissible banner (PwaInstallBanner) as well as contextual install links or instructions inside the status tooltip (both online and offline).
* **Connectivity & Sync Status Pill**: A status dot with an interactive tooltip showing **real connectivity and sync progress**, warning about unsent offline edits when storage isn't durable (browser tabs, private browsing, or a PWA without persistence), backed by a selective `beforeunload` guard ([details](https://github.com/sandySandiaGit/jazz-lofi-todo#sync-status-persistent-storage--data-loss-safeguards)).

> 💡 **Architectural Evolution Note (v2 alpha.60 => 2.0.0-beta.2 & Render Hosting):**
>
> Prior to `2.0.0-alpha.60`, Jazz apps could operate in a standalone "backendless" client model. With the **integration of SQLite in alpha.60**, the tiny app evolved into an embedded serverless proxy architecture using a lightweight, same-origin **Thin Serverless Backend Proxy** (`api/jazz.ts` mounted on `/jazz`) to handle authentication and route CRDT sync mesh traffic.
>
> Upgrading to **Jazz v2 (`2.0.0-beta.2`)** and moving hosting to **Render** streamlines this architecture further:
> - **Generated Bindings (`jazz-tools generate`):** Schema definitions (`src/schema.ts`) and declarative permissions are compiled into `src/jazz.generated.ts`, keeping frontend queries (`useAll`, `useDb`) and backend validation  strictly typed and synchronized.
> - **Unified Device Accounts:** Legacy `local-first` identities are now standardized under `device` accounts (`useJazzSession`, `acceptDeviceAccounts`), simplifying guest onboarding, Passkey backups, and Recovery Phrase  restoration.
> - **Persistent Node Server vs. Serverless Quotas:** Because real-time WebSocket synchronization keeps persistent connections open while tabs are active, running it on a stateless serverless function quickly consumes active  compute/CPU quotas. Hosting Express on a **persistent Node.js container (Render)** keeps WebSocket connections open natively in memory without per-millisecond serverless billing, while serving the static Vite frontend (`dist/`)  with `COOP`/`COEP` headers from the same origin.

> 💡 Originally, this project was intentionally built using **Jazz v2 (alpha)** to explore the cutting edge of Local-First web development, despite potential API changes before the final release ! ;)

---

## Technical Demonstrations & Features Tour

Explore these short screen recordings to see the Local-First engine and custom service worker in action:

### 1. Online/Offline CRUD & Real-Time Sync
*Instant state mutations locally with asynchronous mesh queuing, powered by Jazz v2 (SQLite WASM & OPFS).*

<table>
  <tr>
    <td width="550">
      <video src="https://github.com/user-attachments/assets/bc1c5201-655f-4e47-a14a-a1e9024b0f9d" autoplay loop muted playsinline controls width="100%"></video>
    </td>
  </tr>
</table>

* **Zero-Latency Offline CRUD:** Task operations (Create, Update, Delete) execute instantly against the local in-browser SQLite database with zero network dependency.
* **Resilient Sync Mesh:** When connectivity is restored, local **CRDT (Conflict-free Replicated Data Type)** state changes automatically merge and sync across connected devices in real time.

### 2. Lie-Fi Detection & Network Resilience
*How the custom Service Worker catches slow/faulty connections and gracefully activates the offline layer.*

<table>
  <tr>
    <td width="550">
      <video src="https://github.com/user-attachments/assets/9413b8ca-6c0d-45ed-b5b2-c92bb78873a9" autoplay loop muted playsinline controls width="100%"></video>
    </td>
  </tr>
</table>

### 3. Offline Conflict Resolution (CRDT & LWW)
*Automatic resolution of concurrent offline edits across isolated clients using Last-Write-Wins (LWW) CRDT logic upon reconnection.*

<table>
  <tr>
    <td width="550">
      <video src="https://github.com/user-attachments/assets/2b28d9a9-45bb-483b-8b77-31471f02c0c3" autoplay loop muted playsinline controls width="100%"></video>
    </td>
  </tr>
</table>

* **CRDT Merge Engine:** allows multiple offline devices to edit relational data independently and automatically merge changes upon reconnection without a central server lock.
* **Last-Write-Wins (LWW):** for atomic scalar fields like s.string(), Jazz resolves concurrent edits by preserving the update with the latest timestamp ("LAST").
* **Multi-Field & Relational Merge:** independent property updates (e.g., editing a title on Client A while toggling `done` on Client B) merge seamlessly without data loss.

### 4. Real-Time WebSocket Synchronization
*Live, encrypted data updates syncing across multiple application client tabs instantly.*

<table>
  <tr>
    <td width="550">
      <video src="https://github.com/user-attachments/assets/c6b88d45-1871-406b-8c70-f8917f590760" autoplay loop muted playsinline controls width="100%"></video>
    </td>
  </tr>
</table>

### The Paradigm Shift: The Network Is No Longer the Boss!

While the demo videos above use DevTools toggles and Lie-Fi simulation to prove resilience, **the true magic of Jazz v2 is that the application doesn't care about network status at all!**

* **Always-Local Execution:** The app operates 100% against the in-browser local SQLite database (OPFS/WASM) with zero latency.
* **Network as a Silent Sync Layer:** Connectivity is no longer a prerequisite for user actions : the network is demoted to a simple background transport layer that replicates CRDT state via the `/jazz` proxy and enables real-time collaboration when available.
* **No `isOnline` Hacks:** No blocking loading spinners, no fragile state checks, and no dropped data. The app just works, always !

### 🎵 Music Credits
This project is built strictly for **educational, non-commercial portfolio purposes**. It features beautiful ambient tracks that provide the perfect focus atmosphere while coding !

**Video #1**
* **Track:** [R3DN1K - Ocean Eyes](https://www.youtube.com/watch?v=DIWySdVP1RA)
* **Artist:** [R3DN1K](https://www.youtube.com/channel/UCHc2HZiVCZ3U6syfz8isvTw)
* *Note: Non-commercial educational showcase.*

**Video #2**
* **Track:** [LARA Walker - Fading Sky](https://www.youtube.com/watch?v=m_tlT8zlgZQ)
* **Artist:** [LARAWalkerVEVO](https://www.youtube.com/@LARAWalkerVEVO)
* *Note: Non-commercial educational showcase.*

**Videos #3 and #4**
* **Track:** [Alan Walker Style x AVA - All Alone (Official Music Video)](https://www.youtube.com/watch?v=7bTZWNly9-0)
* **Artist:** [Audio Vibes Alliance (AVA)](https://www.youtube.com/channel/UCetEJ0BCDRAVog5IEb0LDdw)
* *Note: Featured in the app demonstration with explicit permission from the creator. Special thanks to Audio Vibes Alliance for their kindness and for letting me share their beautiful music ! 🎶🎵💙*
  
---

## Tech Stack

* **Frontend Framework**: React 19, Vite, Tailwind CSS
* **Local-First Engine**: `jazz-tools` (`2.0.0-beta.9`)
* **Local Storage & Database Engine**: Embedded **SQLite** (via WebAssembly (WASM)) persisted in **IndexedDB** (`jazz-idb`) & **OPFS**
* **Backend Architecture**: Persistent Express + WebSocket backend proxy (`api/jazz.ts`) mounted on `/jazz` (also serving the built Vite static frontend)
* **Offline & PWA**: Custom Cache-First Service Worker
* **Deployment**: Render (serves both the static Vite frontend with custom COOP/COEP headers and the Express/WebSocket `/jazz` proxy).
> 💡  hosted on Render's free tier, so the server may take ~30–50s to wake up after 15 minutes of inactivity while the Local-First UI loads instantly!

---

## Getting started

**1. Clone the repository:**
```bash
git clone https://github.com/sandySandiaGit/jazz-lofi-todo.git
cd jazz-lofi-todo
```
   
**2. Install dependencies:**
```bash
pnpm install
```

**3. Configure environment variables:**
Create a `.env` file in the root directory based on `.env.example`.

---

## Running the tiny App

### Run Local Development:

To run the application locally, launch both the Jazz backend proxy server and the Vite development server:

**1. Start the Jazz Backend API Server**
```bash
pnpm dev:api
```
Runs tsx --env-file=.env api/jazz.ts that starts the Express server on http://localhost:3001 with WebSockets attached.

**2. Start the Frontend Development Server - with Hot-Reloading (in a second terminal)**
```bash
pnpm dev
```
Launches Vite with Hot Module Replacement (HMR) local proxying from /jazz to http://localhost:3001.

### Run Production Preview (for Service Worker & Offline Testing):

With the Jazz backend proxy server running (see above), build and launch the Vite production preview:

```bash
pnpm build
pnpm preview
```

> 💡 **Note on Testing Offline Sync (`beta.9`):**
> Browser DevTools network emulation (such as *Network > Offline* or *Application > Service Workers > Offline checkbox*) may not fully intercept background WebSocket channels or local inter-tab worker sync used by Jazz `beta.9`.
> 
> To properly test offline mode and multi-device synchronization resilience, please test by temporarily **disabling your device's Wi-Fi / Ethernet connection** or switching to **Airplane Mode**.

---

## Sync Status, Persistent Storage & Data-Loss Safeguards
Even though an installed PWA runs in its own window (never in private browsing), users can still open the app URL directly in a regular or Incognito / Private Browsing tab. If they make offline edits in a private window and close it before reconnecting, or if the browser evicts best-effort storage under disk pressure, those changes can be wiped forever.
Because modern browsers align storage quotas to prevent fingerprinting (making old `navigator.storage.estimate()` heuristics unreliable for detecting private browsing), and because `navigator.storage.persisted()` can report misleading states in browser tabs (for instance, in my tests, Chrome Incognito on Android 15 reported `persisted() === true` while still wiping all data on window close), the app adopts a PWA-first safety model instead of guessing:
- **Installed PWA** (`hasDurableStorage = isPwa && isPersisted`): when running in standalone mode (`display-mode: standalone / minimal-ui / window-controls-overlay`, or `navigator.standalone` on iOS), the app checks `navigator.storage.persisted()` and calls `navigator.storage.persist()` on mount to protect IndexedDB/OPFS data against automatic browser eviction under storage pressure, with a second attempt on the first write if needed. When both `isPwa` and `isPersisted` are true, the warning and `beforeunload` prompt stay hidden. If `persist()` is declined by the browser, the PWA safely falls back to the warning and `beforeunload` guard.
- **Browser tabs** (`!isPwa`): following web.dev persistent-storage best practices, the app waits until the user's first write (add, toggle, edit or delete) to call `navigator.storage.persist()`, at most once per page load. Every write goes through a single entry point, `guardedWrite` (see below), which makes that call inside the user gesture. This avoids a confusing permission prompt on page load (notably in Firefox) while protecting normal tabs against storage-pressure eviction if granted. However, the result is intentionally ignored for UI safeguards (`hasDurableStorage` stays `false`), keeping the warning and `beforeunload` guard active so private windows or unpersisted tabs never lose data without notice, while gently nudging visitors to install the PWA via a dismissible banner (`PwaInstallBanner`). 
  
`UnifiedStatusPill` (`useUnifiedSyncStatus`) folds network and sync state into one indicator, adding two pending-upload states (`syncing` and `offline-pending`) on top of `online-synced` and `offline-clean`.

### How offline is detected

The app treats itself as offline if **either** signal fails:

- the anti-lie-fi check (`useRealNetworkStatus`) fails
- the Jazz WebSocket (`sync.link.state` from `useSyncStatus` Jazz hook) is not `"connected"`

### The 4 states

<table>
  <thead>
    <tr>
      <th width="30%">State</th>
      <th width="30%">Pill</th>
      <th width="40%">Meaning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>online-synced</code></strong></td>
      <td><img src="./docs/dot-blue.svg" alt="blue dot"> <code>Online</code></td>
      <td>Connected and all tasks are synced</td>
    </tr>
    <tr>
      <td><strong><code>syncing</code></strong></td>
      <td><img src="./docs/dot-amber.svg" alt="amber dot"> <code>Sync (n)...</code></td>
      <td>Connected with <code>n</code> pending uploads past the <code>3000ms</code> grace period</td>
    </tr>
    <tr>
      <td><strong><code>offline-clean</code></strong></td>
      <td><img src="./docs/dot-pink.svg" alt="pink dot"> <code>Offline</code></td>
      <td>Offline or unstable network, no unsent local writes</td>
    </tr>
    <tr>
      <td><strong><code>offline-pending</code></strong></td>
      <td><img src="./docs/dot-orange.svg" alt="orange dot"> <code>Offline (n)</code></td>
      <td>Offline or unstable network with <code>n</code> local writes waiting for reconnection</td>
    </tr>
  </tbody>
</table>

Normal online edits don't flash `Sync (n)...` right away: the `3000ms` grace period absorbs short upload bursts.

### Data-loss safeguards & PWA install prompt

- **Centralized write guard (`guardedWrite`)**: every Jazz write (`db.insert`, `db.update`, `db.delete`) goes through one function instead of repeating logic in each handler. It takes the write as a closure (rather than patching db methods, which keeps Jazz's types intact) and:
1. requests persistent storage before running it (first write per page load, inside the user gesture; a second attempt for the installed PWA) 
2. returns Jazz's result untouched
3. confirms in the background, with `wait({ tier: "local" })`, that the write reached local persistence, logging and reporting any failure. `wait` is feature-detected, so the guard keeps working if a Jazz version doesn't expose it.

  ```tsx
  guardedWrite(() => db.insert(app.todos, { title, done: false, categoryId }))
  guardedWrite(() => db.update(app.todos, id, { done: !currentStatus }))
  guardedWrite(() => db.delete(app.todos, id))
  ```

- **Write failure banner (`WriteFailureBanner`)**: if a local write can't be confirmed, a dismissible alert tells the user that the change couldn't be saved on the device and asks them to check their storage space and try again. Failures are held in a tiny external store (`writeFailures`) read with `useSyncExternalStore`.

  <div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img width="371" alt="Failed local write alert screenshot" src="https://github.com/user-attachments/assets/9238432e-70cc-412f-b310-e6944bb2e313" />
      </td>
    </tr>
  </table>
</div>

- **Contextual tooltip warning** (`!hasDurableStorage`): shown on `offline-pending` whenever durable storage isn't guaranteed. In browser tabs, it reminds the user to keep the tab open, explains the private-window and low-disk-space risks, and suggests installing the app. In an installed PWA where `persist()` wasn't granted, it warns the user to keep the window open and maintain free device space until reconnected.
- **Selective `beforeunload` guard** (primarily desktop): closing the tab or window triggers a browser confirmation when `pendingUploads > 0`, the app is offline, and `!hasDurableStorage`. Online sessions and persisted PWAs close without friction. Note that browsers gate `beforeunload` behind user-gesture / anti-spam policies and mobile browsers largely ignore it when closing apps from the task switcher, making the visual pill the primary safeguard on phones.
- **Dismissible PWA install banner** (`PwaInstallBanner`): encourages browser-tab visitors to install the PWA for safer offline storage (native install prompt in Chromium browsers on Android/Desktop, manual instructions on iOS/iPadOS and macOS Safari, dynamically warning users to sync first when pendingUploads > 0, **since Safari isolates installed app storage from browser tabs**, hidden on Firefox Desktop). Once dismissed, it stays hidden for 30 days.
- **CTA in the tooltip**: available both online and offline in browser tabs (excluding Firefox Desktop), featuring a one-click install button on Android and Desktop Chromium browsers, a "Share → Add to Home Screen" tip on iOS/iPadOS, or a "File → Add to Dock" tip on macOS Safari.

### States Screenshots

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="1" src="https://github.com/user-attachments/assets/94ea9118-bb74-492a-acc2-a4487927aab4" width="320" />
        <p><b><code>Online</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="2" src="https://github.com/user-attachments/assets/0c294839-5365-48ff-96ff-6eeab8b6ba7d" width="320" />
        <p><b><code>Offline</code></b></p>
      </td>
    </tr>
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="4" src="https://github.com/user-attachments/assets/c5a17798-f574-448e-a096-64983c6cc63d" width="320" />
        <p><b><code>Syncing</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="3" src="https://github.com/user-attachments/assets/d25b7078-63f2-4990-9787-a9de605cdd58" width="320" />
        <p><b><code>Offline & pending syncs</code></b></p>
      </td>
    </tr>
  </table>
</div>
  
### States with tooltips Screenshots

#### I. Online / Offline

**A. Android & Desktop - Chromium browsers (Brave, Chrome, Edge, Opera on Linux, Windows & macOS)**

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="online with link" src="https://github.com/user-attachments/assets/21b7ff30-2d9e-44c5-958b-8102f3798520" width="700" />
        <p><b><code>Online with install link</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="offline with link" src="https://github.com/user-attachments/assets/d3d57ef1-e4af-499d-ad91-d847b04a34c0" width="700" />
        <p><b><code>Offline with install link</code></b></p>
      </td>
    </tr>
  </table>
</div>

**B. iOS / iPadOS & macOS Safari**

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Online iOS instructions" src="https://github.com/user-attachments/assets/cad810da-c17c-4a48-9fc1-15745279ff57" width="700" />
        <p><b><code>Online with instructions iOS / iPadOS</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Offline iOS instructions" src="https://github.com/user-attachments/assets/ef4f4773-9537-46ba-bdbc-a042d04d2c26" width="700" />
        <p><b><code>Offline with instructions iOS / iPadOS</code></b></p>
      </td>
    </tr>
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Online iOS instructions" src="https://github.com/user-attachments/assets/65f10eb0-cfef-4ee8-bb89-125434bb5313" width="700" />
        <p><b><code>Online with instructions macOS Safari </code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Offline iOS instructions" src="https://github.com/user-attachments/assets/8a81ff09-19b1-462e-9485-5dd5dc248244" width="700" />
        <p><b><code>Offline with instructions macOS Safari </code></b></p>
      </td>
    </tr>
  </table>
</div>

**C. Firefox Desktop (Linux, Windows & macOS)**

> **Note:** Mozilla Firefox Desktop does not natively support PWA installation.

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Online Firefox Desktop" src="https://github.com/user-attachments/assets/0d4eaa68-efeb-4513-b8c8-744c10a49677" width="700" />
        <p><b><code>Online</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="Offline Firefox Desktop" src="https://github.com/user-attachments/assets/b27a0bb4-bde1-49d6-8204-e48e2acb1fcb" width="700" />
        <p><b><code>Offline</code></b></p>
      </td>
    </tr>
  </table>
</div>

#### II. Syncing

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img width="500" alt="syncing" src="https://github.com/user-attachments/assets/61a56f8a-b8d3-436b-a1cd-898750af51a2" />
        <p><b><code>Syncing</code></b></p>
      </td>
    </tr>
  </table>
</div>
  
#### III. Offline-pending

**A. Installed PWAs**

  <div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
     <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img width="700"  alt="pwa-pending-off" src="https://github.com/user-attachments/assets/6f12a81a-c39f-4dba-8aad-edf5330f48da" />
        <p><b><code>With persistent storage granted</code></b></p>
    </td>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img width="700"  alt="pwa-not-persisted" src="https://github.com/user-attachments/assets/1ba8792f-118e-44d0-8c60-7a0ef0f6d99b" />
      <p><b><code>With no persistent storage granted</code></b></p>
    </td>
  </tr>
 </table>
</div>

**B. Browser Tabs (Standard & Private)**

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img width="500" alt="pending-offline" src="https://github.com/user-attachments/assets/d963d12d-84ae-4911-b617-baa5376ffde9" />
        <p><b><code>Assuming persistent storage is never granted</code></b></p>
      </td>
    </tr>
  </table>
</div>

### PWA Install Banners Screenshots (excluding Firefox Desktop)

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img width="500" alt="banner-android" src="https://github.com/user-attachments/assets/d10d2c57-1f15-484d-a0bd-9d3e17a8a9b5" />
        <p><b><code>Android & Desktop Chromium Banner</code></b></p>
      </td>
    </tr>
  </table>
</div>

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="add-to-home-without-sync-first" src="https://github.com/user-attachments/assets/587a35b1-8f83-4699-b75c-25882eaef2ea" width="700" />
        <p><b><code>iOS / iPadOS Banner</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="banner-ios" src="https://github.com/user-attachments/assets/7ca77ddc-88b4-4e8f-a3a4-ebd5e6d9e8e6" width="700" />
        <p><b><code>iOS / iPadOS Banner with offline-pending syncs</code></b></p>
      </td>
    </tr>
  </table>
</div>

<div align="center">
  <table border="0" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="add-to-dock-without-sync-first" src="https://github.com/user-attachments/assets/21d96ecf-76b9-425d-978c-67038cc80768" width="700" />
        <p><b><code>macOS Safari Banner</code></b></p>
      </td>
      <td align="center" valign="bottom" style="border: 0px solid transparent;">
        <img alt="macos-safari" src="https://github.com/user-attachments/assets/cec7ae0f-709c-4722-888c-f902e554a0fe" width="700" />
        <p><b><code>macOS Safari banner with offline-pending syncs</code></b></p>
      </td>
    </tr>
  </table>
</div>

---

## Moving Towards "Pure Local-First"💗 

In his talk [*What if useState() was your Database?*](https://www.youtube.com/watch?v=kP_ItV3Ikc0), **Anselm Eickhoff** (creator of Jazz) tackles traditional backend complexity and network glue code, asking a simple
question: what if our database was as seamless and reactive as local UI state? 

The first part of this section illustrates how Jazz natively solves this by eliminating API glue code and `useState` duplication when reading business data (`useAll()`).

In the second part, inspired by this **Local-First vision**, we apply that **same philosophy** to the **frontend**: just as Jazz eliminates backend network glue code, this project **extends that mindset to form handling**, eliminating UI glue code by replacing input `useState` hooks with native HTML `FormData` and the `React 19 action attribute`.

<p align="center">
  <img src="https://github.com/user-attachments/assets/7e09b1d2-04bc-476e-ba18-29fa5bbdf11d" style="width: 500px; height: auto; object-fit: contain;" alt="React Miami interview with Anselm Eickhoff." />
</p>

> 💡 **A Note on the "Pure LoFi" Terminology:**
> 
> To be clear: native HTML `FormData` and React 19 form actions are standard Web & React patterns, **not part of the official Local-First architecture spec!** 
> 
> Coining this form pattern "Pure LoFi" is a **playful extrapolation on my part**, fueled by Anselm's talk and a shared enthusiasm for eliminating unnecessary `useState` boilerplate. Just as Jazz eliminates backend network glue code, this experiment simply pushes that same philosophy to the frontend UI layer!

### I. Eliminating `useState` for Reading & Synchronizing Business Data

In traditional React applications backed by a REST/GraphQL API, reading database state requires managing asynchronous fetches, local state duplication, and loading flags.

#### A. Before Jazz: Traditional React + REST API
Developers spend a huge amount of time fetching data from a backend server and injecting it into local React state:

```typescript
import { useState, useEffect } from "react";
import { type Todo } from "./types";

export default function App() {

  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/todos");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();
        setTodos(data);
      } catch (error) {
        console.error("Failed to fetch todos:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTodos();
  }, []);
}
```
#### B. After Jazz: Reactive Local Store
**With Jazz, your local database IS your reactive state!** You subscribe directly to the local store with zero API glue code:

```typescript
import { useAll, useDb } from "jazz-tools/react"; // useDb is used for mutations: 
// (db.insert(),db.upsert(),db.delete,db.update...) see below II.1 & II.2.A-B
import { app, type Todo } from "./jazz.generated.ts";

export default function TodoList() {

  // Subscribe directly to Jazz's reactive local store:
  const { data: todos = [], isLoading: isTodosLoading } = useAll(app?.todos);
}
```
### II. Eliminating useState for Form Input Writing

Traditionally, developers declare a `useState` hook for every single input field (title, category, etc.), generating repetitive boilerplate just to keep the DOM input in sync with React state, triggering unnecessary re-renders on every keystroke.

By adopting a **Pure Local-First mindset**, we eliminate **redundant intermediate states** and let native HTML elements handle transient user inputs.

---

### What Concretely Changes in the Code?

<table>
  <thead>
    <tr>
      <th width="13%">Concept</th>
      <th width="29%">Traditional React Pattern</th>
      <th width="29%">Pure LoFi Pattern (FormData + onSubmit)</th>
      <th width="29%">Pure LoFi Pattern (FormData + React 19 form action attribute)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Form Inputs</strong></td>
      <td>Controlled inputs via <code>useState</code> (updated on every keystroke via <code>onChange</code>)</td>
      <td>Native HTML form + <code>FormData</code> extracted manually on submission</td>
      <td>Native HTML form + <code>FormData</code>passed automatically as argument to the Action</td>
    </tr>
    <tr>
      <td><strong>React State (<code>useState</code>)</strong></td>
      <td>Overused for everything (inputs, data, filters)</td>
      <td><strong>Reserved strictly for ephemeral UI state</strong> (e.g., <code>editingId</code>, open modals)</td>
      <td><strong>Reserved strictly for ephemeral UI state</strong> (e.g., <code>editingId</code>, open modals)</td>
    </tr>
    <tr>
      <td><strong>Form Resetting</strong></td>
      <td>Manual state clear handlers (<code>setTitle("")</code>)</td>
      <td>Imperative DOM reset (<code>e.currentTarget.reset()</code>)</td>
      <td><strong>Automated</strong> by the framework once the Action completes</td>
    </tr>
    <tr>
      <td><strong>Event Trapping</strong></td>
      <td>Manual intercept via <code>e.preventDefault()</code></td>
      <td>Manual intercept via <code>e.preventDefault()</code></td>
      <td><strong>No longer required</strong>: natively managed by the <code>action</code> attribute</td>
    </tr>
    <tr>
      <td><strong>React Re-renders</strong></td>
      <td>Triggered on every single keypress</td>
      <td>Triggered only when the local database mutates</td>
      <td>Triggered only when the local database mutates</td>
    </tr>
  </tbody>
</table>


> 💡 **Try it Live in the App:**
> An interactive toggle button is included in `App.tsx`. You can switch between the **Standard React** (`<TodoList />`) and **Pure Local-First with FormData + React 19 form action attribute** (`<TodoListPureLoFi />`) implementations directly in your browser without altering any code!
>
> Open your browser console in Standard React mode to see styled logs tracking **re-renders on every single keypress**.
>
> While **useRef** could bypass these re-renders, it introduces heavy boilerplate and imperative DOM manipulation, making **FormData + React 19 form action attribute** the **cleaner Local-First approach** !

<div align="center">
<table border="0" style="width: 100%; border-collapse: collapse;">
  <tr>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img alt="PureLoFi" src="https://github.com/user-attachments/assets/49c2f25a-c980-4a28-b634-c8bf8d164dde" width="192" />
      <p><b><code>TodoListPureLoFi Component</code></b></p>
    </td>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img alt="Keypress logs" src="https://github.com/user-attachments/assets/1a99f6d2-1419-4397-86af-02d3f76d6794" width="500" />
      <p><b><code>TodoList Component</code></b></p>
    </td>
  </tr>
</table>
</div>

---

### Code Comparison: Before vs. After (The Three-Way Evolution)
#### 1. Before: Controlled React Pattern (Heavy Intermediate State) => TodoList.tsx

```tsx
const db = useDb();

const [title, setTitle] = useState<string>("");

const handleAddTodo = (e: React.SubmitEvent<HTMLFormElement>) => {

  e.preventDefault();

  db.insert(app.todos, { title }); // Simplified !
  setTitle(""); // Manual state cleanup
};

return (
  <form onSubmit={handleAddTodo}>
    <input required
      value={title} 
      onChange={(e) => setTitle(e.target.value)} 
    />
  </form>
);
```

#### 2. After: Pure Local-First Pattern (Native HTML + Jazz) - Zero useState
##### A. Intermediate: Uncontrolled Pattern (Traditional FormData) => `TodoListPureLoFi2.md`
```tsx
const db = useDb();

const handleAddTodo = (e: React.SubmitEvent<HTMLFormElement>) => {

  e.preventDefault();

  // Extract values using native Browser API (no React state needed):
  const formData = new FormData(e.currentTarget);
  const title = formData.get("title") as string; // Matches input name attribute
  
  db.insert(app.todos, { title }); // Simplified !
  e.currentTarget.reset(); // Native HTML form reset
};

return (
  <form onSubmit={handleAddTodo}>
    <input required name="title" />
  </form>
);
```

##### B. Upgraded React 19 Form Action Pattern (Zero Boilerplate) => `TodoListPureLoFi.tsx`
```tsx
const db = useDb();

// React 19 automatically handles event interception and resets form fields natively

const handleAddTodo = (formData: FormData) => {

  // Extract values natively straight from the FormData argument:
  const title = formData.get("title") as string; // Matches input name attribute

  db.insert(app.todos, { title }); // Simplified !
};

return (
  // Pass our handler straight to the new native 'action' attribute:
  <form action={handleAddTodo}>
    <input required name="title" />
  </form>
);
```
---

### Key Benefits

#### A. Provided by Jazz

**1. Instant Reactivity & Local Persistence**: writes apply instantly in memory (`db.insert()`), `useAll()` reflects them immediately, and persistence to IndexedDB happens in the background.

#### B. Provided by Native HTML Forms & React 19 Action

**2. Zero Boilerplate**: completely eliminates repetitive `useState` declarations, `onChange` text listeners, manual event preventions, and imperative form cleanups.

**3. Fewer Re-renders**: prevents unnecessary React re-renders on every single keystroke.

---

## Other UI Screenshots

<div align="center">
<table border="0" style="width: 100%; border-collapse: collapse;">
  <tr>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img alt="1" src="https://github.com/user-attachments/assets/f38fccaf-936d-4603-b781-c122d8d0ab2a" width="300" />
      <p><b><code>All Category Filter - Desktop Layout - Online</code></b></p>
    </td>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img alt="4" src="https://github.com/user-attachments/assets/e526fa08-1e86-44a3-812c-6a804071a999" width="300" />
      <p><b><code>Work Category Filter - Desktop Layout - Offline</code></b></p>
    </td>
  </tr>
  <tr>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img width="300" alt="5" src="https://github.com/user-attachments/assets/fc210328-358a-4f26-8fee-c7398b73296b" />
      <p><b><code>Personal Category Filter - Mobile Layout - Offline</code></b></p>
    </td>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img width="300" alt="6" src="https://github.com/user-attachments/assets/f19e39f7-90aa-48c4-92f0-31f992351731" />
      <p><b><code>Task Deletion Confirmation Modal</code></b></p>
    </td>
  </tr>
  <tr>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img width="300" alt="5" src="https://github.com/user-attachments/assets/150932ae-5697-4ba3-8420-5a5239dd1a04" />
      <p><b><code>Passkey button & Recovery Phrase manager</code></b></p>
    </td>
    <td align="center" valign="bottom" style="border: 0px solid transparent;">
      <img width="300" alt="6" src="https://github.com/user-attachments/assets/d9c009a9-9e55-4115-9161-4dc5dfb6e1ad" />
      <p><b><code>Opened Recovery Phrase manager</code></b></p>
    </td>
  </tr>
</table>
</div>

---

## Thoughts

**Technology, yes, but never at the expense of health (especially children's health)!**

The seed was planted even before my Bachelor's degree. During an earlier training program, I built *appLoulou*, a final project designed to help children learn conjugation offline, with as few updates as possible. 
At the time, one of my instructors pointed me toward PWAs.

Later, I graduated with a Bachelor's degree in Computer Science, where my final thesis focused on converting a standard web app into a PWA.\
You might think this brings things full circle, but quite the opposite. The journey has only just begun:\
I've been passionate about the **Local-First philosophy** and have strongly advocated for it ever since!

I truly believe **a different web is possible**, especially for children, who shouldn't have to be constantly connected or exposed to 5G just to use an application!\
Following the precautionary principle when it comes to children's exposure to electromagnetic waves, I even replaced the Wi-Fi and cordless phones at my son's preschool-elementary school with a full wired network and corded phones, with the principal's approval and support. 

I'm currently exploring Local-First tools I've fallen in love with to show skeptical devs and future employers that **the Future is Local**, 
**the Revolution is underway**, and **Local-First will soon be the norm!**

