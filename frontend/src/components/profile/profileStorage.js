import { getProfileFields } from "./profileFields";

const STORAGE_PREFIX = "roomsplits_profile_";
const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Temporary local browser storage until a backend profile update API is added to authRoutes.js.
export function loadProfileDetails(userId) {
  if (!userId) return {};
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    if (
      parsed.avatarUrl &&
      (typeof parsed.avatarUrl !== "string" ||
        !/^data:image\/(jpeg|png|webp);base64,/i.test(parsed.avatarUrl))
    ) {
      delete parsed.avatarUrl;
    }
    return parsed;
  } catch {
    return {};
  }
}

export function saveProfileDetails(userId, data) {
  if (!userId) return { ok: false, error: "Missing user identifier." };
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${userId}`,
      JSON.stringify(data)
    );
    return { ok: true };
  } catch (err) {
    const isQuota =
      err?.name === "QuotaExceededError" ||
      err?.code === 22 ||
      err?.code === 1014;
    return {
      ok: false,
      error: isQuota
        ? "Browser storage is full. Try a smaller profile photo."
        : "Could not save profile changes locally.",
    };
  }
}

export function validateAndReadAvatarFile(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ ok: false, error: "No image selected." });
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      resolve({
        ok: false,
        error: "Please choose a JPEG, PNG, or WebP image.",
      });
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      resolve({
        ok: false,
        error: "Profile photo must be 1.5 MB or smaller.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve({ ok: true, dataUrl: reader.result });
      } else {
        resolve({ ok: false, error: "Unable to read image file." });
      }
    };
    reader.onerror = () => {
      resolve({ ok: false, error: "Unable to read image file." });
    };
    reader.readAsDataURL(file);
  });
}

export function getProfileCompletion(userRole, details = {}) {
  const fields = getProfileFields(userRole);
  const total = fields.length;
  const completed = fields.filter((field) => {
    const val = details?.[field.key];
    return val !== undefined && val !== null && String(val).trim() !== "";
  }).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}
