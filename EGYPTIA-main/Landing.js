/* ============================================================
   EGYPTia Tourism Website – Shared JS
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  /* ── Auth icon visibility ─────────────────────────── */
  const token = localStorage.getItem("accessToken");
  if (!token) {
    const profileLinks = document.querySelectorAll(
      '.nav-profile-link, .mobile-menu a[href="profile.html"]',
    );
    profileLinks.forEach((link) => {
      link.style.display = "none";
    });
  }

  /* ── Navbar scroll effect ─────────────────────────── */
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      navbar.classList.toggle("scrolled", window.scrollY > 50);
    });
  }

  /* ── Mobile hamburger ─────────────────────────────── */
  const hamburger = document.querySelector(".nav-hamburger");
  const mobileMenu = document.querySelector("#mobileMenu");
  function setMenuOpen(open) {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    const bars = hamburger.querySelectorAll("span");
    if (open) {
      bars[0].style.transform = "rotate(45deg) translate(5px, 5px)";
      bars[1].style.opacity = "0";
      bars[2].style.transform = "rotate(-45deg) translate(5px, -5px)";
    } else {
      bars[0].style.transform = "";
      bars[1].style.opacity = "";
      bars[2].style.transform = "";
    }
  }
  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", () => {
      setMenuOpen(!mobileMenu.classList.contains("open"));
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
  }

  /* ── Active nav link ──────────────────────────────── */
  const navLinks = document.querySelectorAll(".nav-links a, .mobile-menu a");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (
      href === currentPage ||
      (currentPage === "index.html" && href === "index.html")
    ) {
      link.classList.add("active");
    }
  });

  /* ── Scroll animations ────────────────────────────── */
  const animEls = document.querySelectorAll(".animate-in");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("visible"), i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  animEls.forEach((el) => observer.observe(el));

  /* ── Top Destinations Slider ──────────────────────── */
  const track = document.querySelector(".top-dest-track");
  const prevBtn = document.querySelector(".slider-btn.prev");
  const nextBtn = document.querySelector(".slider-btn.next");
  if (track && prevBtn && nextBtn) {
    let current = 0;
    const cards = track.querySelectorAll(".top-dest-card");
    const total = cards.length;
    const visibleCount = () =>
      window.innerWidth < 768 ? 1 : window.innerWidth < 992 ? 2 : 3;

    function updateSlider() {
      const visible = visibleCount();
      const maxIdx = Math.max(0, total - visible);
      current = Math.min(current, maxIdx);
      const cardWidth = track.parentElement.offsetWidth / visible;
      track.style.transform = `translateX(${-current * (cardWidth + 24)}px)`;
    }

    nextBtn.addEventListener("click", () => {
      const visible = visibleCount();
      const maxIdx = Math.max(0, total - visible);
      if (current < maxIdx) {
        current++;
        updateSlider();
      }
    });

    prevBtn.addEventListener("click", () => {
      if (current > 0) {
        current--;
        updateSlider();
      }
    });

    window.addEventListener("resize", updateSlider);
    updateSlider();
  }

  /* ── City Tabs ────────────────────────────────────── */
  const cityTabs = document.querySelectorAll(".city-tab");
  const cityImg = document.querySelector(".city-featured img");
  const cityName = document.querySelector(".city-featured-name");
  const cityDesc = document.querySelector(".city-featured-desc");

  function T(key, fallback) {
    if (window.EGYPTIA_T) return window.EGYPTIA_T(key, fallback);
    try {
      const d = window.__EGYPTIA_I18N__ && window.__EGYPTIA_I18N__.dict;
      if (d && d[key] != null) return d[key];
    } catch (_) {}
    return fallback;
  }

  function cityDescFor(key, fallback) {
    try {
      const d = window.__EGYPTIA_I18N__ && window.__EGYPTIA_I18N__.dict;
      const k = "city." + key + ".desc";
      if (d && d[k]) return d[k];
    } catch (_) {}
    return fallback;
  }

  function cityNameFor(key, fallback) {
    // Reuse the already-existing tab translation keys
    const map = {
      Cairo: "dest.tab_Cairo",
      Giza: "dest.tab_Giza",
      Luxor: "dest.tab_Luxor",
      Aswan: "dest.tab_Aswan",
      Alexandria: "dest.tab_Alexandria",
      SharmElSheikh: "dest.tab_SharmElSheikh",
      Dahab: "dest.tab_Dahab",
      Nuweiba: "dest.tab_Nuweiba",
      Taba: "dest.tab_Taba",
      SaintCatherine: "dest.tab_SaintCatherine",
      Hurghada: "dest.tab_Hurghada",
      ElGouna: "dest.tab_ElGouna",
      MarsaAlam: "dest.tab_MarsaAlam",
      SahlHasheesh: "dest.tab_SahlHasheesh",
      Safaga: "dest.tab_Safaga",
      Quseir: "dest.tab_Quseir",
      Fayoum: "dest.tab_Fayoum",
      MarsaMatrouh: "dest.tab_MarsaMatrouh",
      SiwaOasis: "dest.tab_SiwaOasis",
      PortSaid: "dest.tab_PortSaid",
      Minya: "dest.tab_Minya",
      BeniSuef: "dest.tab_BeniSuef",
      Sohag: "dest.tab_Sohag",
      Qena: "dest.tab_Qena",
      NewVelley: "dest.tab_NewVelley",
      Ismailia: "dest.tab_Ismailia",
      RasElBar: "dest.tab_RasElBar",
      Damietta: "dest.tab_Damietta",
      Mansoura: "dest.tab_Mansoura",
      KafrElSheikh: "dest.tab_KafrElSheikh",
      Sharkia: "dest.tab_Sharkia",
      Suez: "dest.tab_Suez",
      NorthSinai: "dest.tab_NorthSinai",
      Beheira: "dest.tab_Beheira",
      Tanta: "dest.tab_Tanta",
      Monufia: "dest.tab_Monufia",
      Qalyubia: "dest.tab_Qalyubia",
      Asyut: "dest.tab_Asyut",
    };
    return T(map[key] || "", fallback);
  }

  const cityData = {
    cairo: {
      img: "images/cairo_city.png",
      name: "Cairo",
      exploreSlug: "cairo",
      desc: "The City of a Thousand Minarets — Cairo blends ancient grandeur with modern vitality.",
      thumbs: [
        { img: "images/grand_museum.png", label: "Grand Museum" },
        { img: "images/cairo_city.png", label: "Cairo Night" },
        { img: "images/luxor_temple.png", label: "Karnak" },
        { img: "images/aswan_nile.png", label: "Nile" },
      ],
    },
    Giza: {
      img: "images/GizaR.jpg",
      name: "Giza",
      exploreSlug: "Giza",
      desc: "Giza is one of the most famous cities in the world, located on the west bank of the Nile. It is the third-largest city in Egypt and serves as a major cultural and historical hub. Giza is globally recognized for housing some of the most iconic ancient monuments, blending deep history with modern urban life.",
      thumbs: [
        {
          img: "images/The Great Pyramids of Giza & The Sphinx.webp",
          label: "The Great Pyramids of Giza & The Sphinx",
          info: "The last remaining wonder of the ancient world. This site includes the three famous pyramids of Khufu, Khafre, and Menkaure, guarded by the legendary greatest by the legendary Great Sphinx",
        },
        {
          img: "images/​The Grand Egyptian Museum (GEM).jpg",
          label: "​The Grand Egyptian Museum (GEM)",
          info: "One of the largest archaeological museums in the world, dedicated to ancient Egyptian civilization and featuring the full collection of King Tutankhamun",
        },
        {
          img: "images/Saqqara Necropolis.jpg",
          label: "Saqqara Necropolis",
          info: "Home to the Step Pyramid of Djoser, the oldest stone pyramid complex in history, and numerous ancient tombs",
        },
        {
          img: "images/​The Pharaonic Village.jpg",
          label: "​The Pharaonic Village",
          info: "A living museum that takes you back in time to see how ancient Egyptians lived, worked, and dressed",
        },
        {
          img: "images/​Giza Zoo.png",
          label: "​Giza Zoo",
          info: "One of the oldest and largest zoological gardens in Africa and the Middle East, offering a great green space for families",
        },
      ],
    },
    Luxor: {
      img: "images/luxor_temple.png",
      name: "Luxor",
      exploreSlug: "Luxor",
      desc: "Known as the world's greatest open-air museum, Luxor contains some of Egypt's most magnificent temples and ancient royal tombs. It was once the ancient city of Thebes, the glorious capital of Egypt during the New Kingdom,​Top Places to Visit.",
      thumbs: [
        {
          img: "images/​Karnak Temple.webp",
          label: "Karnak Temple",
          info: "The largest religious complex ever built, featuring the breathtaking Great Hypostyle Hall with its massive columns.",
        },
        {
          img: "images/​Luxor Temple.webp",
          label: "​Luxor Temple",
          info: "A stunning ancient temple located in the heart of the city; it looks especially magical when illuminated at night.",
        },
        {
          img: "images/​Valley of the Kings.jpg",
          label: "​Valley of the Kings",
          info: "The final resting place of Egypt’s most powerful pharaohs, including the famous boy-king Tutankhamun.",
        },
        {
          img: "images/​Hatshepsut Temple.webp",
          label: "​Hatshepsut Temple",
          info: "A unique and grand mortuary temple carved directly into the limestone cliffs of Deir el-Bahari.",
        },
        {
          img: "images/Colossi of Memnon.webp",
          label: "Colossi of Memnon",
          info: "Two massive stone statues of Pharaoh Amenhotep III, standing tall for 3,400 years as the entrance to a long-lost mortuary temple.",
        },
      ],
    },
    Aswan: {
      img: "images/Aswan.jpg",
      name: "Aswan",
      exploreSlug: "Aswan",
      desc: "​Aswan is a serene city located in Upper Egypt, famous for its breathtaking views of the Nile, its rich Nubian culture, and its calm, relaxing atmosphere. It has been a gateway to Africa for centuries and is home to some of Egypt's most unique archaeological site​Top Places to Visit",
      thumbs: [
        {
          img: "images/​Abu Simbel Temples.webp",
          label: "​Abu Simbel Temples",
          info: "Two massive rock-cut temples built by Ramses II, famous for their incredible architecture and the amazing solar alignment phenomenon.",
        },
        {
          img: "images/​Philae Temple.webp",
          label: "​Philae Temple",
          info: "A beautiful temple dedicated to the goddess Isis, situated on an island and accessible only by a scenic boat ride",
        },
        {
          img: "images/The High Dam.jpg",
          label: "The High Dam",
          info: "A modern engineering marvel that tamed the Nile's floods and provides a panoramic view of Lake Nasser.",
        },
        {
          img: "images/​Elephantine Island.jpg",
          label: "​​Elephantine Island",
          info: "A peaceful island that blends history with traditional Nubian life, featuring colorful houses and ancient ruins.",
        },
        {
          img: "images/The Unfinished Obelisk.jpg",
          label: "The Unfinished Obelisk",
          info: "The largest known ancient obelisk, which provides a fascinating look into the stone-carving techniques of ancient Egyptians.",
        },
      ],
    },
    Alexandria: {
      img: "images/Alex.jpg",
      name: "Alexandria",
      exploreSlug: "Alexandria",
      desc: "​Founded by Alexander the Great, Alexandria is Egypt's second-largest city and its main port on the Mediterranean. It is a city where history meets the sea, blending ancient Greco-Roman heritage with a vibrant, modern coastal atmosphere.",
      thumbs: [
        {
          img: "images/​Bibliotheca Alexandrina.jpg",
          label: "​Bibliotheca Alexandrina",
          info: "A massive, modern cultural center and library inspired by the ancient Library of Alexandria, housing millions of books and several museums.",
        },
        {
          img: "images/​Citadel of Qaitbay.webp",
          label: "​Citadel of Qaitbay",
          info: "A 15th-century defensive fortress built on the exact site of the ancient Lighthouse of Alexandria, offering stunning views of the sea.",
        },
        {
          img: "images/​Montaza Palace Gardens.jpg",
          label: "​Montaza Palace Gardens",
          info: "Beautiful royal gardens and palaces overlooking the Mediterranean, perfect for a long walk amidst green landscapes and sea breezes.",
        },
        {
          img: "images/​Pompey's Pillar.jpg",
          label: "​Pompey's Pillar",
          info: "A giant triumphal column, standing as one of the best-known ancient monuments still remaining in Alexandria from the Roman era.",
        },
        {
          img: "images/​Catacombs of Kom El Shoqafa.jpg",
          label: "​Catacombs of Kom El Shoqafa",
          info: "An incredible underground burial site that features a unique mix of Egyptian, Greek, and Roman architectural and artistic styles.",
        },
        {
          img: "images/Roman Amphitheatre (Kom El-Dikka).jpg",
          label: "Roman Amphitheatre (Kom El-Dikka)",
          info: "The only Roman theater in Egypt, featuring well-preserved marble seats and ancient mosaic floors.",
        },
        {
          img: "images/​Royal Jewelry Museum.jpg",
          label: "​Royal Jewelry Museum",
          info: "A magnificent palace housing a rare collection of jewels and gold belonging to the Muhammad Ali Dynasty.",
        },
        {
          img: "images/Abul Abbas Al-Mursi Mosque.jpg",
          label: "Abul Abbas Al-Mursi Mosque",
          info: "The most famous and beautiful historic mosque in Alexandria, known for its unique Islamic architecture and four domes.",
        },
        {
          img: "images/Graeco-Roman Museum.jpg",
          label: "Graeco-Roman Museum",
          info: "A newly renovated museum showcasing a vast collection of artifacts that date back to the Greek and Roman periods in Egypt.",
        },
        {
          img: "images/​Stanley Bridge.jpg",
          label: "​Stanley Bridge",
          info: "An iconic modern architectural landmark offering a great view of the sea and the city's coastline.",
        },
        {
          img: "images/​Alexandria Zoo.webp",
          label: "​Alexandria Zoo",
          info: "The second-largest zoo in Egypt, located near the Antoniadis gardens.",
        },
        {
          img: "images/​Planetarium Science Center.jpg",
          label: "​Planetarium Science Center",
          info: "Part of the Bibliotheca Alexandrina, offering interactive scientific displays and a 3D dome cinema.",
        },
      ],
    },
    SharmElSheikh: {
      img: "images/Sharm.jpeg",
      name: "Sharm El Sheikh",
      exploreSlug: "SharmElSheikh",
      desc: "​Located on the coastal strip along the Red Sea, Sharm El Sheikh is a world-renowned resort city famous for its crystal-clear waters, vibrant coral reefs, and luxury lifestyle. It is the perfect destination for sunseekers, divers, and adventure lovers",
      thumbs: [
        {
          img: "images/Ras Mohamed National Park.webp",
          label: "Ras Mohamed National Park",
          info: "A world-class diving destination featuring incredible coral reefs and a diverse range of marine life where the Gulf of Suez meets the Gulf of Aqaba.",
        },
        {
          img: "images/​Naama Bay.webp",
          label: "​Naama Bay",
          info: "The vibrant heart of the city, known for its bustling promenade, luxury cafes, restaurants, and lively nightlife.",
        },
        {
          img: "images/​The Old Market (Old Sharm).jpg",
          label: "​​The Old Market (Old Sharm)",
          info: "A cultural hub featuring the stunning Al-Sahaba Mosque and traditional shops where you can find authentic Egyptian souvenirs and spices.",
        },
        {
          img: "images/Tiran Island.jpg",
          label: "Tiran Island",
          info: "A popular boat trip destination perfect for snorkeling and diving, offering breathtaking turquoise waters.",
        },
      ],
    },
    Dahab: {
      img: "images/Dahab.jpg",
      name: "Dahab",
      exploreSlug: "Dahab",
      desc: "​Dahab is a world-famous coastal town known for its laid-back atmosphere and stunning natural beauty. It’s a paradise for divers and travelers seeking a peaceful escape where the golden mountains meet the turquoise Red Sea.",
      thumbs: [
        {
          img: "images/The Blue Hole.webp",
          label: "The Blue Hole",
          info: "One of the most famous diving spots in the world, renowned for its deep blue waters and breathtaking underwater sinkhole.",
        },
        {
          img: "images/​The Blue Lagoon.avif",
          label: "​The Blue Lagoon",
          info: "A serene, crystal-clear lagoon that offers a perfect off-the-grid experience with its calm turquoise waters and Bedouin vibes.",
        },
        {
          img: "images/​Abu Galum Protectorate.webp",
          label: "​Abu Galum Protectorate",
          info: "TA stunning nature reserve that offers a mix of high mountains and pristine coral reefs, accessible by boat or a scenic coastal trek.",
        },
        {
          img: "images/​The Canyon.jpg",
          label: "​The Canyon",
          info: "A magnificent underwater geological wonder, featuring a deep fissure in the coral reef that creates a magical light show for divers.",
        },
      ],
    },
    Nuweiba: {
      img: "images/179917583-Nuweiba.jpg",
      name: "Nuweiba",
      exploreSlug: "Nuweiba",
      desc: "​Nubia is a land of magic located along the Nile in southern Egypt. It is world-famous for its vibrant, colorful houses, ancient traditions, and the legendary hospitality of its people. It offers a unique blend of historical grandeur and peaceful river life.",
      thumbs: [
        {
          img: "images/​The Nubian Village (Gharb Soheil).webp",
          label: "​The Nubian Village (Gharb Soheil)",
          info: "A charming, colorful village where you can experience traditional Nubian life, enjoy local crafts, and see friendly crocodiles kept in family homes.",
        },
        {
          img: "images/​Anakato & Kato Dool.webp",
          label: "​Anakato & Kato Dool",
          info: "Iconic Nubian-style guest houses known for their stunning architectural designs, bright colors, and direct, breathtaking views of the Nile.",
        },
        {
          img: "images/​The Nubian Museum.jpg",
          label: "​The Nubian Museum",
          info: "An award-winning museum dedicated to preserving Nubian history and culture, showcasing artifacts from prehistoric times to the modern era.",
        },
        {
          img: "images/​Kalabsha Temple.webp",
          label: "​Kalabsha Temple",
          info: "An ancient Egyptian temple located on an island near the High Dam, offering a peaceful look at Nubia's monumental heritage away from the crowds.",
        },
      ],
    },
    Taba: {
      img: "images/taba.jpg",
      name: "Taba",
      exploreSlug: "Taba",
      desc: "Taba is a premier coastal destination located at the northernmost point of the Gulf of Aqaba. It is a unique geographical spot where the rugged desert mountains meet the crystal-clear waters of the Red Sea, serving as a peaceful gateway between Egypt and its neighbors.",
      thumbs: [
        {
          img: "images/​Salah El-Din Castle.webp",
          label: "​Salah El-Din Castle",
          info: "A majestic medieval fortress perched on a rocky island in the middle of the Gulf, built in the 12th century to protect trade routes and offering a stunning view of four countries.",
        },
        {
          img: "images/​Fjord Bay.jpg",
          label: "​Fjord Bay",
          info: "A world-class diving and swimming spot famous for its vibrant coral reefs and deep blue waters, framed by a spectacular mountain pass that creates a unique fjord-like scenery.",
        },
        {
          img: "images/bbbest.jpg",
          label: "​Castle Zaman",
          info: "An eco-friendly architectural masterpiece built on a cliff overlooking the sea, offering a slow-living experience with traditional slow-cooked meals and a hand-built stone pool.",
        },
        {
          img: "images/​Colored Canyon.webp",
          label: "​Colored Canyon",
          info: "A unique and grand mortuary temple carved directly into the limestone cliffs of Deir el-Bahari.",
        },
      ],
    },
    SaintCatherine: {
      img: "images//SaintCatherine.webp",
      name: "Saint Catherine",
      exploreSlug: "SaintCatherine",
      desc: "Saint Catherine is a high-altitude town in the heart of the Sinai Peninsula, renowned for its profound spiritual significance and rugged natural beauty. Home to the highest peaks in Egypt, it is a sacred destination where ancient history, monastic tradition, and breathtaking mountain landscapes converge.",
      thumbs: [
        {
          img: "images/​Saint Catherine's Monastery.jpg",
          label: "​Saint Catherine's Monastery",
          info: "One of the oldest working Christian monasteries in the world, this UNESCO World Heritage site was built in the 6th century at the foot of Mount Sinai and houses a world-renowned collection of ancient icons and manuscripts.",
        },
        {
          img: "images/​Mount Sinai (Jabal Musa).webp",
          label: "​Mount Sinai (Jabal Musa)",
          info: "A legendary pilgrimage site traditionally believed to be where Moses received the Ten Commandments, offering a challenging yet rewarding hike that culminates in one of the most spectacular sunrise views in the world.",
        },
        {
          img: "images/​Mount Catherine (Jabal Katrin).jpg",
          label: "​Mount Catherine (Jabal Katrin)",
          info: "The highest peak in Egypt, standing at 2,629 meters. It offers an adventurous trekking experience for hikers, providing a panoramic view of the entire Sinai mountain range and even the Gulf of Aqaba on clear days.",
        },
      ],
    },
    Hurghada: {
      img: "images/Hurghada.jpg",
      name: "Hurghada",
      exploreSlug: "Hurghada",
      desc: "Once a small fishing village, Hurghada has transformed into Egypt’s leading Red Sea resort destination. Stretching for 40 kilometers along the coastline, it is world-renowned for its year-round sunshine, vibrant turquoise waters, and some of the most spectacular coral reefs on the planet.",
      thumbs: [
        {
          img: "images/​Giftun Islands.jpg",
          label: "​Giftun Islands",
          info: "A cluster of stunning islands accessible by boat, famous for their powdery white sand beaches and shallow lagoons. It is the ultimate spot for snorkeling and spotting wild dolphins in their natural habitat.",
        },
        {
          img: "images/​Hurghada Marina.jpg",
          label: "​Hurghada Marina",
          info: "An upscale and vibrant boulevard lined with luxury yachts, international restaurants, and boutique shops. It offers a perfect setting for a sunset stroll or an evening of fine dining overlooking the harbor.",
        },
        {
          img: "images/​The Grand Aquarium.jpg",
          label: "​The Grand Aquarium",
          info: "One of the largest indoor aquatic habitats in Africa, known as the 'Red Sea in Glass.' It features a massive shark tunnel and houses over 1,200 species, providing an educational glimpse into Egypt’s marine ecosystem.",
        },
        {
          img: "images/​El Dahar (Old Town).jpg",
          label: "​El Dahar (Old Town)",
          info: "The authentic heart of Hurghada where traditional Egyptian life thrives. This area is home to the city’s largest mosque, local fruit markets, and bustling bazaars where visitors can shop for spices, leather, and handmade crafts.",
        },
      ],
    },
    ElGouna: {
      img: "images/El Gouna.jpg",
      name: "El Gouna",
      exploreSlug: "ElGouna",
      desc: "A sophisticated, eco-friendly resort town nestled along the Red Sea coast, El Gouna is often called the 'Venice of Egypt' due to its intricate system of turquoise lagoons and interconnected islands. It is a master-planned destination known for its stunning modern architecture, upscale lifestyle, and commitment to sustainability.",
      thumbs: [
        {
          img: "images/​Abu Tig Marina.webp",
          label: "​Abu Tig Marina",
          info: "A world-class marina and the social heart of El Gouna, featuring a stylish promenade lined with luxury yachts, high-end boutiques, and some of the finest international restaurants and bars in the region.",
        },
        {
          img: "images/​Zeytouna Beach.jpg",
          label: "​Zeytouna Beach",
          info: "El Gouna's most famous beach, located on its own private island. It features a long iconic wooden pier that extends far into the sea, providing easy access to deep waters and vibrant coral reefs for snorkeling.",
        },
        {
          img: "images/​Sliders Cable Park.webp",
          label: "​​Sliders Cable Park",
          info: "One of the largest wakeboarding cable parks in the world, offering a unique Olympic-standard facility for water sports enthusiasts of all levels to enjoy wakeboarding, waterskiing, and an inflatable aqua park.",
        },
        {
          img: "images/​Tamr Henna Square.jpg",
          label: "​Tamr Henna Square",
          info: "A unique and grand mortuary temple carved directly into the limestone cliffs of Deir el-Bahari.",
        },
      ],
    },
    MarsaAlam: {
      img: "images/marsa-alam-airport.webp",
      name: "Marsa Alam",
      exploreSlug: "MarsaAlam",
      desc: "Once a remote fishing village, Marsa Alam has grown into a world-renowned destination for nature lovers and diving enthusiasts. It is famous for its untouched marine life, pristine beaches, and tranquil atmosphere, offering a more secluded and raw experience of the Red Sea’s beauty.",
      thumbs: [
        {
          img: "images/Abu Dabbab Bay.jpg",
          label: "Abu Dabbab Bay",
          info: "One of the most famous snorkeling spots in the world, known for its crystal-clear waters and as a rare habitat for the endangered dugong (sea cow) and giant green sea turtles.",
        },
        {
          img: "images/​Wadi El Gemal National Park.jpg",
          label: "​Wadi El Gemal National Park",
          info: "A vast protected area that combines desert landscapes with coastal beauty, featuring ancient emerald mines, diverse wildlife, and the stunning 'Sharm El Luli' beach with its powdery white sand.",
        },
        {
          img: "images//Sataya Reef (Dolphin House).webp",
          label: " Sataya Reef (Dolphin House)",
          info: "A horseshoe-shaped coral reef in the deep sea that serves as a permanent home for large pods of spinner dolphins, offering visitors a magical opportunity to swim alongside them in the wild.",
        },
        {
          img: "images/​Port Ghalib.webp",
          label: "​​Port Ghalib",
          info: "An upscale waterfront resort and marina that blends modern luxury with traditional Arabian architecture, featuring a vibrant promenade full of high-end restaurants, shops, and a lively night scene.",
        },
      ],
    },
    SahlHasheesh: {
      img: "images/Sahl Hasheesh.webp",
      name: "Sahl Hasheesh",
      exploreSlug: "SahlHasheesh",
      desc: "Located just south of Hurghada, Sahl Hasheesh is an exclusive, purpose-built resort community set along a stunning 12-kilometer bay. It is celebrated for its high-end luxury, elegant Arabian-style architecture, and its iconic long pedestrian pier that offers breathtaking views of the Red Sea.",
      thumbs: [
        {
          img: "images/​The Sunken City.png",
          label: "​The Sunken City",
          info: "A fascinating man-made underwater attraction inspired by the legendary city of Atlantis. This artificial reef structure lies just off the shore, allowing snorkelers to swim through temple-like ruins and observe colorful marine life.",
        },
        {
          img: "images/​The Arrival Piazza.jpg",
          label: "​The Arrival Piazza",
          info: "A magnificent open-air space featuring grand arches, intricate fountains, and beautiful Moroccan-style tilework. It serves as the majestic entrance to the resort and is one of the most photographed spots in the area, especially when lit up at night.",
        },
      ],
    },
    Safaga: {
      img: "images/Safagaٌ.jpg",
      name: "Safaga",
      exploreSlug: "Safaga",
      desc: "Safaga is a historic port town and a tranquil resort destination on the Red Sea coast, internationally renowned for its high-salinity waters and therapeutic black sand. It is a world-class hub for water sports, particularly windsurfing and kitesurfing, thanks to its steady winds and pristine coral reefs.",
      thumbs: [
        {
          img: "images//Soma Bay.avif",
          label: "​Soma Bay",
          info: "An exclusive peninsula surrounded by turquoise waters, home to luxury resorts and world-class golf courses. It is considered one of the best spots for diving and windsurfing in Egypt due to its exceptional water clarity.",
        },
        {
          img: "images/​Safaga Black Sand Beaches.webp",
          label: "​​Safaga Black Sand Beaches",
          info: "Unique coastal stretches famous for their mineral-rich sands used in natural therapy. These beaches are a global destination for medical tourism, specifically for treating skin conditions and joint pain.",
        },
        {
          img: "images/Panorama Reef.webp",
          label: "Panorama Reef",
          info: "One of the largest and most famous dive sites in the Red Sea, featuring massive coral walls that drop vertically into the deep. It is a prime spot for seeing large marine life, including sharks, turtles, and rays.",
        },
      ],
    },
    Quseir: {
      img: "images/Quseir.jpg",
      name: "Quseir",
      exploreSlug: "Quseir",
      desc: "Quseir is one of Egypt's oldest Red Sea ports, boasting a rich history that dates back to the Pharaonic and Ottoman eras. Unlike the modern resort towns, it offers a charming glimpse into the past with its authentic architecture, narrow streets, and a unique blend of historical significance and serene coastal beauty.",
      thumbs: [
        {
          img: "images/​Ottoman Fortress (El Quseir Fort).webp",
          label: "​Ottoman Fortress (El Quseir Fort)",
          info: "A well-preserved 16th-century fortress built by Sultan Selim I to protect the port and pilgrims. Today, it serves as a museum where visitors can explore its watchtowers, cannons, and exhibits detailing the town's maritime history.",
        },
        {
          img: "images/​The Old Town & Ottoman Architecture.webp",
          label: "​The Old Town & Ottoman Architecture",
          info: "A captivating area characterized by traditional coral-stone buildings with ornate wooden balconies (Mashrabiyas). Walking through its historic streets provides an authentic cultural experience far removed from the typical tourist hubs.",
        },
        {
          img: "images/​Sharm El Luli.avif",
          label: "​Sharm El Luli",
          info: "A pristine, untouched beach located within reach of Quseir, famous for its crystal-clear shallow waters and white sandy shores. It is often described as a natural aquarium, perfect for snorkeling amidst vibrant coral gardens.",
        },
      ],
    },
    Fayoum: {
      img: "images/Fayoum.webp",
      name: "Fayoum",
      exploreSlug: "Fayoum",
      desc: "Located just a short drive from Cairo, Fayoum is one of Egypt’s oldest cities and a stunning natural oasis. It is a land of contrasts, where lush green farmland meets the golden sands of the Western Desert, all centered around the ancient Lake Qarun and famous for its unique wildlife and paleontological treasures.",
      thumbs: [
        {
          img: "images/Wadi El Hitan.jpg",
          label: "​Wadi El Hitan (Valley of the Whales)",
          info: "A UNESCO World Heritage site that contains hundreds of exceptionally preserved fossils of extinct whales. These fossils portray one of the most significant stories of evolution: the transition of whales from land-based to ocean-going mammals.",
        },
        {
          img: "images/wadi-el-rayan-waterfall.jpg",
          label: "​Wadi El Rayan Waterfalls",
          info: "Home to the only waterfalls in Egypt, this natural protectorate features two large man-made lakes connected by a series of cascading falls. It is a popular spot for sandboarding on nearby dunes and enjoying the scenic desert landscape.",
        },
        {
          img: "images/Magic Lake.jpg",
          label: "Magic Lake",
          info: "A beautiful hidden lake surrounded by sand dunes, named for its changing water colors throughout the day based on the sunlight. It is a prime location for desert camping, stargazing, and off-road 4x4 adventures.",
        },
        {
          img: "images/​Tunis Village.jpg",
          label: "​Tunis Village",
          info: "A charming, artistic village overlooking Lake Qarun, founded by a Swiss potter in the 1980s. It has become a hub for traditional pottery schools, boutique eco-lodges, and galleries, offering a peaceful retreat for art lovers.",
        },
      ],
    },
    MarsaMatrouh: {
      img: "images/Matrouh.jpg",
      name: "Marsa Matrouh",
      exploreSlug: "MarsaMatrouh",
      desc: "Often called the 'Egyptian Caribbean,' Marsa Matrouh is a stunning Mediterranean coastal city famous for its white sandy beaches and turquoise waters. It serves as a peaceful summer retreat, known for its unique rock formations, calm lagoons, and a history that stretches back to the era of Alexander the Great.",
      thumbs: [
        {
          img: "images/​Ageeba Beach.jpg",
          label: "​Ageeba Beach",
          info: "A natural wonder whose name means 'Miracle' in Arabic. This beach is nestled between high protective cliffs and is famous for its breathtaking shades of blue and its iconic cave-like rock formations overlooking the Mediterranean.",
        },
        {
          img: "images/​Cleopatra’s Bath.jpg",
          label: "​Cleopatra’s Bath",
          info: "A natural square-shaped pool carved into the rocks by the sea, where legend says Queen Cleopatra and Mark Antony used to swim. The water inside is naturally warmed by the sun, making it a historic and scenic landmark.",
        },
        {
          img: "images/Rommel’s Cave.jpg",
          label: "Rommel’s Cave",
          info: "A historic hollowed-out rock that served as the headquarters for the German Field Marshal Erwin Rommel during World War II. It has been converted into a small museum displaying his personal belongings, maps, and military artifacts.",
        },
        {
          img: "images/Gharam Beach (Shore of Love).jpg",
          label: "Gharam Beach (Shore of Love)",
          info: "One of the largest and most popular beaches in the city, famous for its massive offshore rock formation. It gained legendary status in Egyptian culture as the filming location for classic romantic cinema, offering crystal-clear shallow waters.",
        },
      ],
    },
    BeniSuef: {
      img: "images/Beni Suef.webp",
      name: "Beni Suef",
      exploreSlug: "BeniSuef",
      desc: "Located south of Cairo, Beni Suef is a vital agricultural and industrial hub. It serves as a beautiful gateway to Upper Egypt, featuring a unique mix of ancient archaeological sites and scenic views along the Nile River.",
      thumbs: [
        {
          img: "images/Meidum Pyramid.webp",
          label: "Meidum Pyramid",
          info: "A fascinating structure marking the transition from step pyramids to smooth-sided ones, built during the Old Kingdom.",
        },
        {
          img: "images/Sannur Valley Cave.webp",
          label: "Sannur Valley Cave",
          info: "A rare geological protectorate featuring a stunning limestone cave filled with breathtaking stalactites and stalagmites.",
        },
      ],
    },
    Sohag: {
      img: "images/Sohag.jpg",
      name: "Sohag",
      exploreSlug: "Sohag",
      desc: "Sohag is a city steeped in history, known as the 'City of Knowledge and Religion.' It houses some of the most important Coptic and Pharaonic monuments in the Nile Valley, reflecting a rich heritage that spans thousands of years.",
      thumbs: [
        {
          img: "images/kTemple of Abydos.jpg",
          label: "Temple of Abydos",
          info: "One of the most sacred sites in Ancient Egypt, famous for its incredibly detailed reliefs and the mysterious 'Abydos King List'.",
        },
      ],
    },
    Qena: {
      img: "images/Qena.jpg",
      name: "Qena",
      exploreSlug: "Qena",
      desc: "Qena is a prominent city in Upper Egypt, famous for its strategic location on the Nile and its well-preserved Greco-Roman temples. It is a center of traditional pottery and home to some of the most colorful ancient art in the country.",
      thumbs: [
        {
          img: "images/​Dendera Temple Complex.jpg",
          label: "​Dendera Temple Complex",
          info: "One of the best-preserved temple complexes in Egypt, dedicated to the goddess Hathor and famous for its stunning astronomical ceiling.",
        },
        {
          img: "images/Sidi Abd el-Rahim al-Qenawi Mosque.webp",
          label: "Sidi Abd el-Rahim al-Qenawi Mosque",
          info: "A magnificent Islamic landmark and a major pilgrimage site, known for its beautiful architecture and spiritual significance.",
        },
      ],
    },
    NewVelley: {
      img: "images/El Wadi El Gedid.jpg",
      name: "New Velley (El Wadi El Gedid)",
      exploreSlug: "NewVelley",
      desc: "The largest governorate in Egypt, covering a vast portion of the Western Desert. It is a land of massive sand dunes, lush natural oases, and ancient fortresses that tell the story of desert trade routes.",
      thumbs: [
        {
          img: "images/Kharga Oasis.webp",
          label: "Kharga Oasis",
          info: "The capital of the New Valley, home to the ancient Temple of Hibis and the early Christian Cemetery of Al-Bagawat.",
        },
        {
          img: "images/​Dakhla Oasis.jpg",
          label: "​Dakhla Oasis",
          info: "A picturesque oasis featuring the medieval Islamic village of Al-Qasr, built with mud-bricks and perfectly preserved over centuries.",
        },
      ],
    },
    Ismailia: {
      img: "images//Ismailia.jpg",
      name: "Ismailia",
      exploreSlug: "Ismailia",
      desc: "Known as the 'City of Gardens,' Ismailia was founded during the construction of the Suez Canal. It is characterized by its quiet atmosphere, French-style architecture, and beautiful parks overlooking the Timsah Lake.",
      thumbs: [
        {
          img: "images/​Ismailia Museum.jpg",
          label: "​Ismailia Museum",
          info: "A charming museum housing thousands of artifacts discovered during the canal's excavation, ranging from Pharaonic to Islamic eras.",
        },
        {
          img: "images/​Suez Canal Authority Building.avif",
          label: "​Suez Canal Authority Building",
          info: "An iconic architectural masterpiece with a unique design that reflects the city's historical importance as a global maritime hub.",
        },
      ],
    },
    RasElBar: {
      img: "images/Ras El Bar.jpg",
      name: "Ras El Bar",
      exploreSlug: "RasElBar",
      desc: "A unique summer resort located where the Damietta branch of the Nile meets the Mediterranean Sea. It is famous for its healthy climate, wooden villas, and the stunning natural phenomenon of the two waters meeting.",
      thumbs: [
        {
          img: "images/El Lessan Area.jpg",
          label: "El Lessan Area",
          info: "The famous meeting point where the fresh water of the Nile merges with the salt water of the Mediterranean, featuring a beautiful walkway.",
        },
        {
          img: "images//​Ras El Bar Lighthouse.jpg",
          label: "​Ras El Bar Lighthouse",
          info: "A scenic landmark standing at the end of the peninsula, providing panoramic views of the sea and the river estuary.",
        },
      ],
    },
    Damietta: {
      img: "images/Damietta.png",
      name: "Damietta",
      exploreSlug: "Damietta",
      desc: "A major Mediterranean port city and the hub of Egypt’s furniture and woodcraft industry. Damietta is rich in maritime history and is known for its delicious local sweets and bustling trade atmosphere.",
      thumbs: [
        {
          img: "images/Amr Ibn Al-Aas Mosque.jpg",
          label: "Amr Ibn Al-Aas Mosque",
          info: "The second oldest mosque in Egypt and Africa, featuring a unique blend of architectural styles from different Islamic eras.",
        },
        {
          img: "images/​Damietta Bridge.jpg",
          label: "​Damietta Bridge (Bridge of Civilization)",
          info: "A historic metal bridge that was moved from Cairo to Damietta, now serving as a cultural center and a symbol of the city.",
        },
      ],
    },
    Mansoura: {
      img: "images/Mansoura.jpg",
      name: "Mansoura",
      exploreSlug: "Mansoura",
      desc: "Known as the 'Bride of the Nile,' Mansoura is the vibrant capital of the Dakahlia Governorate. It is celebrated for its prestigious university, beautiful waterfront, and its historical role in the Crusades, blending academic excellence with a rich heroic past.",
      thumbs: [
        {
          img: "images/​Dar Ibn Luqman.jpg",
          label: "​Dar Ibn Luqman",
          info: "The historic house where King Louis IX of France was imprisoned after his defeat in the Battle of Mansoura in 1250, now serving as a museum of the city's victory",
        },
        {
          img: "images/Mansoura Nile Corniche.jpg",
          label: "Mansoura Nile Corniche",
          info: "A beautiful and lively promenade along the Nile, perfect for evening walks, boat trips, and enjoying the city’s modern architectural skyline.",
        },
      ],
    },
    KafrElSheikh: {
      img: "images/Kafr El Sheikh.webp",
      name: "Kafr El Sheikh",
      exploreSlug: "KafrElSheikh",
      desc: "Located in the heart of the Nile Delta, Kafr El Sheikh is a major agricultural and fishing hub. It is a land of vast greenery and coastal beauty, home to important archaeological sites that date back to the prehistoric 'Buto' civilization.",
      thumbs: [
        {
          img: "images/​Lake Burullus.webp",
          label: "​Lake Burullus",
          info: "The second-largest natural lake in Egypt, a protected area famous for its diverse bird species, traditional fishing boats, and stunning sunset views.",
        },
        {
          img: "images/Tell El Fara'in (Buto).webp",
          label: "Tell El Fara'in (Buto)",
          info: "An ancient archaeological site that was once the capital of Lower Egypt, featuring ruins of temples and artifacts dedicated to the cobra goddess Wadjet.",
        },
      ],
    },
    Sharkia: {
      img: "images/Sharkia.jpg",
      name: "Sharkia",
      exploreSlug: "Sharkia",
      desc: "Sharkia is the heart of Egypt’s agricultural wealth and is world-famous for its Arabian horses. It is a region steeped in history, having served as a gateway for many civilizations entering Egypt from the east.",
      thumbs: [
        {
          img: "images//​Tell Basta (Bubastis).jpg",
          label: "​Tell Basta (Bubastis)",
          info: "The ancient capital of the 18th dynasty, dedicated to the cat goddess Bastet. The site features the ruins of a great temple and a unique underground cat cemetery.",
        },
        {
          img: "images//​San El Hagar (Tanis).jpg",
          label: "​San El Hagar (Tanis)",
          info: "Often called the 'Thebes of the North,' it was the capital during the 21st and 22nd dynasties, housing monumental obelisks, statues, and royal tombs.",
        },
      ],
    },
    Suez: {
      img: "images/Suez.jpg",
      name: "Suez",
      exploreSlug: "Suez",
      desc: "A city of immense strategic and historical importance, Suez stands at the southern entrance of the Suez Canal. It is a symbol of Egyptian resistance and a gateway for trade and travel between the Red Sea and the Mediterranean.",
      thumbs: [
        {
          img: "images/​Suez National Museum.jpg",
          label: "​Suez National Museum",
          info: "A modern museum that tells the story of the city across different eras, focusing on the history of the Suez Canal and the city's maritime heritage.",
        },
        {
          img: "images/​Port Tawfiq.jpg",
          label: "​Port Tawfiq",
          info: "A scenic area at the mouth of the Suez Canal, famous for its colonial-style buildings and views of massive international ships passing through the waterway.",
        },
      ],
    },
    NorthSinai: {
      img: "images/North Sinai.jpg",
      name: "North Sinai",
      exploreSlug: "NorthSinai",
      desc: "North Sinai is a region of vast deserts and beautiful Mediterranean coastlines. It is known for its palm-fringed beaches, traditional Bedouin culture, and its historical significance as the ancient military road of the Pharaohs.",
      thumbs: [
        {
          img: "images/​Zaranik Protectorate.jpg",
          label: "​Zaranik Protectorate",
          info: "A stunning natural lagoon that serves as a key resting point for hundreds of thousands of migrating birds during their journey from Europe to Africa.",
        },
        {
          img: "images/​El Arish Corniche.jpg",
          label: "​El Arish Corniche",
          info: "The central social hub of the capital city, lined with palm trees and white sandy beaches, offering a relaxed atmosphere along the Mediterranean Sea.",
        },
      ],
    },
    Beheira: {
      img: "images/Beheira.jpg",
      name: "Beheira",
      exploreSlug: "Beheira",
      desc: "Beheira is a vast governorate that bridges the gap between the Nile Delta and the Western Desert. It is a center of Christian monasticism and ancient history, playing a crucial role in the discovery of the Rosetta Stone.",
      thumbs: [
        {
          img: "images/​Wadi El Natrun.jpg",
          label: "​Wadi El Natrun",
          info: "A sacred valley that is home to four of the oldest functioning Coptic monasteries in the world, dating back to the 4th century.",
        },
        {
          img: "images/​Rosetta (Rashid).jpg",
          label: "​Rosetta (Rashid)",
          info: "A charming city where the Nile meets the sea, famous for its unique Ottoman-style brick houses and its history as the site where the Rosetta Stone was found.",
        },
      ],
    },
    Tanta: {
      img: "images/Tanta.png",
      name: "Tanta",
      exploreSlug: "Tanta",
      desc: "Tanta is the bustling capital of the Gharbia Governorate and the largest city in the Nile Delta. It is a major industrial and spiritual center, famous throughout Egypt for its traditional sweets and religious festivals.",
      thumbs: [
        {
          img: "images/​Al-Sayyid al-Badawi Mosque.jpg",
          label: "​Al-Sayyid al-Badawi Mosque",
          info: "A magnificent landmark and one of the most important Islamic sites in Egypt, dedicated to the 13th-century Sufi saint Ahmad al-Badawi.",
        },
        {
          img: "images//Tanta Museum.webp",
          label: "Tanta Museum",
          info: "A cultural treasure housing a collection of artifacts from the Pharaonic, Greco-Roman, and Islamic periods discovered within the Delta region.",
        },
      ],
    },
    Monufia: {
      img: "images//Monufia.webp",
      name: "Monufia",
      exploreSlug: "Monufia",
      desc: "Situated in the heart of the Nile Delta between the two branches of the Nile, Monufia is known as the 'Land of Presidents' and is a major agricultural hub. It is characterized by its fertile lands, advanced educational institutions, and traditional rural charm.",
      thumbs: [
        {
          img: "images/​Sadd al-Gwasp.webp",
          label: "​Sadd al-Gwasp",
          info: "A scenic area along the Nile branch where visitors can enjoy the natural beauty of the Delta’s greenery and traditional Egyptian farm life.",
        },
        {
          img: "images/​Monufia Museum.jpg",
          label: "​Monufia Museum",
          info: " local museum that showcases the history of the region, featuring artifacts and folk heritage that highlight the daily life and traditions of the Delta people.",
        },
      ],
    },
    Qalyubia: {
      img: "images/Qalyubia.jpg",
      name: "Qalyubia",
      exploreSlug: "Qalyubia",
      desc: "Bordering Cairo to the north, Qalyubia is the gateway to the Delta. It is a vital industrial and agricultural region, famous for its vast fruit orchards and its historical role in managing the Nile’s water flow through massive engineering projects.",
      thumbs: [
        {
          img: "images/​The Nile Barrages (El Kanater El Khayreya).webp",
          label: "​The Nile Barrages (El Kanater El Khayreya)",
          info: "A magnificent 19th-century engineering masterpiece surrounded by vast gardens. It is a favorite picnic spot where the Nile splits into its two main branches.",
        },
        {
          img: "images/​The Poultry Tower.webp",
          label: "​The Poultry Tower (Mit Ghamr Style)",
          info: "Unique mud-brick architectural structures found in the rural areas of the governorate, designed for traditional pigeon breeding and standing as symbols of the Egyptian countryside.",
        },
      ],
    },
    Asyut: {
      img: "images/Asyut.jpg",
      name: "Asyut",
      exploreSlug: "Asyut",
      desc: "Asyut is the largest city in Upper Egypt and a historic center of trade and culture. Known for its prestigious university and ancient heritage, it has been a strategic point along the Nile for thousands of years, connecting the valley to the Western oases.",
      thumbs: [
        {
          img: "images/he Tombs of Asyut (Western Mountain).jpg",
          label: "The Tombs of Asyut (Western Mountain)",
          info: "A collection of ancient rock-cut tombs belonging to the governors of the region during the Middle Kingdom, offering a panoramic view of the Nile Valley and the city below.",
        },
        {
          img: "images/Sannur Valley Cave.webp",
          label: "Sannur Valley Cave",
          info: "A rare geological protectorate featuring a stunning limestone cave filled with breathtaking stalactites and stalagmites.",
        },
      ],
    },
    Minya: {
      img: "images/Minya.jpg",
      name: "Minya",
      exploreSlug: "Minya",
      desc: "Often referred to as the 'Bride of Upper Egypt,' Minya is a city of immense archaeological wealth. It holds a unique place in history as the center of the Amarna Period and boasts some of the most significant rock-cut tombs and ancient ruins along the Nile Valley.",
      thumbs: [
        {
          img: "images/​Beni Hasan.jpeg",
          label: "​Beni Hasan",
          info: "An ancient burial site featuring over 30 spectacular rock-cut tombs from the Middle Kingdom, famous for their detailed wall paintings depicting daily life, wrestling, and acrobatics.",
        },
        {
          img: "images/​Tell el-Amarna.jpg",
          label: "​Tell el-Amarna",
          info: "The remains of the short-lived capital city founded by Pharaoh Akhenaten. It is a crucial site for understanding the revolutionary period of monotheism in Ancient Egypt.",
        },
        {
          img: "images/Tuna el-Gebe.jpeg",
          label: "Tuna el-Gebe",
          info: "The necropolis of the ancient city of Hermopolis, known for its extensive underground catacombs that once held thousands of ibis and baboon mummies.",
        },
        {
          img: "images/The Great Mallawi Museum.jpeg",
          label: "The Great Mallawi Museum",
          info: "A significant cultural landmark in the region, housing a diverse collection of artifacts that tell the story of the area from the Pharaonic era through the Greco-Roman period.",
        },
      ],
    },
    PortSaid: {
      img: "images/Port Said.jpg",
      name: "Port Said",
      exploreSlug: "PortSaid",
      desc: "Located at the northern entrance of the Suez Canal on the Mediterranean Sea, Port Said is a city with a distinct cosmopolitan history. It is famous for its unique 19th-century colonial architecture, bustling duty-free markets, and its vital role in international maritime trade.",
      thumbs: [
        {
          img: "images/​Suez Canal Authority Building.avif",
          label: "​Suez Canal Authority Building",
          info: "An iconic architectural masterpiece with green domes and a grand design, serving as the administrative heart of the canal and a symbol of the city's maritime importance.",
        },
        {
          img: "images/Port Said Lighthouse.jpg",
          label: "Port Said Lighthouse",
          info: "A historic landmark and one of the first buildings in the world to be constructed of reinforced concrete, standing as a silent witness to the opening of the Suez Canal.",
        },
      ],
    },
    SiwaOasis: {
      img: "images/Siwa Oasis.webp",
      name: "Siwa Oasis",
      exploreSlug: "SiwaOasis",
      desc: "Deep in the heart of the Great Sand Sea, Siwa is Egypt’s most remote and enchanting oasis. It is a place where time seems to stand still, characterized by its unique Berber culture, ancient mud-brick fortresses, and thousands of natural salt lakes and springs.",
      thumbs: [
        {
          img: "images/​Shali Fortress.jpg",
          label: "​Shali Fortress",
          info: "A massive 13th-century mud-brick citadel built from 'Kersheef' (salt and mud). Although partially eroded by rain, its towering ruins still dominate the oasis skyline.",
        },
        {
          img: "images/​Temple of the Oracle.jpg",
          label: "​Temple of the Oracle",
          info: "The historic site where Alexander the Great reportedly consulted the Oracle of Amun. It sits atop a hill, offering panoramic views of the surrounding palm groves and lakes.",
        },
      ],
    },
    NorthSinai: {
      img: "images/North Sinai.jpg",
      name: "North Sinai",
      exploreSlug: "NorthSinai",
      desc: "North Sinai is a region of vast coastal beauty and historical significance, serving as the ancient land bridge between Africa and Asia. It is known for its Mediterranean palm-fringed shores, Bedouin heritage, and unique ecological protectorates.",
      thumbs: [
        {
          img: "images/Zaranik Protectorate.jpg",
          label: "Zaranik Protectorate",
          info: "A world-renowned sanctuary for migratory birds. Every year, it hosts hundreds of thousands of birds traveling from Europe to East Africa, making it a paradise for birdwatchers.",
        },
        {
          img: "images/The Castle of Al-Arish.webp",
          label: "The Castle of Al-Arish",
          info: "A historic fortress dating back to the Ottoman era, which played a strategic role in several military campaigns throughout Egypt's history.",
        },
      ],
    },
  };

  function applyCityTab(key) {
    const data = cityData[key];
    const cityImg = document.getElementById("cityFeaturedImg");
    const cityName = document.getElementById("cityFeaturedName");
    const cityDesc = document.getElementById("cityFeaturedDesc");
    const cityExploreLink = document.getElementById("cityExploreLink");
    const thumbsContainer = document.getElementById("thumbsContainer");

    if (!data) return;

    if (thumbsContainer) {
      if (data.thumbs && data.thumbs.length > 0) {
        thumbsContainer.innerHTML = "";
        data.thumbs.forEach((thumb) => {
          const thumbHTML = `
                    <div class="city-thumb">
                        <img src="${thumb.img}" alt="${thumb.label}" loading="lazy" />
                        <div class="city-thumb-info">
                            <div class="city-thumb-label">${thumb.label}</div>
                            <p class="city-thumb-desc">${thumb.info || ""}</p> 
                        </div>
                    </div>
                `;
          thumbsContainer.insertAdjacentHTML("beforeend", thumbHTML);
        });
      }
    }

    if (cityImg && cityName && cityDesc) {
      cityImg.style.opacity = "0";
      setTimeout(() => {
        cityImg.src = data.img;
        try {
          cityName.textContent = cityNameFor(key, data.name);
          cityDesc.textContent = cityDescFor(key, data.desc);
        } catch (e) {
          cityName.textContent = data.name;
          cityDesc.textContent = data.desc;
        }
        cityImg.style.opacity = "1";
      }, 250);
    }

    if (cityExploreLink && data.exploreSlug) {
      cityExploreLink.setAttribute(
        "href",
        "tour-detail.html?place=" + encodeURIComponent(data.exploreSlug),
      );
    }
  }

  if (cityTabs.length) {
    cityTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        cityTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        applyCityTab(tab.dataset.city);
      });
    });

    applyCityTab("cairo");
    document.addEventListener("egyptia-lang-applied", () => {
      const active = document.querySelector(".city-tab.active");
      if (active) applyCityTab(active.dataset.city);
    });
  }

  /* ── Review bars animation ────────────────────────── */
  const reviewBars = document.querySelectorAll(".review-bar-fill");
  if (reviewBars.length) {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const bar = entry.target;
            bar.style.width = bar.dataset.width;
            barObserver.unobserve(bar);
          }
        });
      },
      { threshold: 0.5 },
    );
    reviewBars.forEach((bar) => barObserver.observe(bar));
  }

  /* ── Date picker min date ─────────────────────────── */
  const dateInput = document.querySelector('input[type="date"]');
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  /* ── Universal Image Lightbox ────────────────────────── */
  // Create styles to show images are clickable
  const lightboxStyles = document.createElement("style");
  lightboxStyles.textContent = `
    .feature-card, .dest-card, .cat-card, .top-dest-card, .city-thumb, .city-featured, .gallery-item, .process-step { cursor: pointer; }
    img { cursor: pointer; }
    .navbar img, .footer img, .nav-logo img, .hero-bg, .hero-img, .mobile-menu img { cursor: default; }
  `;
  document.head.appendChild(lightboxStyles);

  document.body.addEventListener("click", (e) => {
    const target = e.target;
    const card = target.closest(
      ".feature-card, .dest-card, .cat-card, .top-dest-card, .city-thumb, .city-featured, .gallery-item",
    );

    let img = null;
    let infoTitle = "";
    let infoDesc = "";

    if (card) {
      img = card.querySelector("img");
      if (!img) return;

      if (card.classList.contains("city-thumb")) {
        infoTitle =
          card.querySelector(".city-thumb-label")?.textContent || img.alt;
        infoDesc = card.querySelector(".city-thumb-desc")?.textContent || "";
      } else if (card.classList.contains("city-featured")) {
        infoTitle =
          document.getElementById("cityFeaturedName")?.textContent || img.alt;
        infoDesc =
          document.getElementById("cityFeaturedDesc")?.textContent || "";
      } else {
        infoTitle =
          card.querySelector("h3, .dest-card-title, .cat-card-title")
            ?.textContent || img.alt;
        infoDesc =
          card.querySelector("p, .dest-card-sub, .cat-card-sub")?.textContent ||
          "";
      }
    } else if (target.tagName.toLowerCase() === "img") {
      img = target;
      infoTitle = img.alt || "Egyptia";
    }

    if (img) {
      if (img.closest(".navbar") || img.closest(".footer")) return;

      e.preventDefault();
      const urlParams = new URLSearchParams();

      let srcPath = img.src;
      if (srcPath.includes("images/")) {
        srcPath = srcPath.substring(srcPath.lastIndexOf("images/"));
      }

      urlParams.set("img", srcPath);
      urlParams.set("title", infoTitle);
      urlParams.set("desc", infoDesc);

      window.location.href = `image-detail.html?${urlParams.toString()}`;
    }
  });

  /* ── Counter animation ────────────────────────────── */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count);
          let start = 0;
          const step = target / 60;
          const timer = setInterval(() => {
            start += step;
            el.textContent = Math.min(
              Math.round(start),
              target,
            ).toLocaleString();
            if (start >= target) clearInterval(timer);
          }, 16);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((el) => countObserver.observe(el));
  }
});
const modal = document.getElementById("videoModal");
const openBtn = document.getElementById("openVideo");
const closeBtn = document.getElementById("closeModal");

