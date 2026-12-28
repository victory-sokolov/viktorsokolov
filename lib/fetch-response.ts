/** Fetch a resource and reject unsuccessful HTTP responses before consuming the body. */
export async function fetchResponse(url: string): Promise<Response> {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response;
}
