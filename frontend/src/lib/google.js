const GIS_SRC = "https://accounts.google.com/gsi/client";

export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

export const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID);

let gisPromise = null;

/** Loads the Google Identity Services script once and resolves with window.google. */
export function loadGoogleIdentity() {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  if (gisPromise) return gisPromise;

  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
    const script = existing || document.createElement("script");

    const onLoad = () => resolve(window.google);
    const onError = () =>
      reject(new Error("Could not load Google sign-in. Check your connection and try again."));

    if (existing && window.google?.accounts?.oauth2) return onLoad();

    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });

    if (!existing) {
      script.src = GIS_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }).catch((error) => {
    gisPromise = null;
    throw error;
  });

  return gisPromise;
}

/**
 * Opens Google's account chooser and resolves with an OAuth access token.
 * The backend verifies the token with Google before issuing a CRAVELY session.
 */
export async function requestGoogleAccessToken() {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error("Google sign-in is not configured yet.");
  }

  await loadGoogleIdentity();

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      prompt: "select_account",
      callback: (response) => {
        if (response?.access_token) {
          resolve(response.access_token);
          return;
        }
        reject(
          new Error(
            response?.error === "access_denied"
              ? "Google sign-in was cancelled."
              : "Google sign-in failed. Please try again."
          )
        );
      },
      error_callback: (error) => {
        reject(
          new Error(
            error?.type === "popup_closed"
              ? "Google sign-in was cancelled."
              : "Google sign-in could not open. Allow pop-ups for this site and try again."
          )
        );
      },
    });

    client.requestAccessToken();
  });
}
