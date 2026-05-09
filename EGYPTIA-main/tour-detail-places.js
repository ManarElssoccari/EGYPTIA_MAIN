/* Applies ?place=slug from places-catalog.js to tour-detail.html */
(function () {
    function resolvePlaceKey(raw, catalog) {
        if (!raw) return "grand-egyptian-museum";
        var q = String(raw).trim().toLowerCase().replace(/\+/g, " ");
        if (catalog[q]) return q;
        var norm = q.replace(/-/g, " ");
        var hit = Object.keys(catalog).find(function (k) {
            var c = catalog[k];
            return (
                k === q ||
                (c.bookName && c.bookName.toLowerCase() === norm) ||
                (c.slug && c.slug.toLowerCase() === q)
            );
        });
        return hit || "grand-egyptian-museum";
    }

    function pick(ar, en, arAlt) {
        if (ar && arAlt != null && arAlt !== "") return arAlt;
        return en;
    }

    function applyPlace() {
        var catalog = window.EGYPTIA_PLACES || {};
        var params = new URLSearchParams(window.location.search);
        var key = resolvePlaceKey(params.get("place"), catalog);
        var cfg = catalog[key];
        if (!cfg) return;

        var ar = document.documentElement.lang === "ar";

        var tag = document.querySelector(".detail-hero-tag");
        if (tag) tag.textContent = pick(ar, cfg.tag, cfg.tagAr);

        var title = document.querySelector(".detail-hero-title");
        if (title) title.textContent = pick(ar, cfg.pageTitle, cfg.pageTitleAr);

        var hero = document.querySelector(".detail-hero .hero-bg");
        if (hero && cfg.heroImage) hero.style.backgroundImage = "url('" + cfg.heroImage + "')";

        var bookBtn = document.getElementById("bookNowBtn");
        if (bookBtn) {
            bookBtn.setAttribute("href", "payment.html?place=" + encodeURIComponent(cfg.bookName));
        }

        var locSection = document.querySelector("#location p");
        if (locSection && cfg.locationLine) {
            locSection.textContent = pick(ar, cfg.locationLine, cfg.locationLineAr);
        }

        var mapFrame = document.querySelector("#location iframe.detail-map");
        if (mapFrame && cfg.mapEmbed) {
            mapFrame.setAttribute("src", cfg.mapEmbed);
            var mapTitle =
                pick(ar, cfg.pageTitle, cfg.pageTitleAr) + (ar ? " — خريطة" : " — map");
            mapFrame.setAttribute("title", mapTitle);
        }

        var displayTitle = pick(ar, cfg.pageTitle, cfg.pageTitleAr);
        document.title =
            displayTitle + (ar ? " – إيجيبتيا | احجز زيارتك" : " – EGYPTia | Book Your Visit");
    }

    document.addEventListener("DOMContentLoaded", applyPlace);
    document.addEventListener("egyptia-lang-applied", applyPlace);
})();
