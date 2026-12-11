import vinext from "vinext/server/fetch-handler";

const videos = new Map([
  ["/media/pique-nique.mp4", "/image/pique-nique.mp4"],
  ["/media/projet-presentation.mp4", "/image/projet-presentation.mp4"],
]);

// Cloudflare Static Assets renvoie le fichier complet. Safari utilise les plages pour lire les MP4.
async function serveVideo(
  request: Request,
  assets: Fetcher,
  assetPath: string,
) {
  const headers = new Headers(request.headers);
  const range = headers.get("Range");
  const ifRange = headers.get("If-Range");
  headers.delete("Range");
  headers.delete("If-Range");
  const assetUrl = new URL(assetPath, request.url);
  const response = await assets.fetch(
    new Request(assetUrl, { method: request.method, headers }),
  );
  const responseHeaders = new Headers(response.headers);
  let size = Number(responseHeaders.get("Content-Length"));
  if (!size && response.status === 200) {
    const manifest = await assets.fetch(new URL("/resis-video-sizes.json", request.url));
    if (manifest.ok) {
      const lengths = await manifest.json<Record<string, number>>();
      size = lengths[assetPath];
    }
  }
  if (response.status !== 200 || !Number.isSafeInteger(size) || size <= 0) {
    return response;
  }

  responseHeaders.set("Accept-Ranges", "bytes");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/i);
  const canUseRange =
    !ifRange ||
    (!ifRange.startsWith("W/") &&
      [
        responseHeaders.get("ETag"),
        responseHeaders.get("Last-Modified"),
      ].includes(ifRange));
  if (
    request.method !== "GET" ||
    !response.body ||
    !match ||
    (!match[1] && !match[2]) ||
    !canUseRange
  ) {
    return new Response(response.body, {
      status: 200,
      headers: responseHeaders,
    });
  }

  const start = match[1]
    ? Number(match[1])
    : Math.max(0, size - Number(match[2]));
  const end =
    match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || start >= size || end < start) {
    await response.body.cancel();
    responseHeaders.set("Content-Range", `bytes */${size}`);
    responseHeaders.set("Content-Length", "0");
    return new Response(null, { status: 416, headers: responseHeaders });
  }

  let offset = 0;
  const bytes = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        const chunkStart = offset;
        offset += chunk.length;
        if (offset <= start) return;
        controller.enqueue(
          chunk.subarray(Math.max(0, start - chunkStart), end + 1 - chunkStart),
        );
        if (offset > end) controller.terminate();
      },
    }),
  );
  responseHeaders.set("Content-Range", `bytes ${start}-${end}/${size}`);
  responseHeaders.set("Content-Length", String(end - start + 1));
  return new Response(bytes, { status: 206, headers: responseHeaders });
}

export default {
  fetch(request: Request, env: { ASSETS: Fetcher }, context: ExecutionContext) {
    const assetPath = videos.get(new URL(request.url).pathname);
    if (assetPath && (request.method === "GET" || request.method === "HEAD")) {
      return serveVideo(request, env.ASSETS, assetPath);
    }
    return vinext.fetch(request, env, context);
  },
};
