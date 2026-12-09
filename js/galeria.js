// =====================================================
// GALICIA WHOOP LEAGUE
// GALERÍA
// =====================================================


// -----------------------------------------------------
// FILTROS
// -----------------------------------------------------

const galleryFilters =
    document.querySelectorAll(".gallery-filter");

const galleryItems =
    document.querySelectorAll(".gallery-item");


galleryFilters.forEach((button) => {

    button.addEventListener("click", () => {

        galleryFilters.forEach((filter) => {
            filter.classList.remove("active");
        });

        button.classList.add("active");


        const filter =
            button.dataset.filter;


        galleryItems.forEach((item) => {

            const category =
                item.dataset.category;


            if (
                filter === "all" ||
                category === filter
            ) {

                item.classList.remove(
                    "gallery-hidden"
                );

            } else {

                item.classList.add(
                    "gallery-hidden"
                );

            }

        });

    });

});



// -----------------------------------------------------
// LIGHTBOX
// -----------------------------------------------------

const lightbox =
    document.getElementById("galleryLightbox");

const lightboxImage =
    document.getElementById("lightboxImage");

const lightboxClose =
    document.getElementById("lightboxClose");

const lightboxPrev =
    document.getElementById("lightboxPrev");

const lightboxNext =
    document.getElementById("lightboxNext");

const lightboxCounter =
    document.getElementById("lightboxCounter");


let currentGalleryIndex = 0;


const galleryImages =
    Array.from(
        document.querySelectorAll(
            ".gallery-item img"
        )
    );


function openLightbox(index) {

    currentGalleryIndex = index;

    updateLightbox();

    lightbox.classList.add("open");

    document.body.style.overflow =
        "hidden";

}


function closeLightbox() {

    lightbox.classList.remove("open");

    document.body.style.overflow =
        "";

}


function updateLightbox() {

    const image =
        galleryImages[currentGalleryIndex];

    lightboxImage.src =
        image.src;

    lightboxImage.alt =
        image.alt;

    lightboxCounter.textContent =
        `${currentGalleryIndex + 1} / ${galleryImages.length}`;

}


galleryImages.forEach(
    (image, index) => {

        image.closest(".gallery-item")
            .addEventListener(
                "click",
                () => {

                    openLightbox(index);

                }
            );

    }
);


lightboxNext.addEventListener(
    "click",
    () => {

        currentGalleryIndex++;

        if (
            currentGalleryIndex >=
            galleryImages.length
        ) {

            currentGalleryIndex = 0;

        }

        updateLightbox();

    }
);


lightboxPrev.addEventListener(
    "click",
    () => {

        currentGalleryIndex--;

        if (
            currentGalleryIndex < 0
        ) {

            currentGalleryIndex =
                galleryImages.length - 1;

        }

        updateLightbox();

    }
);


lightboxClose.addEventListener(
    "click",
    closeLightbox
);


lightbox.addEventListener(
    "click",
    (event) => {

        if (
            event.target === lightbox
        ) {

            closeLightbox();

        }

    }
);


// TECLADO

document.addEventListener(
    "keydown",
    (event) => {

        if (
            !lightbox.classList.contains(
                "open"
            )
        ) {
            return;
        }


        if (event.key === "Escape") {

            closeLightbox();

        }


        if (event.key === "ArrowRight") {

            lightboxNext.click();

        }


        if (event.key === "ArrowLeft") {

            lightboxPrev.click();

        }

    }
);



function startGalleryReels() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const players = new Map();

    function playClip(video) {
        video.play().catch(() => {});
    }

    const observer = "IntersectionObserver" in window
        ? new IntersectionObserver(entries => {
            for (const entry of entries) {
                const state = players.get(entry.target);
                if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
                    if (!reducedMotion.matches && !state.userPaused) playClip(state.video);
                } else {
                    state.video.pause();
                }
            }
        }, { threshold: 0.25 })
        : null;

    for (const reel of document.querySelectorAll(".gallery-reel")) {
        const video = reel.querySelector("video");
        const screen = reel.querySelector(".gallery-reel-screen");
        const playButton = reel.querySelector(".gallery-reel-play");
        const soundButton = reel.querySelector(".gallery-reel-sound");
        const state = { video, userPaused: false };
        players.set(screen, state);

        function syncPlayButton() {
            playButton.textContent = video.paused ? "Reproducir" : "Pausar";
            playButton.setAttribute("aria-label", playButton.textContent + " " + reel.querySelector("h2").textContent);
        }

        playButton.addEventListener("click", () => {
            state.userPaused = !video.paused;
            if (state.userPaused) {
                video.pause();
            } else {
                playClip(video);
            }
        });

        video.addEventListener("play", syncPlayButton);
        video.addEventListener("pause", syncPlayButton);
        syncPlayButton();
        playButton.hidden = false;

        if (soundButton) {
            soundButton.addEventListener("click", () => {
                video.muted = !video.muted;
                soundButton.textContent = video.muted ? "Activar sonido" : "Silenciar";
            });
            soundButton.hidden = false;
        }

        if (observer) {
            observer.observe(screen);
        } else if (!reducedMotion.matches) {
            playClip(video);
        }
    }
}

startGalleryReels();
