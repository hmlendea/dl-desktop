const { app, BrowserWindow, dialog, session } = require("electron");
const path = require("path");
const fs = require("fs");
const allowedNavigationOrigins = new Set([
    "https://duolingo.com",
    "https://www.duolingo.com",
    "https://auth.duolingo.com",
]);
const microphoneConsents = new WeakMap();
const abortedLoadErrorCode = -3;
const loadErrorPageUrl = `data:text/html;charset=utf-8,${encodeURIComponent(`
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unable to load DL Desktop</title>
<style>
    body { align-items: center; background: #f4f5f2; color: #20231f; display: flex; font: 16px sans-serif; justify-content: center; margin: 0; min-height: 100vh; }
    main { max-width: 32rem; padding: 2rem; text-align: center; }
    a { background: #58a700; border-radius: 4px; color: white; display: inline-block; margin-top: 1rem; padding: 0.75rem 1.25rem; text-decoration: none; }
</style>
<main>
    <h1>Unable to load DL Desktop</h1>
    <p>Check your internet connection, then try again.</p>
    <a href="https://duolingo.com">Try again</a>
</main>
</html>
`)}`;

// Tracking and ad domains to block
const blockedHosts = [
    // Ads
    "doubleclick.net",
    "googleadservices.com",
    "googlesyndication.com",
    "adnxs.com",
    "amazon-adsystem.com",
    "advertising.com",
    "criteo.com",
    "taboola.com",
    "outbrain.com",
    // Analytics / telemetry
    "google-analytics.com",
    "googletagmanager.com",
    "googletagservices.com",
    "amplitude.com",
    "mixpanel.com",
    "segment.com",
    "segmentapis.com",
    "heapanalytics.com",
    "heap.io",
    "hotjar.com",
    "fullstory.com",
    "logrocket.com",
    "bugsnag.com",
    "sentry-cdn.com",
    // Tracking pixels
    "connect.facebook.net",
    "ads.twitter.com",
    "analytics.tiktok.com",
    "sc-static.net",
    // Attribution
    "branch.io",
    "app.link",
    "adjust.com",
    "appsflyer.com",
    "branchmetrics.io",
];

const blockedPaths = [
    { host: "facebook.com", pathnamePrefix: "/tr/" },
];

// Tracking query parameters to strip from URLs
const trackingParams = [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "fbclid", "gclid", "gclsrc", "dclid", "msclkid",
    "mc_eid", "mc_cid",
    "_branch_match_id", "_branch_referrer",
];
const defaultWindowConfiguration = {
    width: 1280,
    height: 800,
    zoomFactor: 1,
};
const safeRedirectMethods = new Set(["GET", "HEAD"]);
const redirectableProtocols = new Set(["http:", "https:"]);

function installPrivacyHooks() {
    // Block trackers and ads
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
        let parsedUrl;
        try {
            parsedUrl = new URL(details.url);
        } catch {
            callback({ cancel: false });
            return;
        }

        const hostname = parsedUrl.hostname.toLowerCase();
        const isBlockedHost = blockedHosts.some(
            (host) => hostname === host || hostname.endsWith(`.${host}`)
        );
        const isBlockedPath = blockedPaths.some(
            (rule) =>
                (hostname === rule.host || hostname.endsWith(`.${rule.host}`)) &&
                parsedUrl.pathname.startsWith(rule.pathnamePrefix)
        );
        if (isBlockedHost || isBlockedPath) {
            callback({ cancel: true });
            return;
        }

        if (
            !safeRedirectMethods.has(details.method) ||
            !redirectableProtocols.has(parsedUrl.protocol)
        ) {
            callback({ cancel: false });
            return;
        }

        // Strip tracking query parameters
        let stripped = false;
        for (const param of trackingParams) {
            if (parsedUrl.searchParams.has(param)) {
                parsedUrl.searchParams.delete(param);
                stripped = true;
            }
        }
        if (stripped) {
            callback({ redirectURL: parsedUrl.toString() });
            return;
        }

        callback({ cancel: false });
    });

    // Send Do-Not-Track and Global Privacy Control headers
    session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
        details.requestHeaders["DNT"] = "1";
        details.requestHeaders["Sec-GPC"] = "1";
        callback({ requestHeaders: details.requestHeaders });
    });
}

function getAllowedPermissionOrigin(webContents, requestingUrl, securityOrigin, isMainFrame) {
    if (!webContents || !isMainFrame) {
        return null;
    }

    try {
        const requestingOrigin = new URL(requestingUrl).origin;
        const currentOrigin = new URL(webContents.getURL()).origin;
        if (
            !allowedNavigationOrigins.has(requestingOrigin) ||
            requestingOrigin !== currentOrigin ||
            (securityOrigin && new URL(securityOrigin).origin !== requestingOrigin)
        ) {
            return null;
        }

        return requestingOrigin;
    } catch {
        return null;
    }
}

function hasMicrophoneConsent(webContents, origin) {
    return microphoneConsents.get(webContents)?.has(origin) === true;
}

function rememberMicrophoneConsent(webContents, origin) {
    let consentedOrigins = microphoneConsents.get(webContents);
    if (!consentedOrigins) {
        consentedOrigins = new Set();
        microphoneConsents.set(webContents, consentedOrigins);
    }

    consentedOrigins.add(origin);
}

