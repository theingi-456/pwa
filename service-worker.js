
const CACHE_NAME = "smart-vision-pwa-v1";

const CORE_FILES = [

    "./index.html",
    "./about.html",
    "./start.html",
    "./style.css",
    "./script.js",
    "./pwa.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"

];

// Install service worker

self.addEventListener("install", event => {

    event.waitUntil(

        (async () => {

            const cache =
                await caches.open(CACHE_NAME);

            await cache.addAll(CORE_FILES);

            // Cache laptop illustration if available

            try {

                await cache.add(
                    "./assets/laptop.webp"
                );

            } catch (error) {

                console.warn(
                    "Laptop image not found.",
                    error
                );

            }

        })()

    );

});

// Activate service worker

self.addEventListener("activate", event => {

    event.waitUntil(

        (async () => {

            const keys = await caches.keys();

            for (const key of keys) {

                if (
                    key.startsWith("smart-vision-pwa-") &&
                    key !== CACHE_NAME
                ) {

                    await caches.delete(key);

                }

            }

            await self.clients.claim();

        })()

    );

});

// Handle frontend requests

self.addEventListener("fetch", event => {

    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin ||
        !url.href.startsWith(self.registration.scope)
    ) {
        return;
    }

    const relativePath = url.href
        .slice(self.registration.scope.length)
        .split("?")[0];

    if (
        relativePath &&
        !CORE_FILES.includes("./" + relativePath) &&
        relativePath !== "assets/laptop.webp"
    ) {
        return;
    }

    event.respondWith(

        (async () => {

            const cache =
                await caches.open(CACHE_NAME);

            try {

                const response =
                    await fetch(request);

                if (response.ok) {

                    await cache.put(
                        request,
                        response.clone()
                    );

                }

                return response;

            } catch (error) {

                const cachedResponse =
                    await cache.match(request);

                if (cachedResponse) {
                    return cachedResponse;
                }

                if (request.mode === "navigate") {

                    return (
                        await cache.match("./index.html")
                    ) || Response.error();

                }

                return Response.error();

            }

        })()

    );

});
