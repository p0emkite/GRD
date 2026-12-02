# GRD PWA v1

Install from the lobby menu → 앱 설치, or the browser installation menu. On iPhone/iPad use Safari → Share → Add to Home Screen → Open as Web App (if shown).

The manifest uses standalone display and relative root scope, without forcing orientation. The existing GRD wordmark is centered on a navy square, within the maskable safe area. The 180px Apple touch icon and 192/512px manifest PNGs use the same artwork.

The service worker only handles GET navigation to the game entry; it uses the network and offers a connection notice on fetch failure. It does not cache game bundles, member media, cloud/auth responses or saves, or force an active worker swap. Browser HTTP caching is unchanged. Offline gameplay, push notifications and native performance improvements are outside v1.

QA before production: serve over HTTPS/localhost; check manifest and icons in DevTools; install on Android Chrome, iOS Safari and desktop Edge/Chrome; verify lobby menu hides in standalone, safe areas in portrait, gameplay and login/save behavior (iOS may need a separate sign-in), offline launch and recovery, updated builds and Studio routes. Do not test using file://.
