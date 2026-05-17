# SIM Gateway Cloud - Android App

Kotlin + Jetpack Compose SMS gateway app for Android devices.

## Features
- **MVVM Clean Architecture**
- **Dual SIM support** via SmsManager
- **Foreground service** for 24/7 operation
- **WebSocket** real-time connection to cloud
- **WorkManager** for offline retry queue
- **Room DB** for local persistence
- **QR pairing** with cloud dashboard
- **Delivery reports** and sent confirmations
- **Battery optimization bypass**
- **Auto-reconnect** with exponential backoff

## Build
```bash
./gradlew assembleRelease
```

APK output: `app/build/outputs/apk/release/app-release.apk`

## Permissions Required
- SEND_SMS, READ_SMS, RECEIVE_SMS
- READ_PHONE_STATE (for SIM info)
- FOREGROUND_SERVICE
- INTERNET, ACCESS_NETWORK_STATE
- CAMERA (QR scanning)
- POST_NOTIFICATIONS
- RECEIVE_BOOT_COMPLETED

## Architecture
```
ui/           - Compose screens (Pairing, Dashboard, Settings)
service/      - Foreground services (SMS, WebSocket)
receiver/     - Broadcast receivers (SMS delivered, boot)
data/         - Room database, repositories
network/      - Ktor WebSocket client
domain/       - Use cases, models
di/           - Koin dependency injection
```

## Pairing Flow
1. User taps "Pair Device" in web dashboard
2. Dashboard shows QR code with pairing token
3. Android app scans QR
4. App registers with cloud via REST API
5. WebSocket connection established
6. Device appears online in dashboard

## SMS Flow
1. Cloud creates SMS job in queue
2. WebSocket pushes job to device
3. App sends via SmsManager (selects SIM based on load balancing)
4. Delivery receiver captures sent/delivered events
5. App reports back via WebSocket
6. Cloud updates real-time dashboard

## Download
Latest APK: https://github.com/komputeks/sim-gateway-cloud/releases