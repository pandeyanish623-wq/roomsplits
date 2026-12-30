const TECHNICAL_ERROR_PATTERNS = [
  /<!doctype/i,
  /<html/i,
  /<body/i,
  /Request failed with status code/i,
  /Network Error/i,
  /ECONNREFUSED/i,
  /ENOTFOUND/i,
  /ETIMEDOUT/i,
  /CastError/i,
  /MongoServerError/i,
  /MongooseError/i,
  /ObjectId/i,
  /SyntaxError/i,
  /TypeError/i,
  /ReferenceError/i,
  /\bat\s+[^\n]+\([^)]+:\d+:\d+\)/,
  /https?:\/\/[^\s]+/i,
  /[a-zA-Z]:\\[^\s]+/,
  /\/(usr|var|home|app|opt|src)\//,
];

const STATUS_FALLBACKS = {
  400: "Please check the entered details and try again.",
  401: "Your session has expired or your credentials are invalid. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested item could not be found.",
  409: "This record already exists or conflicts with an existing entry.",
  422: "Some submitted values are invalid. Please review and try again.",
  429: "Too many attempts. Please wait a moment and try again.",
};

const RESTRICTED_PROBE_PATTERNS = [
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)\.git(\/|$)/i,
  /(^|\/)wp-admin(\/|$)/i,
  /(^|\/)wp-login\.php$/i,
  /(^|\/)admin\.php$/i,
  /\.(php|sql|bak|old|orig|swp|yml|yaml|toml|ini|log)$/i,
  /(^|\/)(package\.json|package-lock\.json|composer\.json)$/i,
  /(^|\/)(backend|config)(\/|$)/i,
  /\.\.[/\\]/,
];

function isSafeMessageText(text) {
  if (typeof text !== "string") return false;
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 220) return false;
  return !TECHNICAL_ERROR_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function getFriendlyErrorMessage(
  err,
  fallback = "Something went wrong. Please try again."
) {
  if (!err) return fallback;

  if (!err.response) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return "Check your internet connection and try again.";
    }
    const rawMsg = String(err.message || "");
    if (/cors|origin|cross-origin|blocked/i.test(rawMsg)) {
      return "This preview URL is not allowed to reach the server right now. Please try on the main site or localhost.";
    }
    return "Unable to reach the server right now. Check your internet connection and try again.";
  }

  const { status, data } = err.response;

  if (status >= 500) {
    return "A server issue occurred. Please try again shortly.";
  }

  if (status === 429) {
    return STATUS_FALLBACKS[429];
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const safeErrors = data.errors
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(isSafeMessageText);
    if (safeErrors.length > 0) {
      return safeErrors.slice(0, 3).join(" ");
    }
  }

  if (isSafeMessageText(data?.message)) {
    return data.message.trim();
  }

  if (status && STATUS_FALLBACKS[status]) {
    return STATUS_FALLBACKS[status];
  }

  return fallback;
}

export function isSafeRedirectPath(path) {
  if (typeof path !== "string") return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/")) return false;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return false;
  if (/[\r\n\0]/.test(trimmed)) return false;
  return true;
}

export function getSafeExternalUrl(url) {
  if (typeof url !== "string" || !url.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) {
    return isSafeRedirectPath(trimmed) ? trimmed : null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidObjectId(id) {
  return /^[a-fA-F0-9]{24}$/.test(String(id || "").trim());
}

export function isRestrictedProbePath(pathname = "") {
  let decoded = String(pathname || "");
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    return true;
  }
  const normalized = decoded.replace(/\\+/g, "/").toLowerCase();
  return RESTRICTED_PROBE_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function validateUploadFiles(
  fileList,
  {
    maxBytes = 5 * 1024 * 1024,
    allowedTypes = ["image/jpeg", "image/png", "image/webp"],
    maxCount = 10,
    label = "File",
  } = {}
) {
  const files = Array.from(fileList || []);
  if (files.length > maxCount) {
    return {
      ok: false,
      files: [],
      error: `You can upload up to ${maxCount} files at a time.`,
    };
  }

  const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
  for (const file of files) {
    if (!allowedTypes.includes(file.type)) {
      return {
        ok: false,
        files: [],
        error: `${label} "${file.name}" has an unsupported file format.`,
      };
    }
    if (file.size > maxBytes) {
      return {
        ok: false,
        files: [],
        error: `${label} "${file.name}" exceeds the ${maxMb} MB size limit.`,
      };
    }
  }

  return { ok: true, files, error: "" };
}

export function clearStaleClientAuthKeys() {
  if (typeof window === "undefined") return;
  const legacyAuthKeys = ["token", "accessToken", "refreshToken", "authToken", "user"];
  try {
    for (const key of legacyAuthKeys) {
      window.localStorage?.removeItem(key);
      window.sessionStorage?.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in private contexts
  }
}
