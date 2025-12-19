# Quick Start Guide

## For Fire TV Users (Easiest Method)

### Step 1: Enable Installation from Unknown Sources
1. On your Fire TV, go to **Settings**
2. Select **My Fire TV**
3. Select **Developer Options**
4. Turn on **ADB Debugging**
5. Turn on **Apps from Unknown Sources**

### Step 2: Install the App

#### Option A: Using Downloader App (No Computer Needed)
1. Install "Downloader" from Amazon App Store
2. Build the APK and upload it somewhere accessible (Google Drive, Dropbox, etc.)
3. Open Downloader and enter the URL to your APK
4. Click Install when prompted

#### Option B: Using ADB from Computer
1. Find your Fire TV's IP address:
   - Settings → My Fire TV → About → Network
   
2. On your computer, open terminal and run:
   ```bash
   adb connect <YOUR_FIRE_TV_IP>:5555
   adb install /path/to/app-debug.apk
   ```

### Step 3: Launch and Play
1. Find "Baduk for Fire TV" in your Fire TV apps
2. Launch it
3. Use your Fire TV remote to navigate and play!

## For Developers

### Prerequisites
- Android Studio (latest version)
- JDK 8+
- Android SDK API 34

### Build Steps
1. Open Android Studio
2. Select "Open an Existing Project"
3. Navigate to the `badukapp` folder
4. Wait for Gradle sync
5. Click the green "Run" button or press Shift+F10

### Command Line Build
```bash
cd badukapp
chmod +x gradlew  # First time only
./gradlew assembleDebug
```

APK location: `app/build/outputs/apk/debug/app-debug.apk`

## Testing Without Fire TV

You can test the app using Android Studio's emulator:
1. Create a new Virtual Device (AVD)
2. Choose a TV device (e.g., "Android TV (1080p)")
3. Run the app on the emulator

## Customization

### Change the Website
Edit `MainActivity.kt` line 58:
```kotlin
webView.loadUrl("https://online-go.com")  // Change this URL
```

### Modify Navigation Behavior
Edit `app/src/main/assets/ogs-keyboard-nav.js`

### Change App Name
Edit `app/src/main/res/values/strings.xml`:
```xml
<string name="app_name">Your App Name</string>
```

## Troubleshooting

### "Installation Failed"
- Ensure "Apps from Unknown Sources" is enabled
- Try uninstalling any previous version first

### "App Crashes on Launch"
- Check logcat: `adb logcat | grep BadukApp`
- Ensure internet connection is available

### "Navigation Not Working"
- The script injects automatically when pages load
- Try refreshing the page (back button, then forward)
- Check if JavaScript is enabled (it should be by default)

### "Can't Connect via ADB"
- Ensure Fire TV and computer are on same network
- Try restarting Fire TV
- Re-enable ADB debugging in settings

## Remote Debugging

To debug the WebView:
1. Connect via ADB
2. Open Chrome on your computer
3. Navigate to `chrome://inspect`
4. Find your device and click "inspect"

## Support

For issues with:
- **The app**: Check the logs and README
- **Online-Go.com**: Visit their support forums
- **Fire TV**: Check Amazon's Fire TV documentation
