"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from "firebase/auth";

const PENDING_FLOW_KEY = "campusoau_google_redirect_flow";

let auth;
let googleProvider;
let persistenceInitialized = false;

export function getGoogleAuth() {
  if (auth && googleProvider) return { auth, googleProvider };

  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Missing Firebase client configuration: ${missing.join(", ")}`);
  }

  const app = getApps().length ? getApp() : initializeApp(config);
  auth = getAuth(app);

  // Set persistence once at initialization (never awaited inside a click handler)
  if (!persistenceInitialized && typeof window !== "undefined") {
    persistenceInitialized = true;
    void setPersistence(auth, browserLocalPersistence).catch(() => {});
  }

  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
  return { auth, googleProvider };
}

export function canUsePopupFallback() {
  if (typeof window === "undefined" || typeof window.open !== "function") {
    return false;
  }

  const ua = window.navigator?.userAgent || "";
  // Embedded WebViews routinely block OAuth popups
  const isInAppWebView = /(FBAN|FBAV|Instagram|Line|MicroMessenger|Twitter|Snapchat)/i.test(ua);
  return !isInAppWebView;
}

export function shouldFallbackToPopup(error) {
  const code = error?.code || "";
  return ![
    "auth/unauthorized-domain",
    "auth/operation-not-allowed",
    "auth/invalid-api-key",
    "auth/network-request-failed",
  ].includes(code);
}

export function savePendingGoogleFlow(flow) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PENDING_FLOW_KEY, JSON.stringify(flow));
  } catch {
    /* ignore storage quota/privacy mode errors */
  }
}

export function readPendingGoogleFlow() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_FLOW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingGoogleFlow() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_FLOW_KEY);
  } catch {
    /* ignore */
  }
}

export function getFirebaseAuthErrorMessage(error) {
  const code = error?.code || "";
  const rawMessage = String(error?.message || "");

  switch (code) {
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups for this site or try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google sign-in. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/invalid-action":
      return "The Google sign-in session expired or was invalid. Please try signing in again.";
    case "auth/operation-not-allowed":
      return "Google sign-in is not enabled in Firebase Authentication. Enable the Google provider in Firebase Console.";
    default:
      if (/requested action is invalid/i.test(rawMessage)) {
        return "The Google sign-in request was invalid or expired. Check your Authorized domains and try again.";
      }
      return rawMessage || "Google sign-in failed. Please try again.";
  }
}
