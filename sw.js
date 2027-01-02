/* 拼图工坊 Service Worker
 * 缓存策略：
 * - 页面导航：network-first，离线回退到缓存中的 index.html
 * - 同源静态资源：cache-first
 * - CDN / 字体等跨域资源：stale-while-revalidate
 *
 * 更新应用后请把 CACHE_VERSION 加 1，避免旧缓存长期占用。
 */
// 与 index.html 的 <meta name="app-version"> 保持一致；每次发布改版本时同步加一。
const CACHE_VERSION = "v2.3-stickers";
const CACHE_PREFIX = `photo-studio:${self.registration.scope}:`;
const SHELL_CACHE = `${CACHE_PREFIX}shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${CACHE_VERSION}`;
const CORE_FILES = ["./index.html", "./studio.css", "./frames.js", "./studio-art.svg", "./huajian-art.svg", "./vendor/jszip-3.10.1.min.js"];

const APP_SHELL = [
  "./manifest.json",
  "./favicon-32.png",
  "./favicon-48.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-192-maskable.png",
  "./icon-512-maskable.png",
  "./apple-touch-icon.png"
];

const OFFLINE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>拼图工坊 · 离线</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f0f3f7;color:#1b2028;font:15px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    main{max-width:320px;padding:28px;text-align:center}
    h1{font-size:20px;margin:0 0 10px}
    p{margin:0;color:#596577}
  </style>
</head>
<body>
  <main>
    <h1>当前处于离线状态</h1>
    <p>首次打开需要联网加载应用。请恢复网络后刷新，或先通过浏览器菜单把应用安装到桌面。</p>
  </main>
</body>
</html>`;

function isCacheable(response) {
  return Boolean(response) && (response.ok || response.type === "opaque");
}

async function warmUrl(cache, url) {
  try {
    const request = new Request(url, { mode: "no-cors", cache: "reload" });
    const response = await fetch(request);
    if (isCacheable(response)) {
      await cache.put(url, response);
    }
  } catch (error) {
    // 单个 CDN 不可用不影响安装，其他资源仍可离线使用。
    console.warn("[SW] 预缓存失败：", url, error);
  }
}

async function precache() {
  const shell = await caches.open(SHELL_CACHE);
  // 核心文件必须全部可用，否则保留上一个可离线使用的版本。
  await shell.addAll(CORE_FILES.map((url) => new Request(url, { cache: "reload" })));
  await Promise.all(
    APP_SHELL.map(async (url) => {
      try {
        const response = await fetch(url, { cache: "reload" });
        if (isCacheable(response)) await shell.put(url, response);
      } catch (error) {
        console.warn("[SW] 应用文件缓存失败：", url, error);
      }
    })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function networkFirst(request) {
  const shell = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) await shell.put(request, response.clone());
    return response;
  } catch (error) {
    const cached =
      (await shell.match(request)) ||
      (await shell.match("./index.html")) ||
      (await shell.match("./"));
    return (
      cached ||
      new Response(OFFLINE_HTML, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    );
  }
}

async function cacheFirst(request) {
  const shell = await caches.open(SHELL_CACHE);
  const cached = await shell.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      await shell.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return new Response("", { status: 503, statusText: "Offline" });
  }
}

async function staleWhileRevalidate(request, event) {
  const runtime = await caches.open(RUNTIME_CACHE);
  const cached = await runtime.match(request);
  const network = fetch(request).then(async (response) => {
    if (isCacheable(response)) {
      await runtime.put(request, response.clone()).catch(() => {});
    }
    return response;
  }).catch(() => null);
  event.waitUntil(network);
  return cached || (await network) || new Response("", { status: 503, statusText: "Offline" });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, event));
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "CACHE_URLS" || !Array.isArray(data.urls)) return;

  event.waitUntil(
    (async () => {
      const runtime = await caches.open(RUNTIME_CACHE);
      await Promise.all(data.urls.map((url) => warmUrl(runtime, url)));
    })()
  );
});
