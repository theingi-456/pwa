
"use strict";

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registration =
                await navigator.serviceWorker.register(
                    "./service-worker.js"
                );

            console.log(
                "Smart Vision PWA registered successfully."
            );

            console.log(
                "Service worker scope:",
                registration.scope
            );

        } catch (error) {

            console.error(
                "PWA registration failed:",
                error
            );

        }

    });

} else {

    console.warn(
        "Service workers are not supported."
    );

}
