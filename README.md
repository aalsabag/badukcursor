# Baduk for Fire TV

An Android app that provides keyboard/controller navigation for online-go.com, specifically designed for Amazon Fire TV.

## Features

- **WebView-based**: Loads online-go.com in a full-screen WebView
- **Automatic Script Injection**: Automatically injects the keyboard navigation JavaScript when pages load
- **Fire TV Controller Support**: Maps D-pad controls to arrow keys for seamless navigation
- **Goban Board Navigation**: Navigate individual intersections on the game board
- **Back Button Support**: Navigate back through page history

## How It Works

1. The app loads online-go.com in a WebView
2. When each page finishes loading, it automatically injects `ogs-keyboard-nav.js`
3. The JavaScript creates a visual cursor that highlights clickable elements
4. Fire TV controller D-pad buttons map to arrow keys
5. Center button/Enter selects the highlighted element

## Building the App

### Prerequisites

- Android Studio (Arctic Fox or newer)
- JDK 8 or higher
- Android SDK with API level 34

### Build Steps

1. Open the `badukapp` folder in Android Studio
2. Wait for Gradle sync to complete
3. Connect your Fire TV device via ADB or use an emulator
4. Click "Run" or press Shift+F10

### Build from Command Line

```bash
cd badukapp
./gradlew assembleDebug
```

The APK will be in `app/build/outputs/apk/debug/app-debug.apk`

## Installing on Fire TV

### Method 1: ADB (Recommended)

1. Enable ADB debugging on your Fire TV:
   - Settings → My Fire TV → Developer Options → ADB Debugging → ON

2. Find your Fire TV's IP address:
   - Settings → My Fire TV → About → Network

3. Connect via ADB:
   ```bash
   adb connect <FIRE_TV_IP>:5555
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```

### Method 2: Downloader App

1. Build the APK
2. Upload it to a web server or cloud storage
3. On Fire TV, install the "Downloader" app from Amazon App Store
4. Enter the URL to your APK
5. Install when prompted

## Usage

1. Launch "Baduk for Fire TV" from your Fire TV apps
2. The app will load online-go.com
3. Use your Fire TV remote:
   - **D-pad arrows**: Navigate between elements
   - **Center button**: Select/click
   - **Back button**: Go back in browser history

## Controls Mapping

| Fire TV Remote | Action |
|----------------|--------|
| D-pad Up | Navigate up |
| D-pad Down | Navigate down |
| D-pad Left | Navigate left |
| D-pad Right | Navigate right |
| Center/Select | Click current element |
| Back | Browser back |

## Updating the Navigation Script

To update the keyboard navigation behavior:

1. Edit `app/src/main/assets/ogs-keyboard-nav.js`
2. Rebuild the app
3. Reinstall on your Fire TV

## Troubleshooting

### App won't install
- Make sure "Apps from Unknown Sources" is enabled on Fire TV
- Settings → My Fire TV → Developer Options → Apps from Unknown Sources → ON

### Navigation not working
- Check the WebView console (use Chrome DevTools remote debugging)
- Ensure JavaScript is enabled in the WebView
- Verify the script is being injected (check logcat)

### Remote debugging
```bash
# Enable port forwarding
adb forward tcp:9222 localabstract:webview_devtools_remote_<PID>

# Open Chrome and navigate to:
chrome://inspect
```

## Project Structure

```
badukapp/
├── app/
│   ├── src/
│   │   └── main/
│   │       ├── assets/
│   │       │   └── ogs-keyboard-nav.js    # Navigation script
│   │       ├── java/com/baduk/app/
│   │       │   └── MainActivity.kt         # Main activity
│   │       ├── res/
│   │       │   ├── layout/
│   │       │   │   └── activity_main.xml   # WebView layout
│   │       │   └── values/
│   │       │       ├── strings.xml
│   │       │       ├── colors.xml
│   │       │       └── themes.xml
│   │       └── AndroidManifest.xml
│   └── build.gradle.kts
├── build.gradle.kts
└── settings.gradle.kts
```

## License

This app is a wrapper for online-go.com. All game content and functionality belongs to Online-Go.com.

## Credits

- Online-Go.com for the excellent Go platform
- Keyboard navigation script for Fire TV controller support
