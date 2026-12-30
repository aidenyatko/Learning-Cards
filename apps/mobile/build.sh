set -eu
abi=${LC_ABI-x86_64}
case "$abi" in
  x86_64) suffix=''; legacy=false ;;
  # Extract ARM64 libraries so translated processes can load them without direct APK lookup.
  arm64-v8a) suffix="-$abi"; legacy=true ;;
  *) echo 'LC_ABI must be x86_64 or arm64-v8a' >&2; exit 2 ;;
esac
modules="$PWD/../../node_modules"
"$modules/.bin/expo" prebuild --platform android --no-install --template "$modules/expo/template.tgz"
cd android
echo 'distributionSha256Sum=2ab2958f2a1e51120c326cad6f385153bb11ee93b3c216c5fccebfdfbb7ec6cb' >> gradle/wrapper/gradle-wrapper.properties

# Use release libraries and bundled JS in both variants. Gradle's debuggable
# flag would compile the QA app's C++ bindings against the Debug ABI.
cat >> app/build.gradle <<'GRADLE'

android.buildTypes {
    qa {
        initWith release
        applicationIdSuffix '.qa'
        matchingFallbacks = ['release']
    }
}
GRADLE

# Only this test package allows run-as. Neither release nor its manifest changes.
mkdir -p app/src/qa
cat > app/src/qa/AndroidManifest.xml <<'MANIFEST'
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
          xmlns:tools="http://schemas.android.com/tools">
    <application android:debuggable="true" tools:ignore="HardcodedDebugMode" />
</manifest>
MANIFEST

# Local test builds only. No release signing credentials enter this container.
rm -f app/debug.keystore
keytool -genkeypair -keystore app/debug.keystore -alias androiddebugkey -keyalg RSA -keysize 2048 \
  -storepass android -keypass android -validity 30 -dname "CN=Learning Cards Local"
./gradlew --no-daemon --build-cache --max-workers=2 :app:assembleRelease :app:assembleQa \
  -Pexpo.useLegacyPackaging="$legacy" \
  -PreactNativeArchitectures="$abi" -Pandroid.enableMinifyInReleaseBuilds=false

tools="$ANDROID_HOME/build-tools/37.0.0"
for variant in release qa; do
  apk="app/build/outputs/apk/$variant/app-$variant.apk"
  package=com.learningcards.mobile
  if [ "$variant" = qa ]; then package="$package.qa"; fi
  "$tools/apksigner" verify "$apk"
  apkanalyzer manifest print "$apk" > /tmp/manifest.xml
  grep -F "package=\"$package\"" /tmp/manifest.xml
  grep -F 'android:allowBackup="false"' /tmp/manifest.xml
  if [ "$abi" = arm64-v8a ]; then
    grep -F 'android:extractNativeLibs="true"' /tmp/manifest.xml
  fi
  if grep -Eq 'android\.permission\.INTERNET|android:dataExtractionRules|android:fullBackupContent' /tmp/manifest.xml; then
    echo "Unexpected network permission or backup rules in $apk" >&2
    exit 1
  fi
  if grep -Fq 'android:debuggable="true"' /tmp/manifest.xml; then
    test "$variant" = qa
  else
    test "$variant" = release
  fi
  "$tools/aapt" list "$apk" > /tmp/files
  grep -Fx 'assets/index.android.bundle' /tmp/files
  test "$(awk -F/ '/^lib\/.*\.so$/ {print $2}' /tmp/files | sort -u)" = "$abi"
done
for variant in release qa; do
  cp "app/build/outputs/apk/$variant/app-$variant.apk" "/out/learning-cards-$variant$suffix.apk"
done
