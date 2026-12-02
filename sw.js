/* GRD PWA v1: network-first game entry; never cache account data or stale game builds. */
"use strict";
const scope = new URL(self.registration.scope);
const offline = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0c1527"><title>GRD · 연결 확인</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c1527;color:#f0d7ad;font:16px system-ui;text-align:center}main{padding:24px;max-width:340px}h1{letter-spacing:4px}p{color:#e3e7ef;line-height:1.7}a{display:inline-block;padding:12px 20px;border:1px solid #f0d7ad;border-radius:10px;color:inherit;text-decoration:none}</style><main><h1>GRD</h1><h2>인터넷 연결을 확인해 주세요</h2><p>걸랜디는 온라인 게임입니다. 연결을 복구한 후 다시 접속해 주세요.</p><a href="./">다시 연결</a></main></html>';
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" || url.origin !== scope.origin) return;
  if (url.pathname !== scope.pathname && url.pathname !== scope.pathname + "index.html") return;
  event.respondWith(fetch(request).catch(() => new Response(offline, {
    status: 503, headers: {"Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store"}
  })));
});
// Deliberately no skipWaiting, clients.claim, or CacheStorage: avoid mid-run
// version swaps and never persist authentication, game saves, APIs or media.
