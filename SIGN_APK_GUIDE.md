# 🔐 Sign Your APK for Production

## 📋 Overview

An unsigned APK cannot be uploaded to Google Play Store. You need to sign it with a keystore.

## 🔑 Step 1: Generate Keystore (One-Time Setup)

```bash
cd android/app

keytool -genkey -v -keystore mad4coco-release.keystore -alias mad4coco -keyalg RSA -keysize 2048 -validity 10000
```

### You'll Be Asked:

1. **Keystore password:** (create a strong password)
2. **Re-enter password:** (confirm it)
3. **First and last name:** Your name or company name
4. **Organizational unit:** Your department (e.g., "Development")
5. **Organization:** Your company name (e.g., "Mad4Coco")
6. **City:** Your city
7. **State:** Your state/province
8. **Country code:** Two-letter code (e.g., "US", "UK", "PK")
9. **Confirm:** Type "yes"
10. **Key password:** (can be same as keystore password)

### ⚠️ IMPORTANT: Save These Securely!

- **Keystore file:** `mad4coco-release.keystore`
- **Keystore password**
- **Key password**
- **Alias:** `mad4coco`

**You MUST use the same keystore for ALL future updates!** If you lose it, you cannot update your app on Google Play.

## 📝 Step 2: Create key.properties

Create `android/key.properties`:

```properties
storePassword=YOUR_KEYSTORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=mad4coco
storeFile=app/mad4coco-release.keystore
```

**Replace:**
- `YOUR_KEYSTORE_PASSWORD` with your actual keystore password
- `YOUR_KEY_PASSWORD` with your actual key password

### Example:

```properties
storePassword=MySecurePass123!
keyPassword=MySecurePass123!
keyAlias=mad4coco
storeFile=app/mad4coco-release.keystore
```

## 🔒 Step 3: Secure Your Keystore

### Add to .gitignore

Make sure these are in your `.gitignore`:

```
# Keystore files
*.keystore
*.jks
key.properties
```

**NEVER commit your keystore or passwords to Git!**

### Backup Your Keystore

1. Copy `mad4coco-release.keystore` to a secure location
2. Save passwords in a password manager
3. Keep multiple backups (USB drive, cloud storage, etc.)

## 🏗️ Step 4: Build Signed APK

```bash
# Clean previous builds
cd android
gradlew clean

# Build signed release APK
gradlew assembleRelease
```

### ✅ Signed APK Location:

```
android/app/build/outputs/apk/release/app-release.apk
```

## 🎯 Verify APK is Signed

```bash
cd android/app/build/outputs/apk/release

# Windows
jarsigner -verify -verbose -certs app-release.apk

# Should show: "jar verified"
```

## 📦 Build AAB (Android App Bundle) for Google Play

Google Play prefers AAB format over APK:

```bash
cd android
gradlew bundleRelease
```

**AAB Location:**
```
android/app/build/outputs/bundle/release/app-release.aab
```

## 🚀 Upload to Google Play

1. **Go to:** https://play.google.com/console
2. **Create app** (if first time)
3. **Production → Create new release**
4. **Upload AAB:** `app-release.aab`
5. **Fill release details**
6. **Submit for review**

## 🔄 Future Updates

### Increment Version

Edit `android/app/build.gradle`:

```gradle
defaultConfig {
    versionCode 2        // Increment by 1
    versionName "1.1"    // Update version name
}
```

### Build New Release

```bash
npm run build
npx cap sync android
cd android
gradlew clean
gradlew bundleRelease
```

## 🛠️ Troubleshooting

### Error: "Keystore was tampered with"

Wrong password. Double-check your `key.properties`.

### Error: "Cannot find keystore"

Check the `storeFile` path in `key.properties`. Should be:
```
storeFile=app/mad4coco-release.keystore
```

### Error: "Failed to sign APK"

Make sure `key.properties` exists in `android/` folder.

## 📊 Complete Build Script

Create `build-release.sh`:

```bash
#!/bin/bash

echo "🏗️  Building Mad4Coco Release APK..."

# Build web app
echo "📦 Building web app..."
npm run build

# Sync to Android
echo "🔄 Syncing to Android..."
npx cap sync android

# Build signed APK
echo "🔐 Building signed APK..."
cd android
gradlew clean
gradlew assembleRelease
cd ..

echo "✅ Signed APK built successfully!"
echo "📍 Location: android/app/build/outputs/apk/release/app-release.apk"

# Verify signature
echo "🔍 Verifying signature..."
jarsigner -verify android/app/build/outputs/apk/release/app-release.apk

echo "🎉 Done! Ready for Google Play!"
```

For Windows, create `build-release.bat`:

```batch
@echo off
echo Building Mad4Coco Release APK...

echo Building web app...
call npm run build

echo Syncing to Android...
call npx cap sync android

echo Building signed APK...
cd android
call gradlew clean
call gradlew assembleRelease
cd ..

echo Signed APK built successfully!
echo Location: android\app\build\outputs\apk\release\app-release.apk

echo Verifying signature...
jarsigner -verify android\app\build\outputs\apk\release\app-release.apk

echo Done! Ready for Google Play!
pause
```

## ✅ Checklist

- [ ] Generated keystore
- [ ] Saved passwords securely
- [ ] Created `key.properties`
- [ ] Added keystore to `.gitignore`
- [ ] Backed up keystore file
- [ ] Built signed APK
- [ ] Verified signature
- [ ] Tested APK on device
- [ ] Ready for Google Play!

## 🎉 Success!

Your APK is now signed and ready for production release on Google Play Store!

---

**Security Reminder:** Never share your keystore or passwords. Keep multiple secure backups!
