/* IA opcional: si el entorno expone un asistente en `window.claude`, las vistas lo usan;
   si no (caso de GitHub Pages, 100% estático y sin claves), la demo sigue en modo guion. */

interface ClaudeSampler {
  (prompt: string, opts?: { modelTier?: string; cache?: boolean }): Promise<{ text?: string } | null>;
}
interface ClaudeBridge {
  use?: (capability: string) => Promise<ClaudeSampler | null>;
  complete?: (prompt: string) => Promise<string>;
}
declare global {
  interface Window {
    claude?: ClaudeBridge;
  }
}

const AI: { s: ClaudeSampler | null; ready: boolean } = { s: null, ready: false };

export function initAI(cb: (on: boolean) => void): void {
  try {
    const c = typeof window !== "undefined" ? window.claude : null;
    if (c && c.use) {
      c.use("sample")
        .then((s) => {
          AI.s = s;
          AI.ready = true;
          cb(!!s || !!c.complete);
        })
        .catch(() => {
          AI.ready = true;
          cb(!!c.complete);
        });
    } else {
      AI.ready = true;
      cb(!!(c && c.complete));
    }
  } catch {
    cb(false);
  }
}

export async function askClaude(prompt: string): Promise<string | null> {
  try {
    if (AI.s) {
      const r = await AI.s(prompt, { modelTier: "quick", cache: false });
      return (r && r.text) || null;
    }
    if (window.claude && window.claude.complete) return await window.claude.complete(prompt);
  } catch (e) {
    if (e && (e as { code?: string }).code === "not_granted") AI.s = null;
  }
  return null;
}
