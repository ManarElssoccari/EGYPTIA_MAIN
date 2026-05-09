/**
 * Canonical booking "place" strings sent to the API and shown on tickets.
 * Keys are URL slugs (?place=luxor).
 * pageTitleAr / tagAr / locationLineAr are used when document.documentElement.lang === "ar".
 */
window.EGYPTIA_PLACES = {
    "grand-egyptian-museum": {
        slug: "grand-egyptian-museum",
        bookName: "Grand Egyptian Museum",
        pageTitle: "Grand Egyptian Museum",
        pageTitleAr: "المتحف المصري الكبير",
        tag: "Cairo, Egypt",
        tagAr: "القاهرة، مصر",
        heroImage: "images/grand_museum.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3454.6673870893424!2d31.1120!3d30.0127!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14585a2e48e45059%3A0x30e741cb1e63abeb!2sGrand%20Egyptian%20Museum!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "King Mohamed Bin Salman Road, El Remaya Square, Giza, Egypt",
        locationLineAr: "طريق الملك محمد بن سلمان، ميدان الريماية، الجيزة، مصر",
    },
    cairo: {
        slug: "cairo",
        bookName: "Cairo",
        pageTitle: "Cairo — Pyramids & city highlights",
        pageTitleAr: "القاهرة — الأهرام وأبرز المدينة",
        tag: "Cairo, Egypt",
        tagAr: "القاهرة، مصر",
        heroImage: "images/cairo_city.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d110500.71703507695!2d31.0589!3d30.0444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583e1380cba895%3A0x944bcf555f877cfd!2sGiza%20Pyramids!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Giza & Greater Cairo, Egypt",
        locationLineAr: "الجيزة والقاهرة الكبرى، مصر",
    },
    luxor: {
        slug: "luxor",
        bookName: "Luxor",
        pageTitle: "Luxor — temples & Valley of the Kings",
        pageTitleAr: "الأقصر — المعابد ووادي الملوك",
        tag: "Luxor, Egypt",
        tagAr: "الأقصر، مصر",
        heroImage: "images/luxor_temple.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63888.123!2d32.6396!3d25.6995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1449158966e43fd7%3A0x7d8b4c4b4b4b4b4b!2sLuxor!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "East Bank, Luxor, Egypt",
        locationLineAr: "الضفة الشرقية، الأقصر، مصر",
    },
    aswan: {
        slug: "aswan",
        bookName: "Aswan",
        pageTitle: "Aswan — Nile, Philae & Nubian culture",
        pageTitleAr: "أسوان — النيل، فيلة والثقافة النوبية",
        tag: "Aswan, Egypt",
        tagAr: "أسوان، مصر",
        heroImage: "images/aswan_nile.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63888.123!2d32.8897!3d24.0889!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14367b7b7b7b7b7b%3A0x7d8b4c4b4b4b4b4b!2sAswan!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Aswan Governorate, Egypt",
        locationLineAr: "محافظة أسوان، مصر",
    },
    hurghada: {
        slug: "hurghada",
        bookName: "Hurghada",
        pageTitle: "Hurghada — Red Sea diving & beaches",
        pageTitleAr: "الغردقة — غوص البحر الأحمر والشواطئ",
        tag: "Red Sea, Egypt",
        tagAr: "البحر الأحمر، مصر",
        heroImage: "images/sharm_beach.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d56915.123!2d33.7983!3d27.2579!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x145287f7f7f7f7f7%3A0x7d8b4c4b4b4b4b4b!2sHurghada!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Hurghada, Red Sea Governorate, Egypt",
        locationLineAr: "الغردقة، محافظة البحر الأحمر، مصر",
    },
    "sharm-el-sheikh": {
        slug: "sharm-el-sheikh",
        bookName: "Sharm El Sheikh",
        pageTitle: "Sharm El Sheikh — Sinai reefs & resorts",
        pageTitleAr: "شرم الشيخ — شعاب سيناء والمنتجعات",
        tag: "South Sinai, Egypt",
        tagAr: "جنوب سيناء، مصر",
        heroImage: "images/sharm_beach.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d55512.123!2d34.3299!3d27.9158!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x145401a7a7a7a7a7%3A0x7d8b4c4b4b4b4b4b!2sSharm%20El%20Sheikh!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Sharm El Sheikh, South Sinai, Egypt",
        locationLineAr: "شرم الشيخ، جنوب سيناء، مصر",
    },
    alexandria: {
        slug: "alexandria",
        bookName: "Alexandria",
        pageTitle: "Alexandria — Mediterranean heritage",
        pageTitleAr: "الإسكندرية — إرث المتوسط",
        tag: "Alexandria, Egypt",
        tagAr: "الإسكندرية، مصر",
        heroImage: "images/cairo_city.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d85210.123!2d29.9187!3d31.2001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14f5c49128201e97%3A0x7d8b4c4b4b4b4b4b!2sAlexandria!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Alexandria, Egypt",
        locationLineAr: "الإسكندرية، مصر",
    },
    dahab: {
        slug: "dahab",
        bookName: "Dahab",
        pageTitle: "Dahab — laid-back diving & desert",
        pageTitleAr: "دهب — غوص هادئ وصحراء",
        tag: "South Sinai, Egypt",
        tagAr: "جنوب سيناء، مصر",
        heroImage: "images/sharm_beach.png",
        mapEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d55512.123!2d34.5136!3d28.4929!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1452e2e2e2e2e2e2%3A0x7d8b4c4b4b4b4b4b!2sDahab!5e0!3m2!1sen!2seg!4v1709000000000",
        locationLine: "Dahab, South Sinai, Egypt",
        locationLineAr: "دهب، جنوب سيناء، مصر",
    },
};