function installPermissionHandlers() {
    const defaultSession = session.defaultSession;

    defaultSession.setPermissionCheckHandler((webContents, permission, requestingOrigin, details) => {
        if (permission !== "media" || details.mediaType !== "audio") {
            return false;
        }

        const origin = getAllowedPermissionOrigin(
            webContents,
            requestingOrigin,
            details.securityOrigin,
            details.isMainFrame
        );
        if (!origin) {
            return false;
        }

        if (
            details.requestingUrl &&
            getAllowedPermissionOrigin(
                webContents,
                details.requestingUrl,
                details.securityOrigin,
                details.isMainFrame
            ) !== origin
        ) {
            return false;
        }

        return hasMicrophoneConsent(webContents, origin);
    });

    defaultSession.setPermissionRequestHandler(async (webContents, permission, callback, details) => {
        const isAudioOnlyRequest =
            permission === "media" &&
            Array.isArray(details.mediaTypes) &&
            details.mediaTypes.length === 1 &&
            details.mediaTypes[0] === "audio";
        const origin = getAllowedPermissionOrigin(
            webContents,
            details.requestingUrl,
            details.securityOrigin,
            details.isMainFrame
        );
        if (!isAudioOnlyRequest || !origin) {
            callback(false);
            return;
        }

        if (hasMicrophoneConsent(webContents, origin)) {
            callback(true);
            return;
        }

        try {
            const messageBoxOptions = {
                type: "question",
                title: "Microphone access",
                message: `Allow ${origin} to use the microphone for speaking exercises?`,
                buttons: ["Allow", "Deny"],
                defaultId: 1,
                cancelId: 1,
            };
            const parentWindow = BrowserWindow.fromWebContents(webContents);
            const result = parentWindow
                ? await dialog.showMessageBox(parentWindow, messageBoxOptions)
                : await dialog.showMessageBox(messageBoxOptions);
            const isGranted = result.response === 0;
            if (isGranted) {
                rememberMicrophoneConsent(webContents, origin);
            }

            callback(isGranted);
        } catch {
            callback(false);
        }
    });
}

function isAllowedNavigation(url) {
    try {
        const parsedUrl = new URL(url);
        return allowedNavigationOrigins.has(parsedUrl.origin);
    } catch {
        return false;
    }
}

function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidWindowConfigurationValue(key, value) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
        return false;
    }

    return key === "zoomFactor" || Number.isInteger(value);
}

// Reads the window configuration from Chromium's Preferences file, writing the
// default values in place of missing or invalid ones. This must run before the
// app is ready, so that Chromium loads (and keeps) the values written here.
function loadWindowConfiguration() {
    const preferencesPath = path.join(app.getPath("userData"), "Preferences");
    let preferences = {};
    try {
        preferences = JSON.parse(fs.readFileSync(preferencesPath, "utf8"));
    } catch (error) {
        if (error.code !== "ENOENT") {
            // Leave an unreadable or malformed file to Chromium and use the defaults
            return { ...defaultWindowConfiguration };
        }
    }

    if (!isPlainObject(preferences)) {
        return { ...defaultWindowConfiguration };
    }

    const storedConfiguration = isPlainObject(preferences.window) ? preferences.window : {};
    const configuration = {};
    for (const [key, defaultValue] of Object.entries(defaultWindowConfiguration)) {
        const value = storedConfiguration[key];
        configuration[key] = isValidWindowConfigurationValue(key, value) ? value : defaultValue;
    }

    const isUpToDate = Object.keys(configuration).every(
        (key) => storedConfiguration[key] === configuration[key]
    );
    if (!isUpToDate) {
        try {
            fs.mkdirSync(path.dirname(preferencesPath), { recursive: true });
            fs.writeFileSync(
                preferencesPath,
                JSON.stringify({ ...preferences, window: { ...storedConfiguration, ...configuration } })
            );
        } catch {
            // The configuration still applies when the file cannot be written
        }
    }

    return configuration;
}

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: windowConfiguration.width,
        height: windowConfiguration.height,
        icon: app.isPackaged
            ? path.join(process.resourcesPath, "icon.png")
            : path.join(__dirname, "..", "icon.png"),
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            webviewTag: false,
            zoomFactor: windowConfiguration.zoomFactor,
        },
    });
    let isShowingLoadError = false;

    const showLoadError = () => {
        if (isShowingLoadError || mainWindow.isDestroyed()) {
            return;
        }

        isShowingLoadError = true;
        mainWindow.loadURL(loadErrorPageUrl).catch(() => {});
    };

    mainWindow.webContents.on("will-navigate", (event, url) => {
        if (!isAllowedNavigation(url)) {
            event.preventDefault();
            return;
        }

        if (isShowingLoadError) {
            isShowingLoadError = false;
        }
    });
    mainWindow.webContents.on("will-redirect", (event, url) => {
        if (!isAllowedNavigation(url)) {
            event.preventDefault();
        }
    });
    mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    mainWindow.webContents.on("did-fail-load", (...failureDetails) => {
        const [, errorCode, , , isMainFrame] = failureDetails;
        if (isMainFrame && errorCode !== abortedLoadErrorCode) {
            showLoadError();
        }
    });
    mainWindow.webContents.on("render-process-gone", showLoadError);

    mainWindow.loadURL("https://duolingo.com").catch(showLoadError);
}

const windowConfiguration = loadWindowConfiguration();

app.whenReady().then(() => {
    installPrivacyHooks();
    installPermissionHandlers();
    createWindow();

    app.on("activate", function () {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("browser-window-created", function (e, window) {
    window.setMenu(null);
});

app.on("window-all-closed", function () {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
