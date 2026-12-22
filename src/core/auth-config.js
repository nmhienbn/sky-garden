// Public browser configuration. A Google OAuth Client ID is not a secret.
// Add the exact static-site origin (for example https://name.github.io) to the
// OAuth client's Authorized JavaScript origins before enabling Google login.
window.KVTM_AUTH_CONFIG = Object.freeze({
  googleClientId: "",
  rememberProfile: true,
  demoEnabled: true,
  offlineEnabled: true
});