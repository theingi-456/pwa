
"use strict";

// Function selection

const functionButtons =
    document.querySelectorAll(".choices button");

const selectionMessage =
    document.querySelector("#selection");

function selectFunction(selectedButton) {

    functionButtons.forEach(button => {

        button.setAttribute(
            "aria-pressed",
            String(button === selectedButton)
        );

    });

    selectionMessage.textContent =
        `${selectedButton.textContent.trim()} selected. AI model not connected.`;
}

functionButtons.forEach(button => {

    button.addEventListener("click", () => {
        selectFunction(button);
    });

});

// Microphone recording

const recordButton =
    document.querySelector("#record");

const stopButton =
    document.querySelector("#stop");

const statusMessage =
    document.querySelector("#status");

const audioPlayer =
    document.querySelector("#audio");

let mediaRecorder = null;
let microphoneStream = null;
let playbackUrl = null;

function releaseMicrophone() {

    microphoneStream?.getTracks().forEach(track => {
        track.stop();
    });

    microphoneStream = null;
}

function resetControls() {

    recordButton.disabled = false;
    stopButton.disabled = true;

}

async function startRecording() {

    recordButton.disabled = true;

    try {

        if (
            !navigator.mediaDevices?.getUserMedia ||
            !window.MediaRecorder
        ) {
            throw new Error(
                "Use a supported browser on localhost or HTTPS."
            );
        }

        microphoneStream =
            await navigator.mediaDevices.getUserMedia({
                audio: true
            });

        mediaRecorder =
            new MediaRecorder(microphoneStream);

        const audioChunks = [];

        mediaRecorder.addEventListener(
            "dataavailable",
            event => {

                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }

            }
        );

        mediaRecorder.addEventListener("stop", () => {

            if (playbackUrl) {
                URL.revokeObjectURL(playbackUrl);
            }

            const recording = new Blob(audioChunks, {
                type: mediaRecorder.mimeType
            });

            playbackUrl =
                URL.createObjectURL(recording);

            audioPlayer.src = playbackUrl;
            audioPlayer.hidden = false;

            releaseMicrophone();
            resetControls();

            statusMessage.textContent =
                "Recording complete. Play your audio below.";

        });

        mediaRecorder.start();

        stopButton.disabled = false;

        statusMessage.textContent = "Recording…";

    } catch (error) {

        releaseMicrophone();
        resetControls();

        statusMessage.textContent =
            `Microphone unavailable: ${error.message}`;

    }
}

function stopRecording() {

    if (mediaRecorder?.state === "recording") {
        mediaRecorder.stop();
    }

    stopButton.disabled = true;
}

recordButton?.addEventListener(
    "click",
    startRecording
);

stopButton?.addEventListener(
    "click",
    stopRecording
);

window.addEventListener("pagehide", () => {

    releaseMicrophone();

    if (playbackUrl) {
        URL.revokeObjectURL(playbackUrl);
    }

});
