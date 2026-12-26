import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchResponse } from "./fetch-response";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("fetchResponse", () => {
    it("returns RSS text unchanged", async () => {
        const feed = "<rss><channel>Example</channel></rss>";
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(feed));
        vi.stubGlobal("fetch", fetchMock);

        const response = await fetchResponse("https://example.com/rss.xml");

        expect(await response.text()).toBe(feed);
        expect(fetchMock).toHaveBeenCalledWith("https://example.com/rss.xml", {
            signal: expect.any(AbortSignal),
        });
    });

    it("preserves binary image data", async () => {
        const bytes = new Uint8Array([0, 128, 255]);
        vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(new Response(bytes)));

        const response = await fetchResponse("https://example.com/image.jpg");

        expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
    });

    it("rejects unsuccessful HTTP responses", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockResolvedValue(new Response("Not found", { status: 404 })),
        );

        await expect(fetchResponse("https://example.com/missing")).rejects.toThrow("HTTP 404");
    });

    it("propagates network errors", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockRejectedValue(new Error("Network failure")),
        );

        await expect(fetchResponse("https://example.com")).rejects.toThrow("Network failure");
    });
});
