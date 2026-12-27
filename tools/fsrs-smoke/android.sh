set -eu
node versions.cjs
node_modules/.bin/expo prebuild --platform android --no-install --template "$PWD/node_modules/expo/template.tgz"
cd android
echo 'distributionSha256Sum=2ab2958f2a1e51120c326cad6f385153bb11ee93b3c216c5fccebfdfbb7ec6cb' >> gradle/wrapper/gradle-wrapper.properties

# Replace the template key with a disposable test key inside this container.
rm -f app/debug.keystore
keytool -genkeypair -keystore app/debug.keystore -alias androiddebugkey -keyalg RSA -keysize 2048 \
  -storepass android -keypass android -validity 30 -dname "CN=Learning Cards Smoke"
./gradlew --no-daemon --max-workers=2 :app:assembleRelease \
  -PreactNativeArchitectures=x86_64 -Pandroid.enableMinifyInReleaseBuilds=false

apk=app/build/outputs/apk/release/app-release.apk
tools="$ANDROID_HOME/build-tools/37.0.0"
"$tools/apksigner" verify "$apk"
"$tools/aapt" dump permissions "$apk" > /tmp/permissions
cat /tmp/permissions
grep -Fx 'package: com.learningcards.offlinesmoke' /tmp/permissions
if grep -Fq 'android.permission.INTERNET' /tmp/permissions; then exit 1; fi
cp "$apk" /out/learning-cards-smoke.apk
