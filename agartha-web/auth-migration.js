/* =========================================================
   AGARTHA — FIREBASE EMAIL/PASSWORD AUTH & MIGRATION HELPER
   Replaces Anonymous Auth + DB password hashes safely while
   preserving existing userId records and E2EE key mappings.
   ========================================================= */
(function () {
  "use strict";

  /**
   * MODE:
   * - "hybrid": During rollout, allows existing users to link their legacy
   *             username/password record to a real Firebase Email/Password account.
   * - "strict": After all members have linked their accounts and new RTDB rules
   *             are published, blocks anonymous auth completely.
   */
  const MODE = "hybrid";

  function getAuth() {
    if (typeof firebase === "undefined" || typeof firebase.auth !== "function") {
      throw new Error("Firebase Auth SDK is not loaded.");
    }
    return firebase.auth();
  }

  function isNonAnonymousUser(user) {
    return Boolean(user && !user.isAnonymous && user.email);
  }

  async function isAdminFromToken(user, forceRefresh = false) {
    if (!isNonAnonymousUser(user)) return false;
    const tokenResult = await user.getIdTokenResult(forceRefresh);
    return Boolean(tokenResult && tokenResult.claims && tokenResult.claims.admin === true);
  }

  async function signInWithEmail(email, password) {
    const auth = getAuth();
    const cred = await auth.signInWithEmailAndPassword(String(email).trim(), String(password));
    return cred.user;
  }

  async function registerWithEmail(email, password) {
    const auth = getAuth();
    const cred = await auth.createUserWithEmailAndPassword(String(email).trim(), String(password));
    return cred.user;
  }

  async function sendPasswordReset(email) {
    const auth = getAuth();
    await auth.sendPasswordResetEmail(String(email).trim());
  }

  async function resolveLinkedUserId(db, user) {
    if (!db || !isNonAnonymousUser(user)) return null;
    const snap = await db.ref("authLinks/" + user.uid + "/userId").once("value");
    return snap.val() || null;
  }

  async function linkLegacyUser(db, user, legacyUserId) {
    if (!db || !isNonAnonymousUser(user) || !legacyUserId) {
      throw new Error("Valid Email/Password user and legacyUserId are required.");
    }
    const existing = await resolveLinkedUserId(db, user);
    if (existing) return existing;
    await db.ref("authLinks/" + user.uid).set({
      userId: String(legacyUserId),
      linkedAt: firebase.database.ServerValue.TIMESTAMP
    });
    return String(legacyUserId);
  }

  async function clearLegacyPasswordFields(db, userId) {
    if (!db || !userId) return;
    await db.ref("users/" + userId).update({
      passwordHash: null,
      passwordSalt: null,
      hashAlgo: null,
      inviteCode: null,
      codeHash: null
    });
  }

  async function ensureStrictEmailSession() {
    const auth = getAuth();
    if (isNonAnonymousUser(auth.currentUser)) return auth.currentUser;
    if (MODE === "strict") return null;
    return auth.currentUser || null;
  }

  window.AgarthaAuth = Object.freeze({
    MODE,
    isStrictEmailAuth: () => MODE === "strict",
    isNonAnonymousUser,
    isAdminFromToken,
    signInWithEmail,
    registerWithEmail,
    sendPasswordReset,
    resolveLinkedUserId,
    linkLegacyUser,
    clearLegacyPasswordFields,
    ensureStrictEmailSession
  });
})();