if (modal && openBtn && closeBtn) {
  openBtn.onclick = () => (modal.style.display = "flex");
  closeBtn.onclick = () => (modal.style.display = "none");

  window.onclick = (e) => {
    if (e.target === modal) modal.style.display = "none";
  };
}

/* ── Chatbot Widget Initialization ───────────────────────── */
function initChatbot() {
  // 1. Create Floating Action Button (FAB)
  const fab = document.createElement("div");
  fab.className = "chatbot-fab";
  fab.innerHTML = '<i class="fa-solid fa-robot"></i>';
  document.body.appendChild(fab);

  // 2. Create Chat Window
  const chatWindow = document.createElement("div");
  chatWindow.className = "chatbot-window";
  chatWindow.innerHTML = `
        <div class="chatbot-header">
            <div class="chatbot-header-info">
                <div class="chatbot-header-icon"><i class="fa-solid fa-robot"></i></div>
                <div class="chatbot-header-text">
                    <div class="chatbot-header-title">EGYPTia Assistant</div>
                    <div class="chatbot-header-status">Online</div>
                </div>
            </div>
            <div class="chatbot-close"><i class="fa-solid fa-times"></i></div>
        </div>
        <div class="chatbot-body" id="chatbotBody">
            <div class="chat-bubble bot">
                Hello! I am your EGYPTia travel assistant. How can I help you plan your ancient adventure today?
                <span class="chatbot-time">Now</span>
            </div>
            <div class="chatbot-typing" id="chatbotTyping">
                <div class="chatbot-dot"></div>
                <div class="chatbot-dot"></div>
                <div class="chatbot-dot"></div>
            </div>
        </div>
        <div class="chatbot-input-area">
            <input type="text" class="chatbot-input" id="chatbotInput" placeholder="Ask about destinations, tours, pricing..." />
            <div class="chatbot-send" id="chatbotSend"><i class="fa-solid fa-paper-plane"></i></div>
        </div>
    `;
  document.body.appendChild(chatWindow);

  // 3. Logic Elements
  const closeBtnInner = chatWindow.querySelector(".chatbot-close");
  const inputField = chatWindow.querySelector("#chatbotInput");
  const sendBtn = chatWindow.querySelector("#chatbotSend");
  const chatBody = chatWindow.querySelector("#chatbotBody");
  const typingIndicator = chatWindow.querySelector("#chatbotTyping");

  // 4. Toggle Window
  fab.addEventListener("click", () => {
    chatWindow.classList.add("open");
    fab.style.transform = "scale(0)";
    setTimeout(() => inputField.focus(), 300);
  });

  closeBtnInner.addEventListener("click", () => {
    chatWindow.classList.remove("open");
    fab.style.transform = "";
  });

  // 5. Message Handling
  function appendMessage(text, sender) {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${sender}`;
    bubble.innerHTML = `${text} <span class="chatbot-time">${time}</span>`;

    // Insert before typing indicator
    chatBody.insertBefore(bubble, typingIndicator);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  async function processResponse(userText) {
    typingIndicator.classList.add("active");
    chatBody.scrollTop = chatBody.scrollHeight;

    try {
      const response = await fetch(
        "https://mahmoudegeg-egyptia-chat-bot-ai.hf.space/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: userText }),
        },
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      // HF Space typically returns an array, but we'll try to be safe
      let botReply = "I'm experiencing some difficulties. Please try again.";
      if (Array.isArray(data) && data.length > 0) {
        botReply = data[0]; // For array response
      } else if (data.reply) {
        botReply = data.reply; // If backend object format
      } else if (typeof data === "string") {
        botReply = data; // If raw string
      }

      typingIndicator.classList.remove("active");
      appendMessage(botReply, "bot");
    } catch (error) {
      console.error("Chatbot API Error:", error);
      typingIndicator.classList.remove("active");
      appendMessage(
        "I'm currently unable to connect to the server. Please try again later.",
        "bot",
      );
    }
  }

  function sendMessage() {
    const text = inputField.value.trim();
    if (!text) return;

    appendMessage(text, "user");
    inputField.value = "";
    processResponse(text);
  }

  sendBtn.addEventListener("click", sendMessage);
  inputField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

// Initialize when DOM is completely ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initChatbot);
} else {
  initChatbot();
}
