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
