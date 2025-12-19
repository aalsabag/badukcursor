# Baduk for Fire TV - Project Summary

## What This App Does

This is a native Android app that wraps online-go.com in a WebView and automatically injects your custom keyboard navigation JavaScript. It's specifically designed for Amazon Fire TV, allowing you to play Baduk (Go) using your Fire TV remote controller.

## Key Features

✅ **Full WebView Integration**: Loads online-go.com with all features intact  
✅ **Automatic Script Injection**: Your `ogs-keyboard-nav.js` is injected on every page load  
✅ **Fire TV Controller Support**: D-pad buttons work as arrow keys  
✅ **Goban Board Navigation**: Navigate individual intersections with the controller  
✅ **No Analyze Mode Trigger**: Arrow keys won't trigger the website's analyze mode  
✅ **Visual Cursor**: Green highlight box shows current selection  
✅ **Back Button Support**: Navigate browser history with the back button  

## Project Structure

```
badukapp/
├── app/
│   ├── src/main/
│   │   ├── assets/
│   │   │   └── ogs-keyboard-nav.js          ← Your navigation script
│   │   ├── java/com/baduk/app/
│   │   │   └── MainActivity.kt               ← Main app logic
│   │   ├── res/
│   │   │   ├── layout/activity_main.xml      ← WebView UI
│   │   │   └── values/                       ← Strings, colors, themes
│   │   └── AndroidManifest.xml               ← App configuration
│   ├── build.gradle.kts                      ← App dependencies
│   └── proguard-rules.pro                    ← Code optimization rules
├── gradle/                                    ← Gradle wrapper
├── build.gradle.kts                          ← Project build config
├── settings.gradle.kts                       ← Project settings
├── README.md                                  ← Full documentation
├── QUICKSTART.md                             ← Quick setup guide
└── .gitignore                                ← Git ignore rules
```

## How It Works

### 1. WebView Setup
The app creates a full-screen WebView with:
- JavaScript enabled
- DOM storage enabled
- No zoom controls (optimized for TV)
- Custom WebViewClient for script injection

### 2. Script Injection
When any page finishes loading:
```kotlin
override fun onPageFinished(view: WebView?, url: String?) {
    webView.evaluateJavascript(keyboardNavScript, null)
}
```

### 3. Controller Mapping
Fire TV D-pad buttons are automatically mapped:
- D-pad Up/Down/Left/Right → Arrow keys
- Center button → Enter key
- These trigger your JavaScript navigation

### 4. Navigation Flow
1. User presses D-pad button on Fire TV remote
2. Android receives KeyEvent
3. WebView processes it as keyboard input
4. Your JavaScript intercepts the arrow key
5. Prevents default behavior (no analyze mode!)
6. Moves green cursor to next element
7. User presses center button to select

## Technical Details

### Minimum Requirements
- **Android Version**: 7.0 (API 24) or higher
- **Target SDK**: Android 14 (API 34)
- **Kotlin Version**: 1.9.20
- **Gradle**: 8.2

### Permissions Required
- `INTERNET`: To load online-go.com
- `ACCESS_NETWORK_STATE`: To check connectivity

### Key Dependencies
- AndroidX Core KTX: 1.12.0
- AppCompat: 1.6.1
- Material Components: 1.11.0
- ConstraintLayout: 2.1.4

## Building the App

### Option 1: Android Studio (Recommended)
1. Open Android Studio
2. File → Open → Select `badukapp` folder
3. Wait for Gradle sync
4. Click Run (Shift+F10)

### Option 2: Command Line
```bash
cd badukapp
./gradlew assembleDebug
```

Output: `app/build/outputs/apk/debug/app-debug.apk`

## Installing on Fire TV

### Via ADB (Best for Development)
```bash
# Enable ADB on Fire TV first (Settings → Developer Options)
adb connect <FIRE_TV_IP>:5555
adb install app-debug.apk
```

### Via Downloader App (Best for End Users)
1. Upload APK to cloud storage
2. Install "Downloader" app on Fire TV
3. Enter URL to APK
4. Install

## Customization Options

### Change Target Website
Edit `MainActivity.kt`:
```kotlin
webView.loadUrl("https://your-website.com")
```

### Modify Navigation Script
Edit `app/src/main/assets/ogs-keyboard-nav.js`

### Adjust Cursor Appearance
In the JavaScript file, modify:
```javascript
const CURSOR_COLOR = '#00ff00';  // Green
const CURSOR_WIDTH = '3px';
const HIGHLIGHT_COLOR = 'rgba(0, 255, 0, 0.3)';
```

### Change App Name/Icon
- Name: `app/src/main/res/values/strings.xml`
- Icon: Replace files in `app/src/main/res/mipmap-*/`

## Testing

### On Emulator
1. Create Android TV emulator in AVD Manager
2. Choose "Android TV (1080p)"
3. Run app on emulator
4. Use keyboard arrows to simulate D-pad

### On Physical Device
1. Enable Developer Options on Fire TV
2. Connect via ADB
3. Install and test
4. Use Chrome DevTools for debugging (`chrome://inspect`)

## Debugging

### View Logs
```bash
adb logcat | grep BadukApp
```

### Remote WebView Debugging
1. Connect Fire TV via ADB
2. Open Chrome on computer
3. Go to `chrome://inspect`
4. Click "inspect" on your WebView

### Common Issues
- **Script not injecting**: Check logcat for errors
- **Navigation not working**: Verify JavaScript is enabled
- **App crashes**: Check for network connectivity

## Next Steps

### Enhancements You Could Add
1. **Offline support**: Cache the website for offline play
2. **Settings screen**: Allow users to customize cursor color, size
3. **Multiple websites**: Support other Go servers
4. **Game notifications**: Push notifications for your turn
5. **Voice control**: Alexa integration for Fire TV
6. **Gesture support**: Swipe gestures on touchscreen Fire TVs

### Publishing to Amazon App Store
1. Create release build with signing key
2. Create Amazon Developer account
3. Submit app for review
4. Follow Amazon's Fire TV guidelines

## Files You Can Modify Safely

✅ `ogs-keyboard-nav.js` - Navigation behavior  
✅ `strings.xml` - App name and text  
✅ `colors.xml` - Color scheme  
✅ `themes.xml` - App theme  
✅ `MainActivity.kt` - App logic  

## Files You Shouldn't Modify

❌ `AndroidManifest.xml` (unless you know what you're doing)  
❌ `build.gradle.kts` (unless updating dependencies)  
❌ Gradle wrapper files  

## Support & Resources

- **Android Documentation**: https://developer.android.com
- **Fire TV Development**: https://developer.amazon.com/fire-tv
- **Kotlin Guide**: https://kotlinlang.org/docs/home.html
- **WebView Guide**: https://developer.android.com/develop/ui/views/layout/webapps

## License

This app is a wrapper for online-go.com. All game content belongs to Online-Go.com.
The keyboard navigation script and Android wrapper are yours to modify and distribute.
