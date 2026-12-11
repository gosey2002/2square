/* ==========================================================================
   투스퀘어 (2Square) — 서비스워커
   전략: 네트워크 우선(network-first)
   - 항상 최신 콘텐츠를 먼저 받아오고, 성공한 응답을 캐시에 갱신
   - 오프라인이거나 네트워크가 느릴 때(4.5초 초과) 캐시로 대체
   ========================================================================== */
var CACHE = "t2s-20261211a";

var CORE = [
  "/",
  "/index.html",
  "/parkgolf.html",
  "/benefits.html",
  "/living.html",
  "/telecom.html",
  "/guide.html",
  "/manifest.webmanifest",
  "/assets/favicon.svg",
  "/assets/style.css?v=20261211a",
  "/assets/app.js?v=20261211a",
  "/assets/data.js?v=20261209a",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/icons/apple-touch-icon.png",
  "/assets/icons/icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // 하나가 실패해도 전체 설치가 깨지지 않도록 개별로 담는다
      return Promise.all(
        CORE.map(function (url) {
          return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE) return caches.delete(key);
        })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function cachePut(request, response) {
  if (!response || response.status !== 200 || response.type === "opaque") return;
  var copy = response.clone();
  caches.open(CACHE).then(function (cache) {
    cache.put(request, copy).catch(function () {});
  }).catch(function () {});
}

function fallback(request) {
  return caches.match(request).then(function (hit) {
    if (hit) return hit;
    if (request.mode === "navigate") {
      return caches.match("/index.html").then(function (page) {
        if (page) return page;
        return new Response(
            "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
            "<title>투스퀘어</title><div style=\"font-family:sans-serif;padding:40px 24px;font-size:19px;line-height:1.7;color:#16324f\">" +
            "<b>인터넷 연결을 확인해 주세요.</b><br>연결되면 투스퀘어 화면이 다시 열립니다.</div>",
            { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
      });
    }
    return new Response("", { status: 504, statusText: "Offline" });
  });
}

function withTimeout(promise, ms) {
  return new Promise(function (resolve, reject) {
    var timer = setTimeout(function () { reject(new Error("timeout")); }, ms);
    promise.then(function (value) {
      clearTimeout(timer);
      resolve(value);
    }, function (err) {
      clearTimeout(timer);
      reject(err);
    });
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  // 외부(폰트 CDN 등)는 브라우저 기본 캐시에 맡긴다
  if (url.origin !== self.location.origin) return;

  var network = fetch(request).then(function (response) {
    cachePut(request, response);
    return response;
  });

  if (request.mode === "navigate") {
    // 느린 네트워크에서도 기본 화면이 빨리 뜨도록 4.5초 제한
    event.respondWith(
      withTimeout(network, 4500).catch(function () { return fallback(request); })
    );
    return;
  }

  event.respondWith(
    network.catch(function () { return fallback(request); })
  );
});
