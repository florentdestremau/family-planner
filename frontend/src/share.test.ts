import { afterEach, describe, expect, it, vi } from "vitest";
import { shareOrCopy, staySharePayload } from "./share";

const stay = { slug: "abc", name: "Toussaint", start_date: "2026-10-30", end_date: "2026-11-01" };
const payload = staySharePayload(stay, "https://exemple.test");

function mockShare(impl: (data: ShareData) => Promise<void>) {
  const share = vi.fn<(data: ShareData) => Promise<void>>(impl);
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  return share;
}

afterEach(() => {
  delete (navigator as { share?: unknown }).share;
  vi.restoreAllMocks();
});

describe("share", () => {
  it("prépare le message et le lien famille du séjour", () => {
    expect(payload).toEqual({
      title: "Toussaint",
      text: "Toussaint — du vendredi 30 octobre au dimanche 1 novembre. Retrouve le programme, les repas, les chambres et les présences.",
      url: "https://exemple.test/s/abc",
    });
  });

  it("ouvre la feuille de partage native", async () => {
    const share = mockShare(() => Promise.resolve());
    await expect(shareOrCopy(payload)).resolves.toBe("shared");
    expect(share).toHaveBeenCalledWith(payload);
  });

  it("ne dit rien quand la feuille est fermée", async () => {
    mockShare(() => Promise.reject(new DOMException("annulé", "AbortError")));
    await expect(shareOrCopy(payload)).resolves.toBe("cancelled");
  });

  it("demande le lien quand le partage échoue", async () => {
    mockShare(() => Promise.reject(new DOMException("interdit", "NotAllowedError")));
    await expect(shareOrCopy(payload)).resolves.toBe("manual");
  });

  it("demande le lien quand le partage échoue sans DOMException", async () => {
    mockShare(() => Promise.reject(new Error("boum")));
    await expect(shareOrCopy(payload)).resolves.toBe("manual");
  });

  it("demande le lien quand le navigateur ne sait pas partager", async () => {
    await expect(shareOrCopy(payload)).resolves.toBe("manual");
  });
});
