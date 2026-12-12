// Lightweight device fingerprint used only to stop free-credit abuse
// (same device claiming free credits with many email addresses).
// Returns a SHA-256 hex digest; raw signals never leave the browser.

let cached: Promise<string | null> | null = null;

async function computeFingerprint(): Promise<string | null> {
  try {
    const nav = window.navigator;
    const parts: string[] = [
      nav.userAgent || "",
      nav.language || "",
      String(nav.hardwareConcurrency || ""),
      // @ts-expect-error deviceMemory is not in every TS lib
      String(nav.deviceMemory || ""),
      `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`,
      Intl.DateTimeFormat().resolvedOptions().timeZone || "",
      String(new Date().getTimezoneOffset()),
    ];

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 220;
      canvas.height = 40;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.textBaseline = "top";
        ctx.font = "14px Arial";
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(0, 0, 220, 40);
        ctx.fillStyle = "#ffffff";
        ctx.fillText("ShortlistCV device check", 8, 10);
        parts.push(canvas.toDataURL());
      }
    } catch {
      // Canvas unavailable; other signals still identify the device.
    }

    const digest = await window.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(parts.join("|"))
    );
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

export function getDeviceFingerprint(): Promise<string | null> {
  if (!cached) cached = computeFingerprint();
  return cached;
}
