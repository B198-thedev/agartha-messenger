// One-time CLI utility to grant or revoke the Firebase Auth `admin` custom claim.
// Never commit service account JSON keys into this repository.
//
// Usage:
//   npm install firebase-admin
//   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
//   node scripts/set-admin-claim.mjs <FIREBASE_USER_UID> [true|false]

import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const [, , uid, flagArg = "true"] = process.argv;
if (!uid) {
  console.error("Usage: node scripts/set-admin-claim.mjs <FIREBASE_USER_UID> [true|false]");
  process.exit(1);
}

const isAdmin = flagArg !== "false";

initializeApp({
  credential: applicationDefault()
});

const auth = getAuth();
await auth.setCustomUserClaims(uid, { admin: isAdmin });
const updated = await auth.getUser(uid);

console.log(`Updated custom claims for ${updated.email || uid}:`, updated.customClaims);
console.log("Ask the user to sign out and sign back in so their ID token refreshes.");
