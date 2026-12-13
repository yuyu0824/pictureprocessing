/* 拼图工坊 Service Worker
 * 缓存策略：
 * - 页面导航：network-first，离线回退到缓存中的 index.html
 * - 同源静态资源：cache-first
 * - CDN / 字体等跨域资源：stale-while-revalidate
 *
 * 更新应用后请把 CACHE_VERSION 加 1，避免旧缓存长期占用。
 */
// 与 index.html 的 <meta name="app-version"> 保持一致；每次发布改版本时同步加一。
const CACHE_VERSION = "v1.4-export-folder";
const SHELL_CACHE = `photo-studio-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `photo-studio-runtime-${CACHE_VERSION}`;

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon-32.png",
  "./favicon-48.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-192-maskable.png",
  "./icon-512-maskable.png",
  "./apple-touch-icon.png"
];

const CDN_ASSETS = [
  "https://cdn.tailwindcss.com",
  "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Serif+SC:wght@400;700&display=swap",
  "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"
];

const OFFLINE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>拼图工坊 · 离线</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0c10;color:#f8fafc;font:15px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    main{max-width:320px;padding:28px;text-align:center}
    h1{font-size:20px;margin:0 0 10px}
    p{margin:0;color:#9aa4b0}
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

  const runtime = await caches.open(RUNTIME_CACHE);
  await Promise.all(CDN_ASSETS.map((url) => warmUrl(runtime, url)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    precache()
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.warn("[SW] 安装阶段出现异常：", error);
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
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
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      const shell = await caches.open(SHELL_CACHE);
      await shell.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return new Response("", { status: 503, statusText: "Offline" });
  }
}

async function staleWhileRevalidate(request) {
  const runtime = await caches.open(RUNTIME_CACHE);
  const cached = await runtime.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (isCacheable(response)) await runtime.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  return cached || network || new Response("", { status: 503, statusText: "Offline" });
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

  event.respondWith(staleWhileRevalidate(request));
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
