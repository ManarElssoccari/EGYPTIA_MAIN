/* Google & Facebook sign-in — merges /api/public/config with google-auth-public.js fallback */
(function () {
    function apiOrigin() {
        return String(window.API_ORIGIN || "").replace(/\/$/, "");
    }

    function apiAuth() {
        return apiOrigin() + "/api/auth";
    }

    function apiPublic() {
        return apiOrigin() + "/api/public/config";
    }

    function showAuthMessage(form, message, isError) {
        if (!form) return;
        var msgEl = form.querySelector(".auth-message");
        if (!msgEl) {
            msgEl = document.createElement("p");
            form.appendChild(msgEl);
        }
        msgEl.textContent = message;
        msgEl.className = "auth-message " + (isError ? "auth-message--error" : "auth-message--success");
    }

    function finishLogin(data, form) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("userId", String(data.id));
        localStorage.setItem("userEmail", data.email);
        localStorage.setItem("userRole", data.role || "user");
        localStorage.setItem("userName", data.name || "");

        function safeNext() {
            try {
                var p = new URLSearchParams(window.location.search);
                var next = String(p.get("next") || "");
                if (!next) return "";
                if (next.startsWith("/") || next.startsWith("./") || /^[a-zA-Z0-9_\-./?=&%]+$/.test(next)) {
                    return next;
                }
            } catch (_) {}
            return "";
        }

        if (data.role === "admin") {
            showAuthMessage(form, "Administrator account — opening control panel…", false);
            setTimeout(function () {
                window.location.href = "/admin/index.html";
            }, 800);
        } else {
            showAuthMessage(form, "Welcome! Loading your bookings…", false);
            setTimeout(function () {
                var next = safeNext();
                window.location.href = next || "my-bookings.html";
            }, 700);
        }
    }

    function postJson(url, body) {
        return fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            mode: "cors",
        })
            .then(function (res) {
                return res
                    .json()
                    .then(function (data) {
                        return { res: res, data: data };
                    })
                    .catch(function () {
                        return { res: res, data: { message: "Bad response from server" } };
                    });
            })
            .catch(function (err) {
                return {
                    res: { ok: false, status: 0 },
                    data: {
                        message:
                            (err && err.message) ||
                            "Cannot reach the API. Check that the backend is running and EGYPTIA_API_ORIGIN matches its port.",
                    },
                };
            });
    }

    function ensureGoogleScript() {
        var existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
        if (existing) return;
        var s = document.createElement("script");
        s.async = true;
        s.defer = true;
        s.src = "https://accounts.google.com/gsi/client";
        document.head.appendChild(s);
    }

    function waitGoogle(cb, attempts) {
        attempts = attempts || 0;
        if (window.google && google.accounts && google.accounts.id) {
            cb(null);
            return;
        }
        if (attempts === 0) ensureGoogleScript();
        if (attempts > 120) {
            cb(new Error("Google SDK timeout"));
            return;
        }
        setTimeout(function () {
            waitGoogle(cb, attempts + 1);
        }, 50);
    }

    function T(key, fallback) {
        if (window.EGYPTIA_T) return window.EGYPTIA_T(key, fallback);
        return fallback != null ? fallback : "";
    }

    function facebookSdkLocale() {
        return document.documentElement.lang === "ar" ? "ar_AR" : "en_US";
    }

    function loadFacebookSdk(appId) {
        if (!appId) return;
        window.fbAsyncInit = function () {
            if (!window.FB) return;
            FB.init({
                appId: appId,
                cookie: true,
                xfbml: false,
                version: "v21.0",
            });
        };
        if (document.getElementById("facebook-jssdk")) {
            if (window.FB) {
                window.fbAsyncInit();
            }
            return;
        }
        var s = document.createElement("script");
        s.id = "facebook-jssdk";
        s.async = true;
        s.defer = true;
        s.crossOrigin = "anonymous";
        s.src = "https://connect.facebook.net/" + facebookSdkLocale() + "/sdk.js";
        document.body.appendChild(s);
    }

    function waitFacebook(cb, attempts) {
        attempts = attempts || 0;
        if (window.FB && typeof window.FB.login === "function") {
            cb(null);
            return;
        }
        if (attempts > 140) {
            cb(new Error("Facebook SDK timeout"));
            return;
        }
        setTimeout(function () {
            waitFacebook(cb, attempts + 1);
        }, 50);
    }

    function resolveGoogleClientId(cfg) {
        var fromApi = String((cfg && cfg.googleClientId) || "").trim();
        var fromPage = String(
            (typeof window.__EGYPTIA_GOOGLE_CLIENT_ID__ === "string" && window.__EGYPTIA_GOOGLE_CLIENT_ID__) || ""
        ).trim();
        return fromApi || fromPage;
    }

    function resolveFacebookAppId(cfg) {
        var fromApi = String((cfg && cfg.facebookAppId) || "").trim();
        var fromPage = String(
            (typeof window.__EGYPTIA_FACEBOOK_APP_ID__ === "string" && window.__EGYPTIA_FACEBOOK_APP_ID__) || ""
        ).trim();
        return fromApi || fromPage;
    }

    document.addEventListener("DOMContentLoaded", function () {
        var form = document.getElementById("loginForm") || document.getElementById("signupForm");
        var googleHost = document.getElementById("googleSignInButton");
        var fbBtn = document.getElementById("facebookSignInButton");
        var lastPublicCfg = {};
        var earlyFbApp = resolveFacebookAppId({});
        if (earlyFbApp) {
            loadFacebookSdk(earlyFbApp);
        }

        if (fbBtn) {
            fbBtn.addEventListener("click", function () {
                var app = resolveFacebookAppId(lastPublicCfg);
                if (!app) {
                    showAuthMessage(
                        form,
                        T(
                            "auth.fb_not_configured",
                            "Facebook sign-in is not configured. Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to the server .env and restart the API."
                        ),
                        true
                    );
                    return;
                }
                waitFacebook(function (err) {
                    if (err || !window.FB) {
                        showAuthMessage(
                            form,
                            T(
                                "auth.fb_sdk_timeout",
                                "Facebook could not load. Check your network or try disabling ad blockers."
                            ),
                            true
                        );
                        return;
                    }
                    FB.login(
                        function (response) {
                            if (!response.authResponse) {
                                showAuthMessage(form, T("auth.fb_cancelled", "Facebook login was cancelled."), true);
                                return;
                            }
                            postJson(apiAuth() + "/facebook", {
                                accessToken: response.authResponse.accessToken,
                            })
                                .then(function (out) {
                                    if (!out.res.ok) {
                                        showAuthMessage(
                                            form,
                                            out.data.message || "Facebook sign-in failed",
                                            true
                                        );
                                        return;
                                    }
                                    finishLogin(out.data, form);
                                })
                                .catch(function () {
                                    showAuthMessage(form, "Facebook sign-in request failed.", true);
                                });
                        },
                        { scope: "email,public_profile" }
                    );
                });
            });
        }

        function startSocialAuth(cfg) {
            cfg = cfg || {};
            lastPublicCfg = cfg;
            var gid = resolveGoogleClientId(cfg);
            var fid = resolveFacebookAppId(cfg);
            var API_AUTH = apiAuth();

            if (gid && googleHost) {
                waitGoogle(function (err) {
                    if (err || !window.google || !google.accounts || !google.accounts.id) {
                        googleHost.innerHTML =
                            '<p class="small text-muted" style="margin:0;">Could not load Google sign-in.</p>';
                        return;
                    }
                    google.accounts.id.initialize({
                        client_id: gid,
                        callback: function (resp) {
                            if (!resp || !resp.credential) return;
                            postJson(API_AUTH + "/google", { credential: resp.credential })
                                .then(function (out) {
                                    if (!out.res.ok) {
                                        showAuthMessage(form, out.data.message || "Google sign-in failed", true);
                                        return;
                                    }
                                    finishLogin(out.data, form);
                                })
                                .catch(function () {
                                    showAuthMessage(form, "Google sign-in request failed.", true);
                                });
                        },
                    });
                    google.accounts.id.renderButton(googleHost, {
                        theme: "outline",
                        size: "large",
                        width: 320,
                        text: "continue_with",
                        locale: document.documentElement.lang === "ar" ? "ar" : "en",
                    });
                    if (!window.__EGYPTIA_GOOGLE_ORIGIN_HINT__) {
                        window.__EGYPTIA_GOOGLE_ORIGIN_HINT__ = true;
                        try {
                            var o = window.location.origin;
                            console.info(
                                "[EGYPTIA] Google Sign-In: if you see origin_mismatch, add this exact URL under Authorized JavaScript origins in Google Cloud Console:",
                                o
                            );
                        } catch (_) {}
                    }
                });
            } else if (googleHost) {
                googleHost.innerHTML =
                    '<p class="small text-muted" style="margin:0;">Google sign-in unavailable (set GOOGLE_CLIENT_ID on the server or google-auth-public.js).</p>';
            }

            if (fid) {
                loadFacebookSdk(fid);
            }
        }

        fetch(apiPublic())
            .then(function (r) {
                if (!r.ok) return {};
                return r.json().catch(function () {
                    return {};
                });
            })
            .then(function (cfg) {
                startSocialAuth(cfg || {});
            })
            .catch(function () {
                startSocialAuth({});
            });
    });
})();
