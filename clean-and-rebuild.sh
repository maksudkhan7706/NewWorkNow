#!/bin/bash

echo "🧹 Cleaning React Native project..."

# Stop Metro bundler
echo "Stopping Metro bundler..."
pkill -f "react-native" || true
pkill -f "metro" || true

# Clean Android
echo "Cleaning Android build..."
cd android
./gradlew clean
rm -rf app/build .gradle build app/.cxx
cd ..

# Clean iOS
echo "Cleaning iOS build..."
cd ios
rm -rf build Pods Podfile.lock
cd ..

# Clean Metro cache
echo "Cleaning Metro cache..."
rm -rf $TMPDIR/metro-* $TMPDIR/haste-* $TMPDIR/react-* 2>/dev/null || true
rm -rf .metro node_modules/.cache

# Clean watchman
echo "Cleaning Watchman..."
watchman watch-del-all 2>/dev/null || true

echo "✅ Clean complete!"
echo ""
echo "Now run:"
echo "  npm start -- --reset-cache"
echo "  npx react-native run-android"

