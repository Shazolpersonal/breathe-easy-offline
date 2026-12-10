// Installs the final brand icons (মুহূর্ত ব্রেথ) from resources/icons.b64.json.
// The PNGs are stored base64-encoded because this repo is updated through a
// text-only push path; decoding restores the exact brand-design files.
// Run before the web build (writes public/*) and again after
// `cap add android` (also writes the Android launcher icons).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = JSON.parse(readFileSync(join(root, "resources/icons.b64.json"), "utf8"));
const resDir = join(root, "android/app/src/main/res");
const hasAndroid = existsSync(resDir);

for (const [path, b64] of Object.entries(files)) {
  let out;
  if (path.startsWith("public/")) {
    out = join(root, path);
  } else if (path.startsWith("android/")) {
    if (!hasAndroid) continue;
    out = join(resDir, path.slice("android/".length));
  } else {
    continue;
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(b64, "base64"));
  console.log("wrote", out.replace(root + "/", ""));
}

if (hasAndroid) {
  const valuesDir = join(resDir, "values");
  mkdirSync(valuesDir, { recursive: true });
  writeFileSync(
    join(valuesDir, "ic_launcher_background.xml"),
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B3D2E</color>\n</resources>\n',
  );
  console.log("wrote android adaptive-icon background color #0B3D2E");
} else {
  console.log("android/ not present, skipped launcher icons");
}

// Keep the Android versionName in step with package.json (1.0.0).
if (hasAndroid) {
  const gradlePath = join(root, "android/app/build.gradle");
  if (existsSync(gradlePath)) {
    const gradle = readFileSync(gradlePath, "utf8");
    const patched = gradle.replace(/versionName "[^"]*"/, 'versionName "1.0.0"');
    if (patched !== gradle) {
      writeFileSync(gradlePath, patched);
      console.log("patched android versionName to 1.0.0");
    }
  }
}

// versionName patch runs after cap add android, via capacitor:sync:before hook.

// Android manifest: mic/camera permissions for breath detection and
// heart-rate features (requested at runtime only when the user opens them),
// plus a stable versionCode derived from the versionName (1.0.0 -> 10000).
if (hasAndroid) {
  const manifestPath = join(root, "android/app/src/main/AndroidManifest.xml");
  if (existsSync(manifestPath)) {
    let manifest = readFileSync(manifestPath, "utf8");
    for (const perm of ["android.permission.RECORD_AUDIO", "android.permission.CAMERA"]) {
      if (!manifest.includes(perm)) {
        manifest = manifest.replace(
          /(<uses-permission android:name="android\.permission\.INTERNET" \/>)/,
          `$1\n    <uses-permission android:name="${perm}" />`,
        );
      }
    }
    if (!manifest.includes("android.hardware.camera")) {
      manifest = manifest.replace(
        /(<uses-permission android:name="android\.permission\.CAMERA" \/>)/,
        '$1\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <uses-feature android:name="android.hardware.microphone" android:required="false" />',
      );
    }
    writeFileSync(manifestPath, manifest);
    console.log("patched AndroidManifest permissions (mic/camera, optional features)");
  }
  const gradlePath2 = join(root, "android/app/build.gradle");
  if (existsSync(gradlePath2)) {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const [maj, min, pat] = String(pkg.version || "1.0.0").split(".").map((n) => parseInt(n, 10) || 0);
    const code = maj * 10000 + min * 100 + pat;
    let gradle2 = readFileSync(gradlePath2, "utf8");
    gradle2 = gradle2.replace(/versionCode \d+/, `versionCode ${code}`);
    gradle2 = gradle2.replace(/versionName "[^"]*"/, `versionName "${pkg.version}"`);
    writeFileSync(gradlePath2, gradle2);
    console.log(`patched android versionCode ${code} versionName ${pkg.version}`);
  }
}
