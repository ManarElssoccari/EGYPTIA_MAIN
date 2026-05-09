/**
 * Arabic / English UI. localStorage "egyptia_lang" = "en" | "ar". Merges locales/{lang}.json + locales/extensions-{lang}.json.
 */
(function () {
    var STORAGE_KEY = "egyptia_lang";

    window.EGYPTIA_T = function (key, fallback) {
        var d = window.__EGYPTIA_I18N__ && window.__EGYPTIA_I18N__.dict;
        if (d && Object.prototype.hasOwnProperty.call(d, key) && d[key] !== null && d[key] !== "") {
            return d[key];
        }
        return fallback != null ? fallback : "";
    };

    function currentLang() {
        try {
            var s = localStorage.getItem(STORAGE_KEY);
            if (s === "ar" || s === "en") return s;
        } catch (_) {}
        return "en";
    }

    function applyDict(dict, langCode) {
        var lc = langCode || currentLang();
        window.__EGYPTIA_I18N__ = {
            lang: lc,
            dict: dict,
            t: function (k) {
                return dict[k] != null ? dict[k] : "";
            },
        };

        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            var k = el.getAttribute("data-i18n");
            if (k && dict[k] != null) {
                el.textContent = dict[k];
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-placeholder");
            if (k && dict[k] != null) {
                el.setAttribute("placeholder", dict[k]);
            }
        });

        document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-html");
            if (k && dict[k] != null) {
                el.innerHTML = dict[k];
            }
        });

        document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-aria-label");
            if (k && dict[k] != null) {
                el.setAttribute("aria-label", dict[k]);
            }
        });

        document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-title");
            if (k && dict[k] != null) {
                el.setAttribute("title", dict[k]);
            }
        });

        document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-alt");
            if (k && dict[k] != null) {
                el.setAttribute("alt", dict[k]);
            }
        });

        var titleKey =
            (document.body && document.body.getAttribute("data-i18n-page-title")) ||
            document.documentElement.getAttribute("data-i18n-page-title");
        if (titleKey && dict[titleKey]) {
            document.title = dict[titleKey];
        }

        document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var v = btn.getAttribute("data-set-lang");
                if (v === "ar" || v === "en") {
                    try {
                        localStorage.setItem(STORAGE_KEY, v);
                    } catch (_) {}
                    location.reload();
                }
            });
        });

        window.dispatchEvent(new CustomEvent("egyptia-lang-applied", { detail: { lang: lc, dict: dict } }));
    }

    document.addEventListener("DOMContentLoaded", function () {
        var lang = currentLang();
        document.documentElement.lang = lang;
        document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

        var prefix = typeof window.__EGYPTIA_LOCALE_PREFIX__ === "string" ? window.__EGYPTIA_LOCALE_PREFIX__ : "";
        var baseUrl = prefix + "locales/" + lang + ".json";
        var extUrl = prefix + "locales/extensions-" + lang + ".json";

        Promise.all([
            fetch(baseUrl).then(function (r) {
                if (!r.ok) throw new Error("locale");
                return r.json();
            }),
            fetch(extUrl).then(function (r) {
                return r.ok ? r.json() : {};
            }),
        ])
            .then(function (parts) {
                var merged = Object.assign({}, parts[0], parts[1]);
                applyDict(merged, lang);
            })
            .catch(function () {
                window.__EGYPTIA_I18N__ = { lang: "en", dict: {}, t: function () { return ""; } };
                window.dispatchEvent(new CustomEvent("egyptia-lang-applied", { detail: { lang: "en", dict: {} } }));
            });
    });
})();
