/* ============================================================
   EGYPTia Tourism Website – Image Detail Scripts
   ============================================================ */

(function () {
    function pickT(key, fallback) {
        if (window.EGYPTIA_T) return window.EGYPTIA_T(key, fallback);
        return fallback;
    }

    var urlParams;
    var imgSrc;
    var titleParam;
    var descParam;
    var matchKey = "default";

    var imageKnowledgeBase = {
        cairo: {
            lead: "A vibrant snapshot of Egypt's bustling capital, where ancient minarets pierce the night sky alongside modern city lights. This image captures the relentless energy of a city that never sleeps.",
            historical:
                "Cairo holds the legacy of Islamic architecture and centuries of diverse dynasties. The structures seen here reflect intricate Mamluk and Ottoman designs, serving as profound historical anchors in a rapidly evolving metropolis. From ancient bazaars like Khan El Khalili to grand mosques, the layers of history are immense.",
            visual: "In this visual frame, we clearly see the illuminated features of the urban landscape. Notice the towering minarets standing proudly against the backdrop, and the golden lights emphasizing the dense, historical layering of the city's architecture.",
            region: "Cairo Governorate, Egypt",
            type: "Urban / Historical",
        },
        luxor: {
            lead: "A commanding view of Luxor's ancient glories. Often called the world's greatest open-air museum, this area is defined by monumental temples and statues that honor the gods and pharaohs.",
            historical:
                "Built over hundreds of years by Amenhotep III, Ramses II, and Tutankhamun, sites in Luxor (ancient Thebes) were the epicenter of the New Kingdom's power. The colossal statues and obelisks immortalized the reign of the pharaohs and their connections to the divine.",
            visual: "Visually striking in this image are the massive papyrus-shaped columns adorned with sharply excised hieroglyphics. The towering pharaonic statues and enormous stone blocks command attention, showcasing the extraordinary scale of ancient stone masonry and detailed reliefs.",
            region: "Upper Egypt, Nile Valley",
            type: "Archaeological / Cultural",
        },
        aswan: {
            lead: "The tranquil beauty of the Nile River as it flows gracefully through Aswan. This peaceful scene highlights the timeless harmony between the eternal river and the harsh, golden desert landscape.",
            historical:
                "Aswan was the ancient frontier of Pharaonic Egypt and the gateway to Nubia. For millennia, the Nile has been the absolute lifeblood of the civilization, providing fertile soil, crucial transportation, and a deep spiritual focal point for the region.",
            visual: "The image focuses squarely on traditional wooden feluccas with their elegant, lateen sails catching the gentle river breeze. The contrast between the sparkling blue waters of the Nile and the arid, sun-baked hills creates a mesmerizing visual dichotomy that represents Egypt's natural essence.",
            region: "Aswan Governorate, Egypt",
            type: "Nature / Cultural",
        },
        sharm: {
            lead: "A breathtaking glimpse of Egypt's Red Sea Riviera, where the rugged desert meets vividly colored coral reefs and crystal-clear turquoise waters.",
            historical:
                "While deeply rooted in bedouin terrestrial history, the Sinai Peninsula and Red Sea coast have successfully transformed into an internationally renowned haven for divers, marine biologists, and vacationers, celebrated for their unique and fragile aquatic biodiversity.",
            visual: "Clearly visible in the image are the pristine sandy shores merging directly into the vibrant blue and green hues of the Red Sea. In the background, the silhouette of the jagged, arid mountains adds a stark, dramatic backdrop to the relaxing coastal atmosphere.",
            region: "Red Sea Riviera / Sinai",
            type: "Coastal / Leisure",
        },
        museum: {
            lead: "The architectural marvel that is the new guardian of Egypt's treasures. A modern masterpiece designed to house humanity's most prized ancient artifacts.",
            historical:
                "Representing one of the largest museum projects in human history, the Grand Egyptian Museum is designed to hold over 100,000 artifacts, offering a permanent, state-of-the-art home for the complete Tutankhamun collection, securing his legacy for future millennia.",
            visual: "The frame captures the sleek, geometric lines and a monumental facade that purposefully contrasts yet profoundly complements the nearby Giza Pyramids. The modern use of expansive glass and monumental stone reflects a forward-looking Egypt firmly embracing its prolific past.",
            region: "Giza, Egypt",
            type: "Museum / Educational",
        },
        default: {
            lead: "A majestic view highlighting the incredible depth of history, culture, and geographic beauty found across Egypt's diverse terrains.",
            historical:
                "Egypt's timeline spans thousands of years, influencing art, architecture, and civilization itself. The artifacts and locations captured here are direct links to an era when pharaohs ruled and monumental feats of engineering were an everyday reality.",
            visual: "Looking closely at this image, the intricate details, grand scale, and unique textures transport the viewer to the ancient world. Structural integrity and harmonious integration with the surrounding natural elements make it visually spectacular.",
            region: "Egypt",
            type: "Tourism / Heritage",
        },
    };

    function resolveMatchKey() {
        var raw = (imgSrc || "") + " " + (titleParam || "") + " " + (descParam || "");
        var searchString = raw.toLowerCase();

        // English keywords
        if (searchString.includes("luxor") || searchString.includes("temple") || searchString.includes("karnak")) return "luxor";
        if (searchString.includes("aswan") || searchString.includes("nile") || searchString.includes("felucca")) return "aswan";
        if (
            searchString.includes("sharm") ||
            searchString.includes("hurghada") ||
            searchString.includes("red sea") ||
            searchString.includes("beach") ||
            searchString.includes("sinai") ||
            searchString.includes("reef") ||
            searchString.includes("coral")
        )
            return "sharm";
        if (searchString.includes("museum") || searchString.includes("giza") || searchString.includes("tutankhamun")) return "museum";
        if (searchString.includes("cairo") || searchString.includes("khan el khalili")) return "cairo";

        // Arabic keywords (keep as simple substring checks)
        if (raw.includes("الأقصر") || raw.includes("الاقصر") || raw.includes("معبد") || raw.includes("الكرنك")) return "luxor";
        if (raw.includes("أسوان") || raw.includes("اسوان") || raw.includes("النيل") || raw.includes("فلوكة") || raw.includes("فلوكه")) return "aswan";
        if (
            raw.includes("شرم") ||
            raw.includes("الغردقة") ||
            raw.includes("الغردقه") ||
            raw.includes("البحر الأحمر") ||
            raw.includes("البحر الاحمر") ||
            raw.includes("سيناء") ||
            raw.includes("شعاب") ||
            raw.includes("مرجان") ||
            raw.includes("شاطئ") ||
            raw.includes("شاطي")
        )
            return "sharm";
        if (raw.includes("المتحف") || raw.includes("الجيزة") || raw.includes("الجيزه") || raw.includes("توت")) return "museum";
        if (raw.includes("القاهرة") || raw.includes("القاهره") || raw.includes("خان الخليلي")) return "cairo";
        return "default";
    }

    function kbPre() {
        return "img.kb_" + matchKey + "_";
    }

  function applyContent() {
    var data = imageKnowledgeBase[matchKey] || imageKnowledgeBase.default;
    var descEl = document.getElementById("detail-description");
    
    if (descEl) {
        if (descParam && descParam !== "null" && descParam !== "") {
            descEl.textContent = descParam; 
        } else {
            descEl.textContent = data.lead;
        }
    }

    var hist = document.getElementById("historical-info");
    if (hist) hist.textContent = data.historical;
    
    var vis = document.getElementById("visual-info");
    if (vis) vis.textContent = data.visual;
    
    var reg = document.getElementById("insight-region");
    if (reg) reg.textContent = data.region;
    
    var typ = document.getElementById("insight-type");
    if (typ) typ.textContent = data.type;
}

    function applyHero() {
        var titleEl = document.getElementById("detail-title");
        var ar = document.documentElement.lang === "ar";
        var finalTitle = titleParam;
        if (finalTitle) {
            var arChars = /[\u0600-\u06FF]/;
            var looksArabic = arChars.test(finalTitle);
            // If the URL title is in the other language, use our translation key.
            if ((ar && !looksArabic) || (!ar && looksArabic)) {
                finalTitle = pickT(kbPre() + "title", finalTitle);
            }
        } else {
            finalTitle = pickT("img.hero_title", "Egyptian Wonder");
        }
        if (titleEl) titleEl.textContent = finalTitle;
        document.title = finalTitle + (ar ? " – إيجيبتيا" : " – EGYPTia Detail Insight");
    }

    function runAnimations() {
        setTimeout(function () {
            var animEls = document.querySelectorAll(".animate-in");
            animEls.forEach(function (el, index) {
                setTimeout(function () {
                    el.classList.add("visible");
                }, index * 100);
            });
        }, 150);
    }

    function initFromUrl() {
        urlParams = new URLSearchParams(window.location.search);
        imgSrc = urlParams.get("img");
        titleParam = urlParams.get("title");
        descParam = urlParams.get("desc");
        matchKey = resolveMatchKey();
        if (imgSrc) {
            var main = document.getElementById("detail-main-img");
            if (main) main.src = imgSrc;
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        initFromUrl();
        applyContent();
        applyHero();
        runAnimations();
    });

    document.addEventListener("egyptia-lang-applied", function () {
        if (!urlParams) return;
        applyContent();
        applyHero();
    });
function setupBookingButton() {
    const urlParams = new URLSearchParams(window.location.search);
    const placeTitle = urlParams.get('title'); 

    const bookBtn = document.getElementById('directBookBtn');
    
    if (bookBtn && placeTitle) {
        bookBtn.href = `payment.html?place=${encodeURIComponent(placeTitle.trim())}`;
        
        const isAr = document.documentElement.lang === "ar";
        bookBtn.innerHTML = isAr 
            ? '<i class="fa-solid fa-ticket"></i> احجز هذه الرحلة الآن' 
            : '<i class="fa-solid fa-ticket"></i> Book now';
    }
}

document.addEventListener("DOMContentLoaded", setupBookingButton);
document.addEventListener("egyptia-lang-applied", setupBookingButton);
})();
