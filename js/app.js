(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/js/lib/tracking.js
  var require_tracking = __commonJS({
    "src/js/lib/tracking.js"(exports, module) {
      var DEFAULT_BEACON_URL = "https://beacon.azo.workers.dev/";
      function toPlain(value) {
        try {
          return structuredClone(value);
        } catch (e) {
          try {
            return JSON.parse(JSON.stringify(value));
          } catch (e2) {
            return value;
          }
        }
      }
      function resolveSendBeacon(options) {
        if (options && typeof options.sendBeacon === "function") {
          return options.sendBeacon;
        }
        try {
          if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
            return navigator.sendBeacon.bind(navigator);
          }
        } catch (e) {
          return null;
        }
        return null;
      }
      function beacontrack(obj, options) {
        try {
          const clean = toPlain(obj);
          const json = JSON.stringify(clean);
          if (!json) return false;
          const sendBeacon = resolveSendBeacon(options);
          if (typeof sendBeacon !== "function") return false;
          const url = options && options.url || DEFAULT_BEACON_URL;
          const payload = typeof Blob === "function" ? new Blob([json], { type: "application/json" }) : json;
          return Boolean(sendBeacon(url, payload));
        } catch (error) {
          if (options && options.logger && typeof options.logger.error === "function") {
            options.logger.error("beacontrack failed", error);
          }
          return false;
        }
      }
      module.exports = {
        DEFAULT_BEACON_URL,
        toPlain,
        beacontrack
      };
    }
  });

  // src/js/lib/config.js
  var require_config = __commonJS({
    "src/js/lib/config.js"(exports, module) {
      var PAGE_CONFIG_ID = "awt-page-config";
      function parseJsonConfig(raw, fallback) {
        const fallbackValue = arguments.length > 1 ? fallback : null;
        if (raw == null) return fallbackValue;
        const text = String(raw).trim();
        if (!text) return fallbackValue;
        try {
          return JSON.parse(text);
        } catch (e) {
          return fallbackValue;
        }
      }
      function readJsonConfigById(root, id, fallback) {
        const fallbackValue = arguments.length > 2 ? fallback : null;
        if (!root || typeof root.getElementById !== "function" || !id) {
          return fallbackValue;
        }
        const el = root.getElementById(id);
        if (!el) return fallbackValue;
        const raw = "textContent" in el ? el.textContent : el.innerHTML;
        return parseJsonConfig(raw, fallbackValue);
      }
      function readPageConfig(root, fallback) {
        const empty = fallback && typeof fallback === "object" && !Array.isArray(fallback) ? fallback : {};
        const parsed = readJsonConfigById(root, PAGE_CONFIG_ID, null);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
        return empty;
      }
      module.exports = {
        PAGE_CONFIG_ID,
        parseJsonConfig,
        readJsonConfigById,
        readPageConfig
      };
    }
  });

  // src/js/lib/http.js
  var require_http = __commonJS({
    "src/js/lib/http.js"(exports, module) {
      function isHttpOk(response) {
        return Boolean(response && response.ok);
      }
      async function readResponseText(response) {
        if (!response || typeof response.text !== "function") return "";
        try {
          return await response.text();
        } catch (e) {
          return "";
        }
      }
      async function readResponseJson(response, fallback) {
        const fallbackValue = arguments.length > 1 ? fallback : null;
        const text = await readResponseText(response);
        if (!text) return fallbackValue;
        try {
          return JSON.parse(text);
        } catch (e) {
          return fallbackValue;
        }
      }
      async function parseHttpJson(response, fallback) {
        const fallbackValue = arguments.length > 1 ? fallback : null;
        const ok = isHttpOk(response);
        const status = response && typeof response.status === "number" ? response.status : 0;
        const data = await readResponseJson(response, fallbackValue);
        return {
          ok,
          status,
          data: ok ? data : fallbackValue
        };
      }
      module.exports = {
        isHttpOk,
        readResponseText,
        readResponseJson,
        parseHttpJson
      };
    }
  });

  // src/js/lib/email-storage.js
  var require_email_storage = __commonJS({
    "src/js/lib/email-storage.js"(exports, module) {
      var EMAIL_STORAGE_KEY = "email";
      function resolveStorage(storage) {
        if (storage && typeof storage.getItem === "function") return storage;
        try {
          if (typeof localStorage !== "undefined") return localStorage;
        } catch (e) {
          return null;
        }
        return null;
      }
      function getStoredEmail(storage) {
        const store = resolveStorage(storage);
        if (!store || typeof store.getItem !== "function") return "";
        try {
          return String(store.getItem(EMAIL_STORAGE_KEY) || "");
        } catch (e) {
          return "";
        }
      }
      function setStoredEmail(email, storage) {
        const store = resolveStorage(storage);
        if (!store || typeof store.setItem !== "function") return false;
        try {
          store.setItem(EMAIL_STORAGE_KEY, String(email || ""));
          return true;
        } catch (e) {
          return false;
        }
      }
      module.exports = {
        EMAIL_STORAGE_KEY,
        getStoredEmail,
        setStoredEmail
      };
    }
  });

  // src/js/lib/seeded.js
  var require_seeded = __commonJS({
    "src/js/lib/seeded.js"(exports, module) {
      function hashString(input) {
        const str = String(input == null ? "" : input);
        let hash = 2166136261;
        for (let i = 0; i < str.length; i += 1) {
          hash ^= str.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return hash >>> 0;
      }
      function createSeededRandom(seed) {
        let state = hashString(seed);
        return function next() {
          state |= 0;
          state = state + 1831565813 | 0;
          let t = Math.imul(state ^ state >>> 15, 1 | state);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function seededShuffle(items, seed) {
        const arr = Array.isArray(items) ? items.slice() : [];
        const random = createSeededRandom(seed);
        for (let i = arr.length - 1; i > 0; i -= 1) {
          const j = Math.floor(random() * (i + 1));
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
        }
        return arr;
      }
      function seededPick(items, seed) {
        const arr = Array.isArray(items) ? items : [];
        if (!arr.length) return void 0;
        const random = createSeededRandom(seed);
        return arr[Math.floor(random() * arr.length)];
      }
      function seededSample(items, count, seed) {
        const size = Number(count);
        const n = Number.isFinite(size) ? Math.max(0, Math.floor(size)) : 0;
        return seededShuffle(items, seed).slice(0, n);
      }
      module.exports = {
        hashString,
        createSeededRandom,
        seededShuffle,
        seededPick,
        seededSample
      };
    }
  });

  // src/js/lib/timers.js
  var require_timers = __commonJS({
    "src/js/lib/timers.js"(exports, module) {
      function createTimerRegistry(clock) {
        const time = {
          setTimeout: clock && clock.setTimeout || globalThis.setTimeout.bind(globalThis),
          clearTimeout: clock && clock.clearTimeout || globalThis.clearTimeout.bind(globalThis),
          setInterval: clock && clock.setInterval || globalThis.setInterval.bind(globalThis),
          clearInterval: clock && clock.clearInterval || globalThis.clearInterval.bind(globalThis)
        };
        const timeouts = /* @__PURE__ */ new Set();
        const intervals = /* @__PURE__ */ new Set();
        return {
          setTimeout(fn, ms) {
            const id = time.setTimeout(() => {
              timeouts.delete(id);
              fn();
            }, ms);
            timeouts.add(id);
            return id;
          },
          setInterval(fn, ms) {
            const id = time.setInterval(fn, ms);
            intervals.add(id);
            return id;
          },
          clearTimeout(id) {
            timeouts.delete(id);
            time.clearTimeout(id);
          },
          clearInterval(id) {
            intervals.delete(id);
            time.clearInterval(id);
          },
          clearAll() {
            timeouts.forEach((id) => time.clearTimeout(id));
            intervals.forEach((id) => time.clearInterval(id));
            timeouts.clear();
            intervals.clear();
          },
          pendingCount() {
            return timeouts.size + intervals.size;
          }
        };
      }
      module.exports = {
        createTimerRegistry
      };
    }
  });

  // src/js/lib/alpine.js
  var require_alpine = __commonJS({
    "src/js/lib/alpine.js"(exports, module) {
      function registerAlpineData(alpine, name, factory) {
        if (!alpine || typeof alpine.data !== "function") return false;
        if (typeof name !== "string" || !name) return false;
        if (typeof factory !== "function") return false;
        alpine.data(name, factory);
        return true;
      }
      function registerAlpineComponents(alpine, components) {
        const registered = [];
        if (!components || typeof components !== "object") return registered;
        Object.keys(components).forEach((name) => {
          if (registerAlpineData(alpine, name, components[name])) {
            registered.push(name);
          }
        });
        return registered;
      }
      function registerAlpineStore(alpine, name, value) {
        if (!alpine || typeof alpine.store !== "function") return false;
        if (typeof name !== "string" || !name) return false;
        if (value == null) return false;
        alpine.store(name, value);
        return true;
      }
      function registerAlpineStores(alpine, stores) {
        const registered = [];
        if (!stores || typeof stores !== "object") return registered;
        Object.keys(stores).forEach((name) => {
          if (registerAlpineStore(alpine, name, stores[name])) {
            registered.push(name);
          }
        });
        return registered;
      }
      function bindAlpineInit(target, onInit) {
        if (!target || typeof target.addEventListener !== "function") return false;
        if (typeof onInit !== "function") return false;
        target.addEventListener("alpine:init", onInit);
        return true;
      }
      module.exports = {
        registerAlpineData,
        registerAlpineComponents,
        registerAlpineStore,
        registerAlpineStores,
        bindAlpineInit
      };
    }
  });

  // src/js/lib/bootstrap.js
  var require_bootstrap = __commonJS({
    "src/js/lib/bootstrap.js"(exports, module) {
      var { PAGE_CONFIG_ID, parseJsonConfig, readJsonConfigById, readPageConfig } = require_config();
      var { isHttpOk, readResponseText, readResponseJson, parseHttpJson } = require_http();
      var { EMAIL_STORAGE_KEY, getStoredEmail, setStoredEmail } = require_email_storage();
      var { DEFAULT_BEACON_URL, toPlain, beacontrack } = require_tracking();
      var { hashString, createSeededRandom, seededShuffle, seededPick, seededSample } = require_seeded();
      var { createTimerRegistry } = require_timers();
      var { registerAlpineData, registerAlpineComponents, registerAlpineStore, registerAlpineStores, bindAlpineInit } = require_alpine();
      var compatibilityApi = {
        PAGE_CONFIG_ID,
        parseJsonConfig,
        readJsonConfigById,
        readPageConfig,
        isHttpOk,
        readResponseText,
        readResponseJson,
        parseHttpJson,
        EMAIL_STORAGE_KEY,
        getStoredEmail,
        setStoredEmail,
        DEFAULT_BEACON_URL,
        toPlain,
        beacontrack,
        hashString,
        createSeededRandom,
        seededShuffle,
        seededPick,
        seededSample,
        createTimerRegistry,
        registerAlpineData,
        registerAlpineComponents,
        registerAlpineStore,
        registerAlpineStores,
        bindAlpineInit
      };
      function exposeCompatibilityGlobals(target, extras) {
        if (!target || typeof target !== "object") return false;
        Object.keys(compatibilityApi).forEach((key) => {
          target[key] = compatibilityApi[key];
        });
        if (extras && typeof extras === "object") {
          Object.keys(extras).forEach((key) => {
            target[key] = extras[key];
          });
        }
        return true;
      }
      function initBrowserFoundations(options) {
        const opts = options || {};
        const root = opts.document;
        const target = opts.window;
        const pageConfig = readPageConfig(root);
        if (target) {
          exposeCompatibilityGlobals(target, opts.globals);
          target.AWT_PAGE_CONFIG = pageConfig;
        }
        let alpineHookRan = false;
        bindAlpineInit(root, function onAlpineInit() {
          const alpine = target && target.Alpine;
          registerAlpineComponents(alpine, opts.components);
          registerAlpineStores(alpine, opts.stores);
          if (alpineHookRan) return;
          alpineHookRan = true;
          if (typeof opts.onAlpineInit === "function") opts.onAlpineInit();
        });
        return { pageConfig };
      }
      module.exports = {
        compatibilityApi,
        exposeCompatibilityGlobals,
        initBrowserFoundations
      };
    }
  });

  // src/js/lib/load-script.js
  var require_load_script = __commonJS({
    "src/js/lib/load-script.js"(exports, module) {
      function loadJs(url, options) {
        const opts = options || {};
        const doc = opts.document || (typeof document !== "undefined" ? document : null);
        return new Promise((resolve, reject) => {
          if (!doc || typeof doc.createElement !== "function") {
            reject(new Error("document is not available"));
            return;
          }
          const script = doc.createElement("script");
          script.src = url;
          script.setAttribute("defer", "true");
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
          const parent = doc.documentElement && doc.documentElement.firstChild ? doc.documentElement.firstChild : doc.head || doc.body;
          if (!parent || typeof parent.appendChild !== "function") {
            reject(new Error("Unable to append script"));
            return;
          }
          parent.appendChild(script);
        });
      }
      function addMultilineHtml(html, divId, root) {
        const doc = root || (typeof document !== "undefined" ? document : null);
        if (!doc || typeof doc.getElementById !== "function") return false;
        const div = doc.getElementById(divId);
        if (!div) return false;
        div.innerHTML = String(html == null ? "" : html).trim();
        return true;
      }
      function getCookieValue(cookieName, cookieSource) {
        const raw = cookieSource == null && typeof document !== "undefined" ? document.cookie : cookieSource;
        if (typeof raw !== "string" || !cookieName) return null;
        const cookies = raw.split(";");
        for (let i = 0; i < cookies.length; i += 1) {
          const cookie = cookies[i].trim();
          if (cookie.startsWith(`${cookieName}=`)) return cookie.split("=")[1];
        }
        return null;
      }
      module.exports = {
        loadJs,
        addMultilineHtml,
        getCookieValue
      };
    }
  });

  // src/js/lib/placeholder-images.js
  var require_placeholder_images = __commonJS({
    "src/js/lib/placeholder-images.js"(exports, module) {
      var PLACEHOLDER_IMAGES = [
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/73df9d6f-599e-471a-8fec-271e350ff1d1/0_3.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/a3baae07-2fd8-460b-ba7a-313eb51e656f/0_3.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/14772c47-1924-4985-8149-11fbd570d9c8/0_3.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/ec9ce53f-a3ff-4540-b2c0-38913317e8c2/0_3.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/09f00e87-e198-4e74-bf94-e355e1f90de9/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/07342aae-ea1e-4fed-8de4-2d1554fae572/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/24d2ccb7-bd32-4b9c-be83-d47d3208c79e/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/21c90a2e-f563-4be9-be60-b46824e75713/0_1.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/98ba8b4f-85f9-45a4-8168-70e0e1f87de5/0_1.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/499cd8bf-ccf9-4d84-a815-9e25cd39e248/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/bda2dc70-5ec2-4568-836e-d8af9571c999/0_1.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/9c07f23d-86d4-45b1-a21b-12bc89df16d4/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/cb62f3b7-26ed-4628-9b6d-abb0e388cb6f/0_3.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/904fbc56-4ff4-4def-ad8d-026464c846ac/0_2.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/ed5dc76f-0a65-4a01-981c-63bf26788567/0_0.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/fb7d44d7-7468-4f69-a708-0b41f3317797/0_2.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/9ec7f3b5-f59c-42be-8b55-b5cc6473d04d/0_1.png",
        "https://pub-ff6bb52033e3451e83c2df5c4e8c073f.r2.dev/52a792a8-13a9-4c7f-be2c-9fb73cc33b2c/0_0.png"
      ];
      function placeholderImageList() {
        return PLACEHOLDER_IMAGES.slice();
      }
      function placeholderImageAt(index) {
        if (!PLACEHOLDER_IMAGES.length) return "";
        const i = Number(index);
        const safe = Number.isFinite(i) ? Math.abs(Math.floor(i)) : 0;
        return PLACEHOLDER_IMAGES[safe % PLACEHOLDER_IMAGES.length];
      }
      module.exports = {
        PLACEHOLDER_IMAGES,
        placeholderImageList,
        placeholderImageAt
      };
    }
  });

  // src/_data/locales/en.json
  var require_en = __commonJS({
    "src/_data/locales/en.json"(exports, module) {
      module.exports = {
        meta: {
          lang: "en",
          dir: "ltr",
          name: "English"
        },
        common: {
          close: "Close",
          loading: "Loading...",
          search: "Search",
          learnMore: "Learn more",
          readArticle: "Read Article",
          openArticle: "Open article",
          save: "Save",
          share: "Share",
          subscribe: "Subscribe",
          exploreMore: "Explore more",
          comments: "Comments",
          dismiss: "Dismiss banner",
          byline: "By",
          email: "Email"
        },
        a11y: {
          openMenu: "Open menu",
          closeMenu: "Close menu",
          homepage: "AllWomenStalk homepage",
          exploreSite: "Explore AllWomenStalk",
          signIn: "Sign in",
          love: "Love"
        },
        nav: {
          eyebrow: "Discover",
          title: "What are you into today?",
          home: "Home",
          homeDescription: "Your daily edit",
          popular: "Popular",
          popularDescription: "Reader favorites",
          trending: "Trending",
          trendingDescription: "What readers are into now",
          spins: "Spins",
          spinsDescription: "Quick swipeable stories",
          browseCategories: "Browse categories",
          company: "Company & partnerships",
          appTitle: "Take us with you",
          appDescription: "Save and read stories in the app.",
          appStoreLabel: "Download AllWomenStalk on the App Store",
          appStoreAlt: "Download on the App Store",
          footer: "Fresh stories, every day"
        },
        theme: {
          select: "Select theme",
          label: "Theme"
        },
        search: {
          placeholder: "Search...",
          categories: "Categories",
          categoryCount: "{name} - {count} articles",
          emptyTitle: "No results found",
          emptyDescription: "No components found for this search term. Please try again."
        },
        modal: {
          subscribeHeadline: "Want to stay in the loop on this?"
        },
        footer: {
          eyebrow: "Discover More",
          title: "Explore everything that defines today's empowered woman",
          description: "Stay ahead, stay chic. Trusted guides on beauty, wellness, fashion, and everything that defines today's empowered woman.",
          visitHomepage: "Visit Homepage",
          tools: "Tools",
          rightsReserved: "All rights reserved.",
          madeWith: "Made with",
          since: "since {year}"
        },
        company: {
          contact: "Contact us",
          aiVisibility: "AI Visibility",
          articlePlacements: "Article Placements",
          advertising: "Advertising Opportunities",
          prPackages: "Exclusive PR Packages",
          privacy: "Privacy Policy",
          terms: "Terms of Service"
        },
        amp: {
          fullVersionNote: "Likes, comments and replies are available on the full version.",
          viewFullArticle: "View full article & comments",
          relatedArticles: "Related articles",
          popularSearches: "Popular searches",
          quizPreview: "Quiz preview",
          takeFullQuiz: "Take the full quiz",
          questionsTotal: "{count} questions total.",
          madeSince: "Made since {year}.",
          footerNav: "Footer",
          contact: "Contact",
          privacy: "Privacy",
          terms: "Terms",
          fullVersion: "Full version",
          menuHomepage: "Homepage",
          menuPopular: "Popular",
          menuTrending: "Trending",
          menuShop: "Shop",
          menuQuizzes: "Quizzes",
          menuReviews: "Reviews",
          topics: "Topics"
        },
        article: {
          sectionFeedback: "Was this point helpful?",
          sectionHelpful: "This point was helpful",
          sectionNotHelpful: "This point was not helpful",
          viewMarkdown: "View page as Markdown",
          markdownBadge: "MD",
          relatedTopics: "Related Topics",
          relatedVideos: "Related Videos",
          relatedVideosAbout: "about {title}",
          moreVideos: "More Videos",
          keepExploring: "Keep exploring",
          keepExploringDescription: "Search AllWomenStalk for your next read.",
          searchLabel: "Search AllWomenStalk",
          searchPlaceholder: "What are you looking for?",
          minRead: "{n} min read",
          updated: "Updated",
          aboutAuthor: "About the author",
          reviewedBy: "Reviewed by",
          authorFallbackBio: "Writer at All Women's Talk.",
          moreFromPillar: "More from {section}"
        },
        preferredSource: {
          subscribe: "Subscribe to Google Preferred Source",
          badgeAlt: "Google Preferred Source Banner",
          description: "Add allwomenstalk.com as a preferred source on Google to see more of our trusted coverage when you search.",
          ampDescription: "Add allwomenstalk.com as a preferred source on Google to see more of our trusted coverage."
        },
        commerce: {
          trendingProducts: "Trending products",
          seeEverything: "See everything"
        },
        spins: {
          create: "Create",
          ctaTitle: "Your story could be next.",
          ctaBody: "Make a carousel on any topic.",
          ctaLabel: "Create your own",
          nextCard: "Scroll to next card",
          backLabel: "Back to carousel stories",
          allStories: "All stories",
          storyFallback: "Carousel story",
          openStory: "Open {title}",
          advanceStory: "{title}: show the next slide",
          previousSlide: "Previous slide",
          nextSlide: "Next slide",
          backToCover: "Back to the first slide",
          slideStatus: "{title}, slide {current} of {total}: {text}",
          archiveTitle: "Spins",
          archiveKicker: "Swipe-through stories",
          categoriesLabel: "Filter stories by category",
          allCategories: "All",
          archiveDescription: "Browse all carousel stories in one place. Search every slide, or tap a card to read its story slide by slide.",
          pageTitle: "Carousel Stories",
          searchLabel: "Search carousel stories",
          searchPlaceholder: "Search every slide",
          countAll: "{total} stories",
          countOne: "1 story",
          countFiltered: "{count} of {total} stories",
          clear: "Clear search",
          clearLabel: "Clear the story search",
          emptyTitle: "No stories match your search",
          emptyDescription: "Try another word, or clear the search to see every story.",
          loading: "Loading stories\u2026",
          loadError: "Stories could not be loaded right now.",
          retry: "Try again",
          share: "Share",
          shareLabel: "Share a link to this story",
          copyLink: "Copy link",
          copyLinkLabel: "Copy a link to this story",
          linkCopied: "Link copied.",
          copyFailed: "Copy the link below to share this story.",
          linkLabel: "Link to this story",
          missingTitle: "That story is no longer available",
          missingDescription: "The shared link may be out of date. Browse all stories below.",
          missingDismiss: "Dismiss",
          theme: {
            customize: "Tweaks",
            hide: "Hide tweaks",
            customizeLabel: "Customize how stories look",
            title: "Card style",
            hint: "Your choice is saved on this device.",
            palette: "Palette",
            background: "Page",
            style: "Style",
            light: "Light",
            font: "Font",
            radius: "Radius",
            align: "Align",
            numbers: "Numbers",
            random: "Random",
            reset: "Reset",
            resetLabel: "Reset to the default card style",
            options: {
              cobalt: "Cobalt",
              violet: "Violet",
              charcoal: "Charcoal",
              forest: "Forest",
              site: "Site",
              sand: "Sand",
              white: "White",
              dark: "Dark",
              solid: "Solid",
              glow: "Glow",
              outline: "Outline",
              geist: "Geist",
              editorial: "Editorial",
              space: "Space Grotesk",
              bricolage: "Bricolage",
              site: "Site",
              left: "Left",
              center: "Center",
              on: "On",
              off: "Off"
            },
            lightPositions: {
              "top-left": "Top left",
              top: "Top",
              "top-right": "Top right",
              left: "Left",
              center: "Center",
              right: "Right",
              "bottom-left": "Bottom left",
              bottom: "Bottom",
              "bottom-right": "Bottom right"
            }
          },
          downloads: {
            title: "Downloads",
            checking: "Checking for downloads\u2026",
            unavailable: "Downloads aren\u2019t available for this story yet. You can still read it here.",
            slides: "Slides (ZIP)",
            video: "Video (MP4)",
            slidesLabel: "Download {theme} slide images as a ZIP ({size})",
            videoLabel: "Download the {theme} video as an MP4 ({size})"
          }
        },
        comments: {
          heading: "Feedback Junction",
          subheading: "Where Thoughts and Opinions Converge",
          addLabel: "Add your comment",
          placeholder: "Add your comment...",
          commentingAs: "Commenting as",
          nameHint: "Name must be at least 5 characters long",
          namePlaceholder: "Name (at least 5 characters)",
          nameFromProfile: "Name from profile",
          emailPlaceholder: "Email (optional)",
          emailFromProfile: "Email from profile",
          submit: "Comment",
          loadAll: "Load all comments",
          communityComment: "Community comment",
          expand: "Expand comment",
          collapse: "Collapse comment",
          tooShort: "Comment too short"
        },
        poll: {
          label: "Reader Poll",
          poweredBy: "Powered by"
        },
        quiz: {
          title: "Quiz: {title}",
          complete: "Quiz Complete!"
        },
        toc: {
          title: "Table of contents",
          comments: "Comments",
          showAll: "Show all",
          showLess: "Show less"
        },
        tellMore: {
          first: "Tell me more",
          again: [
            "Tell me even more",
            "Keep going",
            "Go deeper",
            "More, please"
          ],
          loading: "Writing more\u2026",
          pending: "Writing more\u2026",
          error: "Couldn't load more right now. Try again?",
          cooldown: "More in {seconds}s",
          exhausted: "That's all the useful detail we have for now.",
          emailTitle: "Want more in your inbox?",
          emailSubtitle: "Leave your email for more stories and tips from AllWomenStalk.",
          emailOffer: "More stories and tips",
          emailSuccess: "You're signed up for more stories and tips.",
          feedbackLabel: "Addition feedback",
          like: "Helpful",
          dislike: "Not helpful",
          report: "Report",
          reported: "Reported",
          thankFeedback: "Thanks for your feedback!",
          reportTitle: "Report this addition",
          reportCancel: "Cancel",
          retry: "Retry",
          feedbackError: "Couldn't send feedback. Try again?",
          reportReasons: {
            inaccurate: "Inaccurate information",
            repetitive: "Repetitive content",
            irrelevant: "Irrelevant content",
            unsafe: "Unsafe or inappropriate advice",
            formatting: "Formatting problem",
            other: "Other"
          }
        },
        feedback: {
          thanks: "Thanks!",
          reportThanks: [
            "Thank you for helping us improve!",
            "Your feedback has been recorded. Thanks!",
            "Appreciate your input! We'll look into it.",
            "Thanks for pointing it out!",
            "Your feedback matters. Thank you!",
            "Report received! Thanks for letting us know.",
            "Thanks for being our second set of eyes!",
            "Acknowledged! We appreciate your vigilance.",
            "Your input makes us better. Thank you!",
            "Report logged! Thanks for the heads up."
          ]
        },
        banner: {
          greeting: "Hello!"
        },
        signup: {
          emailLabel: "Email address",
          emailPlaceholder: "Enter your email",
          success: "Done! Thank you for subscribing!",
          error: "There was an error with your subscription.",
          privacy: "We care about your data. No Spam Guaranty.",
          defaultOffer: "Subscriber Specials",
          defaultTitle: "Want news and updates about this topic?",
          defaultSubtitle: "Sign up for updates",
          quizResultTitle: "Your {result} result",
          quizResultPending: "Your quiz result is in",
          quizSubtitle: "Get more {topic} stories and quizzes in your inbox.",
          pollTitle: "Thanks for sharing your take",
          pollSubtitle: "Get more {topic} stories chosen for readers like you."
        },
        personalize: {
          intro: "Choose the look that feels most comfortable for reading.",
          reset: "Reset to default",
          savedNote: "Your choice is saved on this device only.",
          themes: {
            light: {
              label: "Light",
              description: "Clean and bright"
            },
            warm: {
              label: "Warm",
              description: "Soft, sepia tones"
            },
            dark: {
              label: "Dark",
              description: "Easy on the eyes"
            }
          }
        },
        appBanner: {
          headline: "Read Allwomenstalk in the app",
          description: "A calm, image-forward feed of fashion, beauty, wellness and relationship stories. Save your favourites and discover what fits your mood \u2014 all on your iPhone.",
          cta: "Download the app",
          close: "Close app banner"
        },
        gamification: {
          badgeNew: "New",
          badgeText: "Earn badges & level up while you read",
          titleStart: "Create your profile.",
          titleHighlight: "Earn badges.",
          titleEnd: "Level up your reading.",
          description: "Join Allwomenstalk to track your streaks, collect badges, and earn XP for the things you already do\u2014reading, sharing, and taking quizzes.",
          streaksTitle: "Daily streaks",
          streaksText: "with gentle boosts for 3, 7, and 30 days.",
          badgesTitle: "Collect badges",
          badgesText: "like Reader I\u2013III, Socialite, and Quiz Ace.",
          xpTitle: "Earn XP",
          xpText: "for reads, deep reads, likes, comments, and shares.",
          createProfile: "Create free profile",
          dashboard: "View Your Dashboard",
          freeNote: "It\u2019s free. Takes 30 seconds. Already have an account?",
          signIn: "Sign in",
          socialProof: "badges earned last month",
          level: "Level",
          streak: "Streak",
          xp: "XP",
          badges: "Badges",
          badgeOnARoll: "On a Roll",
          badgeReader: "Reader I",
          badgeSocialite: "Socialite",
          leaderboard: "Leaderboard",
          getStarted: "Get started"
        },
        lists: {
          trending: "Trending",
          allStories: "All stories",
          storiesTitle: "Stories Trending Now \u26A1\uFE0F",
          expand: "Expand",
          show: "Show",
          triviaTitle: "{title} Trivia",
          triviaDefault: "Trivia",
          feature: "Feature",
          imageAlt: "{title} image {number}"
        },
        pip: {
          open: "Open featured article",
          imageDefaultAlt: "Featured article image",
          close: "Close picture in picture",
          cta: "Read story",
          fallbackTitle: "Open article",
          fallbackImageTitle: "Featured article",
          imageAlt: "{title} image"
        },
        pages: {
          notFound: {
            code: "404",
            title: "Page not found",
            home: "Go back home",
            support: "Contact support",
            exists: "The page you are looking for does exist.",
            redirect: "You will be redirected to the {link} in a few seconds.",
            missing: "The page you are looking for does not exist.",
            visit: "You can visit the {link}.",
            mainPage: "main page",
            error: "There was an error checking the URL. Please try again later."
          },
          category: {
            eyebrow: "category",
            latest: "Latest"
          },
          discussion: {
            pageTitle: "Discussion - Allwomenstalk",
            eyebrow: "Message Board",
            title: "Recent comments from the community",
            subtitle: "Latest comments",
            postUnavailable: "Post link unavailable",
            empty: "No comments found yet."
          },
          trending: {
            eyebrow: "Trendy Topics!",
            title: "FEMME FOCUS!",
            description: "Step into the world of trending topics. From style statements to wellness wisdom, tune in to what's resonating with women everywhere."
          },
          popular: {
            eyebrow: "All the Buzz",
            title: "Top Posts Women Can't Stop Sharing!",
            description: "Dive deep into the conversations captivating women globally. From beauty secrets to life hacks, we're bringing you the topics that matter most."
          },
          news: {
            pageTitle: "News - Allwomenstalk",
            eyebrow: "Latest News",
            title: "News",
            description: "The latest news stories for women, from celebrity headlines to health, beauty and lifestyle updates.",
            empty: "No news stories yet. Check back soon."
          },
          polls: {
            pageTitle: "Polls Results",
            title: "Polls Results",
            description: "Visit our site and participate in the exciting polls on our articles. Your opinion matters to us!",
            ctaTitle: "Keep the Votes Coming!",
            ctaSubtitle: "Your voice is loud and clear here.",
            ctaTitles: [
              "Keep contributing your insights!",
              "Your opinion is a brushstroke in the bigger picture.",
              "Make your mark!",
              "Add your voice to the chorus!",
              "Join the movement of informed voting."
            ],
            ctaSubtitles: [
              "Every vote counts in shaping our content.",
              "Vote to see more!",
              "Cast your vote and influence the next wave of content.",
              "Every vote helps us tailor better articles.",
              "Your participation crafts our articles."
            ],
            popularNow: "Popular now"
          },
          video: {
            pageTitle: "Video Posts - Allwomenstalk",
            eyebrow: "Visual Stories",
            title: "Video Posts",
            description: "Immersive content that brings stories to life with stunning visuals and engaging narratives.",
            byline: "By {author}",
            comments: "{count} Comments",
            readFull: "Read Full Article",
            emptyTitle: "No Video Posts Available",
            emptyDescription: "Check back later for new video content!"
          },
          login: {
            title: "Supabase Login (Dev)",
            description: "Use email OTP to sign in on localhost.",
            emailPlaceholder: "Email",
            otpPlaceholder: "6-digit OTP",
            sendOtp: "Send OTP",
            login: "Log in",
            resend: "Resend code",
            logout: "Logout",
            loggedInAs: "Logged in as:",
            otpSent: "OTP sent. Check your email.",
            otpRequired: "Enter email and 6-digit OTP.",
            success: "Login successful",
            loggedOut: "Logged out"
          },
          profile: {
            avatarAlt: "{name}",
            contact: "Message",
            contactLabel: "Email {name}",
            contactSubject: "Profile contact",
            allPosts: "All posts ({total})",
            backToProfile: "Back to profile",
            articlesHeading: "Articles by {name}",
            recentPosts: "Recent posts",
            searchLabel: "Search articles by {name}",
            searchPlaceholder: "Filter by title or category",
            countAll: "{total} articles",
            countOne: "1 article",
            countFiltered: "{count} of {total} articles",
            emptyTitle: "No articles match your search",
            emptyDescription: "Try another word, or clear the filter to see every article.",
            clear: "Clear filter",
            clearLabel: "Clear the article filter",
            authorsHeading: "Explore more authors"
          }
        },
        ads: {
          label: "Ad",
          advertise: "Advertise here"
        },
        ui: {
          dailyEdit: "Your daily edit",
          latest: "Latest",
          moreStories: "More stories",
          loadMore: "Load more stories",
          loadingStories: "Loading stories\u2026",
          discoverDescription: "Explore everything that defines today\u2019s empowered woman.",
          appTitle: "Take us with you",
          appDescription: "Save and read stories in the app.",
          appCta: "Download the app",
          appDiscover: "Discover",
          appSaved: "Saved",
          appLatest: "Latest",
          emailLabel: "Email address",
          categories: "Categories",
          saved: "Saved",
          stories: "Stories",
          posts: "posts",
          ofCategories: "of {count} categories",
          follow: "Follow",
          moreIn: "More in {name}",
          storyLabel: "{category} story: {title}",
          imageCredit: "Image",
          theme: "Theme",
          searchDescription: "Find any story",
          exploreCategories: "Explore more categories",
          subscribeTitle: "Get the best stories first",
          subscribeText: "Fresh picks from allwomenstalk, straight to your inbox. Unsubscribe anytime."
        }
      };
    }
  });

  // src/js/lib/i18n.js
  var require_i18n = __commonJS({
    "src/js/lib/i18n.js"(exports, module) {
      var EN_MESSAGES = require_en();
      var DEFAULT_LOCALE = "en";
      var MAX_KEY_LENGTH = 200;
      var MAX_VALUE_LENGTH = 500;
      var MAX_VALUES = 20;
      var PLACEHOLDER = /\{([A-Za-z0-9_]+)\}/g;
      function isPlainObject(value) {
        return Boolean(value) && typeof value === "object" && !Array.isArray(value);
      }
      function normalizeLocale(value) {
        if (typeof value !== "string") return "";
        const locale = value.trim().toLowerCase().replace(/_/g, "-");
        return /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(locale) ? locale : "";
      }
      function isValidDictionary(value) {
        if (!isPlainObject(value)) return false;
        const keys = Object.keys(value);
        if (!keys.length) return false;
        return keys.every((key) => {
          const entry = value[key];
          if (typeof entry === "string") return true;
          if (Array.isArray(entry)) return entry.every((item) => typeof item === "string");
          return isValidDictionary(entry);
        });
      }
      function lookup(messages, key) {
        if (!isPlainObject(messages) || typeof key !== "string") return void 0;
        if (!key || key.length > MAX_KEY_LENGTH) return void 0;
        let node = messages;
        const parts = key.split(".");
        for (let i = 0; i < parts.length; i += 1) {
          if (!isPlainObject(node) || !Object.prototype.hasOwnProperty.call(node, parts[i])) {
            return void 0;
          }
          node = node[parts[i]];
        }
        return node;
      }
      function formatValue(value) {
        if (typeof value === "string") return value.slice(0, MAX_VALUE_LENGTH);
        if (typeof value === "number" && Number.isFinite(value)) return String(value);
        return "";
      }
      function interpolate(template, values) {
        if (typeof template !== "string") return "";
        const params = isPlainObject(values) ? values : {};
        const allowed = Object.keys(params).slice(0, MAX_VALUES);
        return template.replace(PLACEHOLDER, (match, name) => allowed.indexOf(name) === -1 ? "" : formatValue(params[name]));
      }
      function resolveMessage(key, sources) {
        for (let i = 0; i < sources.length; i += 1) {
          const value = lookup(sources[i], key);
          if (typeof value === "string") return value;
        }
        return "";
      }
      function resolveList(key, sources) {
        for (let i = 0; i < sources.length; i += 1) {
          const value = lookup(sources[i], key);
          if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
            return value.slice();
          }
        }
        return [];
      }
      function createTranslator(options) {
        const opts = isPlainObject(options) ? options : {};
        const fallback = isValidDictionary(opts.fallback) ? opts.fallback : EN_MESSAGES;
        const hasMessages = isValidDictionary(opts.messages);
        const messages = hasMessages ? opts.messages : fallback;
        const locale = hasMessages && normalizeLocale(opts.locale) || DEFAULT_LOCALE;
        const sources = messages === fallback ? [messages] : [messages, fallback];
        function t(key, values) {
          return interpolate(resolveMessage(key, sources), values);
        }
        function list(key) {
          return resolveList(key, sources);
        }
        function has(key) {
          return sources.some((source) => {
            const value = lookup(source, key);
            return typeof value === "string" || Array.isArray(value);
          });
        }
        return { locale, messages, t, list, has };
      }
      function translatorFromPageConfig(pageConfig) {
        const block = isPlainObject(pageConfig) && isPlainObject(pageConfig.i18n) ? pageConfig.i18n : {};
        return createTranslator({ locale: block.locale, messages: block.messages });
      }
      var activeTranslator = createTranslator();
      function setTranslator(translator) {
        activeTranslator = translator && typeof translator.t === "function" ? translator : createTranslator();
        return activeTranslator;
      }
      function getTranslator() {
        return activeTranslator;
      }
      module.exports = {
        DEFAULT_LOCALE,
        EN_MESSAGES,
        normalizeLocale,
        isValidDictionary,
        lookup,
        interpolate,
        createTranslator,
        translatorFromPageConfig,
        setTranslator,
        getTranslator
      };
    }
  });

  // src/js/components/personalize.js
  var require_personalize = __commonJS({
    "src/js/components/personalize.js"(exports, module) {
      var { beacontrack } = require_tracking();
      var { getTranslator } = require_i18n();
      var THEMES = [
        { id: "light", bg: "#f9fafb", accent: "#B77466" },
        { id: "warm", bg: "#f4ecdf", accent: "#a85f50" },
        { id: "dark", bg: "#1d2025", accent: "#e0a99d" }
      ];
      function personalize(options) {
        const t = options && typeof options.t === "function" ? options.t : getTranslator().t;
        return {
          open: false,
          theme: "light",
          changeCount: 0,
          themes: THEMES.map((theme) => ({
            ...theme,
            label: t(`personalize.themes.${theme.id}.label`),
            desc: t(`personalize.themes.${theme.id}.description`)
          })),
          pid() {
            const meta = document.querySelector('meta[name="postid"]');
            return meta ? meta.getAttribute("content") : "";
          },
          track(item) {
            try {
              beacontrack({ type: "personalize", action: 1, post_id: this.pid(), item });
            } catch (e) {
            }
          },
          init() {
            try {
              this.theme = localStorage.getItem("awt-theme") || "light";
            } catch (e) {
            }
            window.addEventListener("open-personalize", () => {
              this.open = true;
              this.track({ event: "open", theme: this.theme });
            });
            this.$watch("open", (v) => this.toggleProfileBadge(v));
          },
          toggleProfileBadge(hide) {
            const el = document.getElementById("awsk-badge-slot");
            if (el) el.style.visibility = hide ? "hidden" : "";
          },
          setTheme(id) {
            const from = this.theme;
            this.theme = id;
            try {
              localStorage.setItem("awt-theme", id);
            } catch (e) {
            }
            const el = document.documentElement;
            if (id && id !== "light") el.setAttribute("data-theme", id);
            else el.removeAttribute("data-theme");
            if (id !== from) {
              this.changeCount += 1;
              this.track({ event: "theme", from, to: id, count: this.changeCount });
            }
          },
          reset() {
            this.setTheme("light");
          }
        };
      }
      module.exports = { personalize };
    }
  });

  // src/js/components/subscription.js
  var require_subscription = __commonJS({
    "src/js/components/subscription.js"(exports, module) {
      var { parseHttpJson } = require_http();
      var { getStoredEmail, setStoredEmail } = require_email_storage();
      var { beacontrack } = require_tracking();
      var { readPageConfig } = require_config();
      var { hashString } = require_seeded();
      var { createTranslator, getTranslator } = require_i18n();
      var OFFER_URL = "https://olgdvvxouytdchveiaad.supabase.co/functions/v1/newsletter-offer";
      var SUBSCRIBE_URL = "https://olgdvvxouytdchveiaad.supabase.co/functions/v1/subscribe";
      var EN = createTranslator();
      var SUCCESS_MESSAGE = EN.t("signup.success");
      var ERROR_MESSAGE = EN.t("signup.error");
      var PRIVACY_MESSAGE = EN.t("signup.privacy");
      var DEFAULT_OFFER = EN.t("signup.defaultOffer");
      function resolveT(t) {
        return typeof t === "function" ? t : getTranslator().t;
      }
      function clip(value, max) {
        return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
      }
      function canonicalAnswers(raw) {
        if (!Array.isArray(raw)) return [];
        return raw.map((entry) => {
          var _a, _b, _c, _d, _e, _f;
          if (entry == null) return null;
          if (typeof entry === "string" || typeof entry === "number") {
            return { question: "", answer: clip(entry, 300) };
          }
          const row = typeof entry === "object" ? entry : {};
          const question = clip((_b = (_a = row.question) != null ? _a : row.q) != null ? _b : "", 300);
          const answer = clip((_f = (_e = (_d = (_c = row.answer) != null ? _c : row.choice) != null ? _d : row.a) != null ? _e : row.text) != null ? _f : "", 300);
          if (!question && !answer) return null;
          return { question, answer };
        }).filter(Boolean).slice(0, 12);
      }
      function fallbackOfferCopy(profile, translate) {
        const t = resolveT(translate);
        const offer = t("signup.defaultOffer");
        const source = profile && profile.source === "quiz" ? "quiz" : "poll";
        const topic = clip(profile && profile.category || "AllWomenStalk", 120) || "AllWomenStalk";
        const quizResult = clip(profile && profile.quizResult, 40);
        if (source === "quiz") {
          return {
            title: quizResult ? t("signup.quizResultTitle", { result: quizResult }) : t("signup.quizResultPending"),
            subtitle: t("signup.quizSubtitle", { topic }),
            offer
          };
        }
        return {
          title: t("signup.pollTitle"),
          subtitle: t("signup.pollSubtitle", { topic }),
          offer
        };
      }
      function profileKey(profile) {
        const answers = canonicalAnswers(profile && profile.answers);
        return JSON.stringify({
          source: profile && profile.source === "quiz" ? "quiz" : "poll",
          postId: clip(profile && profile.postId, 64),
          category: clip(profile && profile.category, 120),
          quizResult: clip(profile && profile.quizResult, 300),
          answers
        });
      }
      function localOfferId(copy, profile) {
        const payload = JSON.stringify({
          title: copy && copy.title,
          subtitle: copy && copy.subtitle,
          offer: copy && copy.offer,
          profile: profileKey(profile)
        });
        return `local-${hashString(payload).toString(16).padStart(8, "0")}`;
      }
      function normalizeOfferResponse(data, fallback) {
        const base = fallback && typeof fallback === "object" ? fallback : {};
        const row = data && typeof data === "object" && !Array.isArray(data) ? data : {};
        const title = clip(row.title, 80) || clip(base.title, 80);
        const subtitle = clip(row.subtitle, 140) || clip(base.subtitle, 140);
        const offer = clip(row.offer, 48) || clip(base.offer, 48) || DEFAULT_OFFER;
        const status = row.status === "personalized" ? "personalized" : "fallback";
        const offerId = clip(row.offerId, 64);
        return {
          status,
          offerId,
          title,
          subtitle,
          offer
        };
      }
      function buildPersonalizationParams(state) {
        return {
          source: state.source === "quiz" ? "quiz" : state.source === "poll" ? "poll" : String(state.source || "newsletter"),
          offerId: clip(state.offerId, 64),
          title: clip(state.title, 80),
          subtitle: clip(state.subtitle, 140),
          offer: clip(state.offer, 48),
          status: state.offerStatus === "personalized" ? "personalized" : "fallback",
          answers: canonicalAnswers(state.answers),
          quizResult: clip(state.quizResult, 300)
        };
      }
      function trackingItem(state) {
        return {
          event: state.trackEvent || "impression",
          source: state.source,
          offerId: state.offerId,
          status: state.offerStatus,
          profile: profileKey(state)
        };
      }
      function createImpressionTracker() {
        const seen = /* @__PURE__ */ new Set();
        return {
          mark(key) {
            const token = String(key || "");
            if (!token || seen.has(token)) return false;
            seen.add(token);
            return true;
          },
          has(key) {
            return seen.has(String(key || ""));
          }
        };
      }
      function readPostMeta(root) {
        const cfg = readPageConfig(root);
        return {
          postId: clip(cfg.postId, 64),
          postTitle: clip(cfg.postTitle, 300),
          postUrl: clip(cfg.postUrl, 500)
        };
      }
      function createSubscriptionState(options) {
        const opts = options || {};
        const fetchFn = opts.fetch || (typeof fetch !== "undefined" ? fetch.bind(globalThis) : null);
        const storage = opts.storage;
        const track = typeof opts.track === "function" ? opts.track : beacontrack;
        const impressions = opts.impressions || createImpressionTracker();
        const Observer = opts.IntersectionObserver || (typeof IntersectionObserver !== "undefined" ? IntersectionObserver : null);
        const meta = readPostMeta(opts.document);
        const t = resolveT(opts.t);
        const hrefOf = () => {
          if (opts.location && opts.location.href) return opts.location.href;
          try {
            return typeof window !== "undefined" ? window.location.href : "";
          } catch (e) {
            return "";
          }
        };
        const state = {
          email: getStoredEmail(storage),
          message: t("signup.privacy"),
          successMessage: t("signup.success"),
          subscribed: false,
          submitting: false,
          offerStatus: "fallback",
          offerId: "",
          title: "",
          subtitle: "",
          offer: t("signup.defaultOffer"),
          source: opts.source || "newsletter",
          slot: Number(opts.slot) || 0,
          postId: opts.postId || meta.postId,
          postTitle: opts.postTitle || meta.postTitle,
          category: clip(opts.category, 120),
          answers: canonicalAnswers(opts.answers),
          quizResult: clip(opts.quizResult, 300),
          impressionSent: false,
          conversionSent: false,
          _signupObserved: false,
          showSignupCopy: opts.showSignupCopy !== false,
          emailFieldId() {
            return `awt-signup-email-${this.source}-${this.slot}`;
          },
          t,
          applyFallbackCopy() {
            const copy = fallbackOfferCopy(this, t);
            this.title = copy.title;
            this.subtitle = copy.subtitle;
            this.offer = copy.offer;
            this.offerStatus = "fallback";
            this.offerId = localOfferId(copy, this);
            return copy;
          },
          applyOffer(response) {
            const fallback = fallbackOfferCopy(this, t);
            const next = normalizeOfferResponse(response, fallback);
            this.title = next.title;
            this.subtitle = next.subtitle;
            this.offer = next.offer;
            this.offerStatus = next.status;
            this.offerId = next.offerId || localOfferId(next, this);
            return next;
          },
          offerPayload() {
            return {
              postId: this.postId,
              postTitle: this.postTitle,
              category: this.category,
              source: this.source === "quiz" ? "quiz" : "poll",
              answers: canonicalAnswers(this.answers),
              quizResult: clip(this.quizResult, 300)
            };
          },
          async requestOffer() {
            this.applyFallbackCopy();
            if (typeof fetchFn !== "function") return this;
            try {
              const response = await fetchFn(OFFER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(this.offerPayload())
              });
              const parsed = await parseHttpJson(response, null);
              if (!parsed.ok || !parsed.data) return this;
              this.applyOffer(parsed.data);
            } catch (e) {
              this.applyFallbackCopy();
            }
            return this;
          },
          subscribePayload() {
            return {
              email: this.email,
              postTitle: this.postTitle,
              postId: this.postId,
              page: hrefOf(),
              params: {
                personalization: buildPersonalizationParams(this)
              }
            };
          },
          trackOfferImpression() {
            if (!this.offerId) this.applyFallbackCopy();
            const key = `${this.offerId}:${profileKey(this)}`;
            if (this.impressionSent || !impressions.mark(key)) return false;
            this.impressionSent = true;
            track({
              type: "newsletter_offer",
              impression: 1,
              post_id: this.postId,
              item: trackingItem(Object.assign({}, this, { trackEvent: "impression" }))
            });
            return true;
          },
          trackOfferConversion() {
            if (!this.subscribed || this.conversionSent || !this.offerId) return false;
            this.conversionSent = true;
            track({
              type: "newsletter_offer",
              action: 1,
              post_id: this.postId,
              item: trackingItem(Object.assign({}, this, { trackEvent: "conversion" }))
            });
            return true;
          },
          observeSignupVisibility(el, observerCtor) {
            if (!el || this._signupObserved) return false;
            this._signupObserved = true;
            const Ctor = observerCtor || Observer;
            if (typeof Ctor !== "function") return false;
            const observer = new Ctor((entries) => {
              (entries || []).forEach((entry) => {
                if (entry && entry.isIntersecting) this.trackOfferImpression();
              });
            }, { threshold: 0.25 });
            observer.observe(el);
            return true;
          },
          async sub() {
            this.submitting = true;
            try {
              if (typeof fetchFn !== "function") throw new Error("subscribe unavailable");
              const response = await fetchFn(SUBSCRIBE_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(this.subscribePayload())
              });
              if (!response || !response.ok) throw new Error("Network response was not ok");
              await parseHttpJson(response, {});
              this.subscribed = true;
              this.message = t("signup.success");
              setStoredEmail(this.email, storage);
              this.trackOfferConversion();
            } catch (e) {
              this.message = t("signup.error");
            } finally {
              this.submitting = false;
            }
          }
        };
        return state;
      }
      function subscriptionComponent(options) {
        const state = createSubscriptionState(Object.assign({ source: "newsletter" }, options || {}));
        return Object.assign(state, {
          init() {
            if (!this.title) {
              this.title = this.t("signup.defaultTitle");
              this.subtitle = this.t("signup.defaultSubtitle");
              this.offer = this.t("signup.defaultOffer");
              this.offerId = localOfferId(this, this);
            }
            this.observeSignupVisibility(this.$refs && this.$refs.signup);
          }
        });
      }
      module.exports = {
        OFFER_URL,
        SUBSCRIBE_URL,
        SUCCESS_MESSAGE,
        ERROR_MESSAGE,
        PRIVACY_MESSAGE,
        DEFAULT_OFFER,
        canonicalAnswers,
        fallbackOfferCopy,
        profileKey,
        localOfferId,
        normalizeOfferResponse,
        buildPersonalizationParams,
        trackingItem,
        createImpressionTracker,
        createSubscriptionState,
        subscriptionComponent
      };
    }
  });

  // src/js/components/poll.js
  var require_poll = __commonJS({
    "src/js/components/poll.js"(exports, module) {
      var { parseHttpJson } = require_http();
      var { beacontrack } = require_tracking();
      var { createSubscriptionState, canonicalAnswers } = require_subscription();
      var POLL_BASE_URL = "https://pub-6552e6724af743cb85ba134221b75702.r2.dev";
      var PILL_COLOR_CLASSES = [
        "bg-gray-50 text-gray-600 ring-gray-500/10 dark:bg-gray-400/10 dark:text-gray-400 dark:ring-gray-400/20",
        "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-400/10 dark:text-red-400 dark:ring-red-400/20",
        "bg-yellow-50 text-yellow-800 ring-yellow-600/20 dark:bg-yellow-400/10 dark:text-yellow-500 dark:ring-yellow-400/20",
        "bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:ring-green-500/20",
        "bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-blue-400/10 dark:text-blue-400 dark:ring-blue-400/30",
        "bg-indigo-50 text-indigo-700 ring-indigo-700/10 dark:bg-indigo-400/10 dark:text-indigo-400 dark:ring-indigo-400/30",
        "bg-purple-50 text-purple-700 ring-purple-700/10 dark:bg-purple-400/10 dark:text-purple-400 dark:ring-purple-400/30",
        "bg-pink-50 text-pink-700 ring-pink-700/10 dark:bg-pink-400/10 dark:text-pink-400 dark:ring-pink-400/20"
      ];
      function pollCategory(value) {
        if (Array.isArray(value)) return String(value[0] || "general");
        const text = String(value || "").trim();
        if (!text) return "general";
        return text.split(",")[0].trim() || "general";
      }
      function shuffleCopy(items) {
        const copy = Array.isArray(items) ? items.slice() : [];
        for (let i = copy.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }
      function createPollComponent(options) {
        const opts = options || {};
        const fetchFn = opts.fetch || (typeof fetch !== "undefined" ? fetch.bind(globalThis) : null);
        const track = typeof opts.track === "function" ? opts.track : beacontrack;
        const slot = Number(opts.slot) || 0;
        const category = pollCategory(opts.category);
        const subscription = createSubscriptionState(Object.assign({}, opts, {
          source: "poll",
          slot,
          category,
          track,
          fetch: fetchFn
        }));
        return Object.assign(subscription, {
          index: 0,
          choices: [],
          poll: [],
          buttons: true,
          optionPillClasses: {},
          pillColorClasses: PILL_COLOR_CLASSES,
          category,
          slot,
          init() {
            const fromEl = this.$el && typeof this.$el.getAttribute === "function" ? this.$el.getAttribute("data-category") : "";
            if (fromEl) this.category = pollCategory(fromEl);
            this.loadPolls();
          },
          async loadPolls() {
            const urls = [
              `${POLL_BASE_URL}/${this.category}.json`,
              `${POLL_BASE_URL}/general.json`
            ];
            for (const url of urls) {
              try {
                if (typeof fetchFn !== "function") return;
                const response = await fetchFn(url);
                const parsed = await parseHttpJson(response, []);
                if (!parsed.ok) continue;
                const data = Array.isArray(parsed.data) ? parsed.data : [];
                if (!data.length) continue;
                this.poll = shuffleCopy(data).slice(0, 3);
                this.assignPillColors();
                return;
              } catch (e) {
              }
            }
          },
          assignPillColors() {
            const classes = {};
            let queue = shuffleCopy(this.pillColorClasses);
            let lastColor = null;
            const nextColor = () => {
              if (queue.length === 0) {
                queue = shuffleCopy(this.pillColorClasses);
                if (queue.length > 1 && queue[0] === lastColor) {
                  const swap = queue[0];
                  queue[0] = queue[1];
                  queue[1] = swap;
                }
              }
              const color = queue.shift();
              lastColor = color;
              return color;
            };
            this.poll.forEach((pollItem) => {
              if (!pollItem || !Array.isArray(pollItem.options)) return;
              pollItem.options.forEach((option) => {
                classes[`${pollItem.question}::${option}`] = nextColor();
              });
            });
            this.optionPillClasses = classes;
          },
          getPillClass(question, option) {
            return this.optionPillClasses[`${question}::${option}`] || this.pillColorClasses[0];
          },
          select(question, choice) {
            this.choices.push({ q: question, choice });
            this.answers = canonicalAnswers(this.choices);
            track({
              type: "poll",
              action: 1,
              post_id: this.postId,
              item: { question, answer: choice, slot: this.slot }
            });
            this.index += 1;
            if (this.index === this.poll.length) {
              return this.completePoll();
            }
          },
          async completePoll() {
            await this.requestOffer();
            const root = this.$refs && (this.$refs.signup || this.$refs.pollblock);
            this.observeSignupVisibility(root);
          }
        });
      }
      function poll(slot) {
        return createPollComponent({ slot });
      }
      module.exports = {
        POLL_BASE_URL,
        pollCategory,
        createPollComponent,
        poll
      };
    }
  });

  // src/js/components/quiz.js
  var require_quiz = __commonJS({
    "src/js/components/quiz.js"(exports, module) {
      var { parseJsonConfig } = require_config();
      var { beacontrack } = require_tracking();
      var { createSubscriptionState, canonicalAnswers } = require_subscription();
      function readQuizData(root) {
        const doc = root || (typeof document !== "undefined" ? document : null);
        if (!doc || typeof doc.getElementById !== "function") return {};
        const el = doc.getElementById("quiz-data");
        const parsed = parseJsonConfig(el && el.textContent, {});
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      }
      function quizAnswersFromState(questions, answerIndexes) {
        const items = Array.isArray(questions) ? questions : [];
        const selected = Array.isArray(answerIndexes) ? answerIndexes : [];
        return canonicalAnswers(items.map((question, index) => {
          const optionIndex = selected[index];
          const option = question && Array.isArray(question.options) ? question.options[optionIndex] : null;
          return {
            question: question && question.question,
            answer: option && (option.text || option.answer || option.label)
          };
        }));
      }
      function createQuizComponent(options) {
        const opts = options || {};
        const track = typeof opts.track === "function" ? opts.track : beacontrack;
        const quizData = opts.quiz || readQuizData(opts.document);
        const slot = Number(opts.slot) || 0;
        const subscription = createSubscriptionState(Object.assign({}, opts, {
          source: "quiz",
          slot,
          track
        }));
        return Object.assign(subscription, {
          quizTitle: quizData.title || "",
          description: quizData.description || "",
          questions: Array.isArray(quizData.questions) ? quizData.questions : [],
          results: quizData.results && typeof quizData.results === "object" ? quizData.results : {},
          answerIndexes: [],
          currentQuestionIndex: 0,
          result: "",
          resultDescription: "",
          trackProbability: 0.1,
          observer: null,
          slot,
          init() {
            if (Math.random() < this.trackProbability && this.$refs && this.$refs.quizblock) {
              this.initIntersectionObserver();
            }
          },
          nextQuestion() {
            if (this.answerIndexes[this.currentQuestionIndex] === void 0 || this.answerIndexes[this.currentQuestionIndex] === "") {
              return;
            }
            this.trackAnswer();
            this.currentQuestionIndex += 1;
            if (this.currentQuestionIndex === this.questions.length) {
              this.calculateResult();
              return this.completeQuiz();
            }
          },
          calculateResult() {
            const totalPoints = this.answerIndexes.reduce((total, answer, index) => {
              const option = this.questions[index] && this.questions[index].options ? this.questions[index].options[answer] : null;
              return total + (option && option.points || 0);
            }, 0);
            this.result = "";
            this.resultDescription = "";
            Object.keys(this.results).forEach((key) => {
              if (this.result) return;
              const value = this.results[key];
              const range = value && value.range;
              if (!range) return;
              if (totalPoints >= range[0] && totalPoints <= range[1]) {
                this.result = key;
                this.resultDescription = value.description || "";
              }
            });
            this.quizResult = this.result;
            this.answers = quizAnswersFromState(this.questions, this.answerIndexes);
          },
          async completeQuiz() {
            await this.requestOffer();
            const root = this.$refs && (this.$refs.signup || this.$refs.quizblock);
            this.observeSignupVisibility(root);
          },
          trackAnswer() {
            const questionIndex = this.currentQuestionIndex;
            const answerIndex = this.answerIndexes[questionIndex];
            const question = this.questions[questionIndex];
            const option = question && question.options ? question.options[answerIndex] : null;
            track({
              type: "quiz",
              action: 1,
              post_id: this.postId,
              item: {
                title: this.quizTitle,
                question: question && question.question,
                answer: option && option.text,
                index: questionIndex,
                slot: this.slot
              }
            });
          },
          initIntersectionObserver() {
            const Observer = opts.IntersectionObserver || (typeof IntersectionObserver !== "undefined" ? IntersectionObserver : null);
            if (typeof Observer !== "function" || !this.$refs || !this.$refs.quizblock) return;
            const weight = 1 / this.trackProbability;
            this.observer = new Observer((entries, observer) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                track({
                  type: "quiz",
                  impression: weight,
                  post_id: this.postId,
                  item: { title: this.quizTitle, slot: this.slot }
                });
                observer.unobserve(entry.target);
              });
            }, { root: null, threshold: 0.1 });
            this.observer.observe(this.$refs.quizblock);
          }
        });
      }
      function quizComponent(slot) {
        return createQuizComponent({ slot });
      }
      module.exports = {
        readQuizData,
        quizAnswersFromState,
        createQuizComponent,
        quizComponent
      };
    }
  });

  // src/js/components/toc.js
  var require_toc = __commonJS({
    "src/js/components/toc.js"(exports, module) {
      var { getTranslator } = require_i18n();
      var TOC_COLLAPSE_AT = 6;
      var TOC_COLLAPSED_COUNT = 3;
      function tocEntryCount(entries) {
        if (typeof entries === "number") return Math.max(0, Math.floor(entries));
        return Array.isArray(entries) ? entries.length : 0;
      }
      function isTocCollapsible(entries) {
        return tocEntryCount(entries) >= TOC_COLLAPSE_AT;
      }
      function isTocOverflowIndex(index, entries) {
        if (!isTocCollapsible(entries)) return false;
        const i = Number(index);
        if (!Number.isInteger(i) || i < 0) return false;
        return i >= TOC_COLLAPSED_COUNT;
      }
      function tocToggleLabel(expanded, translate) {
        const t = typeof translate === "function" ? translate : getTranslator().t;
        return expanded ? t("toc.showLess") : t("toc.showAll");
      }
      function createTocComponent(entries, options) {
        const t = options && typeof options.t === "function" ? options.t : getTranslator().t;
        const count = tocEntryCount(entries);
        const collapsible = isTocCollapsible(count);
        return {
          expanded: false,
          collapsible,
          get isCollapsed() {
            return this.collapsible && !this.expanded;
          },
          toggle() {
            if (!this.collapsible) return this.expanded;
            this.expanded = !this.expanded;
            return this.expanded;
          },
          toggleLabel() {
            return tocToggleLabel(this.expanded, t);
          },
          ariaExpanded() {
            return this.expanded ? "true" : "false";
          },
          isEntryVisible(index) {
            if (!this.isCollapsed) return true;
            return !isTocOverflowIndex(index, count);
          }
        };
      }
      if (typeof window !== "undefined") {
        window.tocComponent = createTocComponent;
      }
      module.exports = {
        TOC_COLLAPSE_AT,
        TOC_COLLAPSED_COUNT,
        tocEntryCount,
        isTocCollapsible,
        isTocOverflowIndex,
        tocToggleLabel,
        createTocComponent
      };
    }
  });

  // src/js/components/profile-page.js
  var require_profile_page = __commonJS({
    "src/js/components/profile-page.js"(exports, module) {
      var { getTranslator } = require_i18n();
      var CARD_SELECTOR = "[data-profile-card]";
      function normalizeSearchText(value) {
        if (value == null) return "";
        if (typeof value !== "string" && typeof value !== "number") return "";
        return String(value).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      }
      function readAttribute(element, name) {
        if (!element || typeof element.getAttribute !== "function") return "";
        const value = element.getAttribute(name);
        return typeof value === "string" ? value : "";
      }
      function cardEntry(element) {
        const title = readAttribute(element, "data-card-title");
        const category = readAttribute(element, "data-card-category");
        return {
          element,
          haystack: normalizeSearchText(`${title} ${category}`)
        };
      }
      function collectProfileCards(root) {
        if (!root || typeof root.querySelectorAll !== "function") return [];
        return Array.from(root.querySelectorAll(CARD_SELECTOR)).map(cardEntry);
      }
      function matchesQuery(entry, normalizedQuery) {
        if (!normalizedQuery) return true;
        return Boolean(entry) && typeof entry.haystack === "string" && entry.haystack.includes(normalizedQuery);
      }
      function profileCountLabel(count, total, filtered, translate) {
        const t = typeof translate === "function" ? translate : getTranslator().t;
        if (filtered) return t("pages.profile.countFiltered", { count, total });
        if (total === 1) return t("pages.profile.countOne");
        return t("pages.profile.countAll", { total });
      }
      function profilePage(options) {
        const opts = options || {};
        const t = typeof opts.t === "function" ? opts.t : getTranslator().t;
        return {
          query: "",
          cards: [],
          total: 0,
          count: 0,
          init() {
            const root = opts.root || this.$el;
            this.cards = collectProfileCards(root);
            this.total = this.cards.length;
            this.count = this.total;
            if (typeof this.$watch === "function") this.$watch("query", () => this.apply());
          },
          get normalizedQuery() {
            return normalizeSearchText(this.query);
          },
          get filtered() {
            return this.normalizedQuery !== "";
          },
          get isEmpty() {
            return this.filtered && this.count === 0;
          },
          apply() {
            const query = this.normalizedQuery;
            let count = 0;
            this.cards.forEach((entry) => {
              const visible = matchesQuery(entry, query);
              if (entry.element) entry.element.hidden = !visible;
              if (visible) count += 1;
            });
            this.count = count;
            return count;
          },
          clear() {
            this.query = "";
            this.apply();
            const input = this.$refs && this.$refs.search;
            if (input && typeof input.focus === "function") input.focus();
          },
          countLabel() {
            return profileCountLabel(this.count, this.total, this.filtered, t);
          }
        };
      }
      if (typeof window !== "undefined") {
        window.profilePage = profilePage;
      }
      module.exports = {
        CARD_SELECTOR,
        normalizeSearchText,
        collectProfileCards,
        matchesQuery,
        profileCountLabel,
        profilePage
      };
    }
  });

  // src/js/components/pip-viral.js
  var require_pip_viral = __commonJS({
    "src/js/components/pip-viral.js"(exports, module) {
      var { createTimerRegistry } = require_timers();
      var { parseHttpJson } = require_http();
      var { beacontrack } = require_tracking();
      var { getTranslator } = require_i18n();
      var PIP_INITIAL_DELAY_MS = 2e3;
      var PIP_VISIBLE_MS = 3600;
      var PIP_FADE_MS = 420;
      var PIP_WORD_STEP_MS = 65;
      var PIP_READY_DELAY_MS = 800;
      var PIP_READY_POLL_MS = 250;
      var PIP_READY_MAX_MS = 2e4;
      function pageFeedPending(doc) {
        if (!doc || typeof doc.querySelector !== "function") return false;
        const skel = doc.querySelector(".awt-home-skel");
        if (skel && skel.offsetParent !== null) return true;
        const auto = doc.querySelector(".awt-load-auto");
        if (auto && !auto.querySelector(".awt-feed-grid > a")) return true;
        return false;
      }
      function fitTitle(el) {
        if (!el || !el.clientHeight || typeof el.scrollHeight !== "number") return;
        const fits = () => el.scrollHeight <= el.clientHeight + 1;
        if (fits()) return;
        const words = String(el.textContent || "").trim().split(/\s+/);
        while (words.length > 1) {
          words.pop();
          el.textContent = words.join(" ").replace(/[\s,.;:!?\u2013\u2014-]+$/, "") + "\u2026";
          if (fits()) return;
        }
      }
      function imageReady(img) {
        if (!img || typeof img.addEventListener !== "function") return Promise.resolve(true);
        if (img.complete && img.naturalWidth > 0) return Promise.resolve(true);
        return new Promise((resolve) => {
          const done = (ok) => () => {
            img.removeEventListener("load", onLoad);
            img.removeEventListener("error", onError);
            resolve(ok);
          };
          const onLoad = done(true);
          const onError = done(false);
          img.addEventListener("load", onLoad);
          img.addEventListener("error", onError);
        });
      }
      function prefersReducedMotion(mediaQuery) {
        if (mediaQuery && typeof mediaQuery.matches === "boolean") return mediaQuery.matches;
        try {
          if (typeof globalThis.matchMedia === "function") {
            return Boolean(globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches);
          }
        } catch (e) {
          return false;
        }
        return false;
      }
      function shouldAnimateSequence(mediaQuery) {
        return !prefersReducedMotion(mediaQuery);
      }
      function normalizeItem(item) {
        if (!item || typeof item !== "object") return null;
        const url = item.url || item.link || item.href || "";
        const title = item.title || item.quiz_title || item.question || item.headline || "";
        const slug = item.slug || item.id || url || "";
        let images = [];
        if (Array.isArray(item.images)) images = item.images.filter(Boolean);
        if (!images.length && item.image) images = [item.image];
        if (!images.length && item.image_url) images = [item.image_url];
        if (!title || !url || !images.length) return null;
        return { slug, url, title, images };
      }
      function coerceItems(payload) {
        let rows = [];
        if (Array.isArray(payload)) rows = payload;
        else if (payload && Array.isArray(payload.items)) rows = payload.items;
        else if (payload && Array.isArray(payload.data)) rows = payload.data;
        else if (payload && Array.isArray(payload.feed)) rows = payload.feed;
        else if (payload && Array.isArray(payload.quiz)) rows = payload.quiz;
        else if (payload && Array.isArray(payload.poll)) rows = payload.poll;
        return rows.map(normalizeItem).filter(Boolean);
      }
      function parseJsonList(raw, fallback) {
        const fallbackValue = Array.isArray(fallback) ? fallback : [];
        if (Array.isArray(raw)) return raw;
        if (typeof raw !== "string" || !raw) return fallbackValue;
        try {
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : fallbackValue;
        } catch (e) {
          return fallbackValue;
        }
      }
      function shuffleOnce(items, random) {
        const out = Array.isArray(items) ? items.slice() : [];
        const rand = typeof random === "function" ? random : Math.random;
        for (let i = out.length - 1; i > 0; i -= 1) {
          const j = Math.floor(rand() * (i + 1));
          const tmp = out[i];
          out[i] = out[j];
          out[j] = tmp;
        }
        return out;
      }
      function shownHasRepeat(slugs) {
        const seen = /* @__PURE__ */ new Set();
        for (let i = 0; i < slugs.length; i += 1) {
          if (seen.has(slugs[i])) return true;
          seen.add(slugs[i]);
        }
        return false;
      }
      function createPipViralSession(items, options) {
        const opts = options || {};
        const usable = coerceItems(items);
        const order = shuffleOnce(usable, opts.random);
        const shown = [];
        let index = -1;
        let phase = "idle";
        let generation = 0;
        return {
          get order() {
            return order.slice();
          },
          get index() {
            return index;
          },
          get phase() {
            return phase;
          },
          get generation() {
            return generation;
          },
          current() {
            if (phase !== "running" || index < 0 || index >= order.length) return null;
            return order[index];
          },
          shownSlugs() {
            return shown.slice();
          },
          isInteractive() {
            return phase === "running";
          },
          start() {
            if (phase === "running") return { ok: false, reason: "cycle-active", generation };
            if (phase === "hidden") return { ok: false, reason: "hidden", generation };
            if (!order.length) {
              phase = "hidden";
              return { ok: false, reason: "empty", generation };
            }
            phase = "running";
            generation += 1;
            index = 0;
            shown.push(order[0].slug);
            return { ok: true, generation, item: order[0], index };
          },
          replaceItems() {
            if (phase === "running") return { ok: false, reason: "cycle-active", generation };
            if (phase === "hidden") return { ok: false, reason: "hidden", generation };
            return { ok: false, reason: "idle", generation };
          },
          advance() {
            if (phase !== "running") {
              return { done: true, hidden: phase === "hidden", reason: phase };
            }
            if (index >= order.length - 1) {
              phase = "hidden";
              index = order.length;
              return { done: true, hidden: true, reason: "complete" };
            }
            index += 1;
            const item = order[index];
            shown.push(item.slug);
            return { done: false, hidden: false, item, index };
          },
          close() {
            phase = "hidden";
            return { hidden: true, reason: "close", interactive: false };
          }
        };
      }
      function applyInactiveWidget(root) {
        if (!root) return;
        if (root.classList && typeof root.classList.add === "function") {
          root.classList.add("aws-pip-hidden");
          root.classList.add("aws-pip-done");
        }
        if (typeof root.setAttribute === "function") {
          root.setAttribute("aria-hidden", "true");
          root.setAttribute("inert", "");
          root.setAttribute("hidden", "");
        }
        const nodes = [];
        if (typeof root.querySelectorAll === "function") {
          nodes.push.apply(nodes, root.querySelectorAll("a, button, input, textarea, select"));
        }
        if (typeof root.querySelector === "function") {
          const link = root.querySelector("#aws-pip-link");
          const closeBtn = root.querySelector("#aws-pip-close");
          if (link) nodes.push(link);
          if (closeBtn) nodes.push(closeBtn);
        }
        nodes.forEach((node) => {
          if (!node || typeof node.setAttribute !== "function") return;
          node.setAttribute("tabindex", "-1");
          if (node.tagName === "A" || node.id === "aws-pip-link") {
            node.setAttribute("href", "#");
          }
          if (typeof node.blur === "function") node.blur();
        });
      }
      function pickImage(item, lastByKey, random) {
        if (!item) return "";
        if (item.image) return item.image;
        if (!Array.isArray(item.images) || !item.images.length) return "";
        const list = item.images.filter(Boolean);
        if (!list.length) return "";
        const rand = typeof random === "function" ? random : Math.random;
        const itemKey = item.slug || item.url || "default";
        const prev = lastByKey && lastByKey[itemKey] || "";
        let next = list[Math.floor(rand() * list.length)];
        if (list.length > 1 && next === prev) {
          next = list[(list.indexOf(next) + 1) % list.length];
        }
        if (lastByKey) lastByKey[itemKey] = next;
        return next;
      }
      function normalizeCdnUrl(base, path) {
        if (!path) return "";
        if (/^https?:\/\//i.test(path)) return path;
        if (!base) return path;
        return String(base).replace(/\/+$/, "") + "/" + String(path).replace(/^\/+/, "");
      }
      async function fetchFeedItems(url, fetchImpl) {
        const fetchFn = fetchImpl || (typeof fetch === "function" ? fetch : null);
        if (typeof fetchFn !== "function" || !url) return [];
        try {
          const response = await fetchFn(url, { cache: "no-store" });
          const parsed = await parseHttpJson(response, []);
          if (!parsed.ok) return [];
          return coerceItems(parsed.data);
        } catch (e) {
          return [];
        }
      }
      async function loadItemsFromCdn(root, fetchImpl) {
        if (!root || !root.dataset) return [];
        const base = root.dataset.cdnBase || "";
        const paths = parseJsonList(root.dataset.cdnPaths, []);
        const urls = paths.map((path) => normalizeCdnUrl(base, path)).filter(Boolean);
        for (let i = 0; i < urls.length; i += 1) {
          const found = await fetchFeedItems(urls[i], fetchImpl);
          if (found.length) return found;
        }
        return [];
      }
      function mountPipViral(root, options) {
        const opts = options || {};
        if (!root || root.dataset && root.dataset.awtPipBooted === "1") return null;
        if (root.dataset) root.dataset.awtPipBooted = "1";
        const timers = opts.timers || createTimerRegistry(opts.clock);
        const listeners = [];
        const lastImageByKey = {};
        const reducedMotion = prefersReducedMotion(opts.mediaQuery);
        const animate = shouldAnimateSequence(opts.mediaQuery);
        const random = opts.random;
        let session = null;
        let hidden = false;
        let currentItem = null;
        let lastClickTrackAt = 0;
        let loadGeneration = 0;
        let cycleStarted = false;
        let renderedSrc = "";
        const preloaded = {};
        const link = opts.link || (typeof root.querySelector === "function" ? root.querySelector("#aws-pip-link") : null);
        const image = opts.image || (typeof root.querySelector === "function" ? root.querySelector("#aws-pip-image") : null);
        const title = opts.title || (typeof root.querySelector === "function" ? root.querySelector("#aws-pip-title") : null);
        const closeBtn = opts.closeBtn || (typeof root.querySelector === "function" ? root.querySelector("#aws-pip-close") : null);
        const postId = opts.postId || "";
        const t = typeof opts.t === "function" ? opts.t : getTranslator().t;
        function on(el, type, fn, capture) {
          if (!el || typeof el.addEventListener !== "function") return;
          el.addEventListener(type, fn, capture);
          listeners.push({ el, type, fn, capture });
        }
        function teardownListeners() {
          listeners.forEach((entry) => {
            if (entry.el && typeof entry.el.removeEventListener === "function") {
              entry.el.removeEventListener(entry.type, entry.fn, entry.capture);
            }
          });
          listeners.length = 0;
        }
        function hideWidget(reason) {
          if (hidden) return reason;
          hidden = true;
          if (session) session.close();
          timers.clearAll();
          teardownListeners();
          applyInactiveWidget(root);
          return reason;
        }
        function trackPipEvent(eventName, extraProps) {
          const props = Object.assign({
            component: "viral_pip",
            state: hidden ? "hidden" : "open"
          }, extraProps || {});
          if (currentItem) {
            props.item_slug = currentItem.slug || "";
            props.item_title = currentItem.title || "";
            props.item_url = currentItem.url || "";
          }
          try {
            if (opts.posthog && typeof opts.posthog.capture === "function") {
              opts.posthog.capture(eventName, props);
            }
          } catch (e) {
          }
          if (eventName !== "aws_pip_click") return;
          beacontrack({
            type: "pipviral",
            action: eventName,
            post_id: postId || "",
            item: {
              label: eventName,
              page: opts.pageUrl || "",
              item_index: props.item_index,
              state: props.state,
              item_slug: props.item_slug || "",
              item_title: props.item_title || "",
              item_url: props.item_url || ""
            }
          }, opts.beacon);
        }
        function clearSeqState() {
          if (root.classList && typeof root.classList.remove === "function") {
            root.classList.remove("aws-pip-is-fading");
          }
          if (image && image.classList) {
            image.classList.remove("aws-pip-is-visible", "aws-pip-seq-image");
          }
          if (title && title.dataset && title.dataset.raw) {
            title.textContent = title.dataset.raw;
          }
        }
        function prepareWords(el) {
          if (!el) return [];
          const text = String(el.textContent || "").replace(/\s+/g, " ").trim();
          el.dataset = el.dataset || {};
          el.dataset.raw = text;
          if (typeof el.appendChild !== "function" || reducedMotion || !animate) return [];
          el.textContent = "";
          const words = text ? text.split(" ") : [];
          words.forEach((word, i) => {
            const span = { className: "aws-pip-seq-word", textContent: word, classList: { add() {
            }, remove() {
            } } };
            if (typeof document !== "undefined" && document.createElement) {
              const node = document.createElement("span");
              node.className = "aws-pip-seq-word";
              node.textContent = word;
              el.appendChild(node);
              if (i !== words.length - 1) el.appendChild(document.createTextNode(" "));
            } else {
              el.appendChild(span);
            }
          });
          if (typeof el.querySelectorAll === "function") {
            return Array.prototype.slice.call(el.querySelectorAll(".aws-pip-seq-word"));
          }
          return [];
        }
        function animateIn() {
          if (hidden || !animate) {
            if (image && image.classList) image.classList.add("aws-pip-is-visible");
            return;
          }
          if (image && image.classList) image.classList.add("aws-pip-seq-image");
          const words = prepareWords(title);
          words.forEach((word, i) => {
            timers.setTimeout(() => {
              if (word.classList) word.classList.add("aws-pip-is-visible");
            }, i * PIP_WORD_STEP_MS);
          });
          const titleDone = Math.max(0, words.length - 1) * PIP_WORD_STEP_MS + 560;
          timers.setTimeout(() => {
            if (image && image.classList) image.classList.add("aws-pip-is-visible");
          }, Math.min(titleDone + 120, 900));
          timers.setTimeout(() => {
            if (title && title.dataset && title.dataset.raw) title.textContent = title.dataset.raw;
          }, titleDone);
        }
        function render(item) {
          if (!item || hidden) return;
          currentItem = item;
          if (link) {
            link.href = item.url || "#";
            if (typeof link.setAttribute === "function") link.setAttribute("href", item.url || "#");
          }
          if (title) {
            title.textContent = item.title || t("pip.fallbackTitle");
            fitTitle(title);
          }
          if (image) {
            renderedSrc = preloaded[item.slug] || pickImage(item, lastImageByKey, random);
            delete preloaded[item.slug];
            image.src = renderedSrc;
            image.alt = t("pip.imageAlt", { title: item.title || t("pip.fallbackImageTitle") });
          }
          preloadNext();
        }
        function preloadNext() {
          if (typeof Image !== "function" || !session) return;
          const next = session.order[session.index + 1];
          if (!next || preloaded[next.slug]) return;
          const src = pickImage(next, lastImageByKey, random);
          if (!src) return;
          preloaded[next.slug] = src;
          const img = new Image();
          img.decoding = "async";
          img.src = src;
        }
        function loadCurrentImage(item) {
          const tried = /* @__PURE__ */ new Set([renderedSrc]);
          const attempt = () => imageReady(image).then((ok) => {
            if (ok || hidden) return ok;
            const nextSrc = (item.images || []).find((src) => src && !tried.has(src));
            if (!nextSrc) return false;
            tried.add(nextSrc);
            renderedSrc = nextSrc;
            image.src = nextSrc;
            return attempt();
          });
          return attempt();
        }
        function pageReady() {
          const started = Date.now();
          return new Promise((resolve) => {
            const check = () => {
              if (hidden) return;
              const loaded = document.readyState === "complete";
              if (loaded && !pageFeedPending(document) || Date.now() - started > PIP_READY_MAX_MS) {
                resolve();
                return;
              }
              timers.setTimeout(check, PIP_READY_POLL_MS);
            };
            check();
          });
        }
        function scheduleNext() {
          if (hidden || !session || session.phase !== "running") return;
          timers.setTimeout(() => {
            if (hidden || !session || session.phase !== "running") return;
            if (root.classList && typeof root.classList.add === "function" && animate) {
              root.classList.add("aws-pip-is-fading");
            }
            timers.setTimeout(() => {
              if (hidden) return;
              clearSeqState();
              const stepped = session.advance();
              if (stepped.hidden || stepped.done) {
                hideWidget("complete");
                return;
              }
              render(stepped.item);
              trackPipEvent("aws_pip_rotate", { item_index: stepped.index });
              animateIn();
              scheduleNext();
            }, animate ? PIP_FADE_MS : 0);
          }, PIP_VISIBLE_MS);
        }
        function beginCycle(items) {
          if (cycleStarted || hidden) return false;
          const usable = coerceItems(items);
          session = createPipViralSession(usable, { random });
          const started = session.start();
          if (!started.ok) {
            hideWidget(started.reason);
            return false;
          }
          cycleStarted = true;
          if (typeof root.removeAttribute === "function") {
            root.removeAttribute("hidden");
            root.removeAttribute("inert");
            root.removeAttribute("aria-hidden");
          }
          render(started.item);
          const reveal = (delay) => timers.setTimeout(() => {
            if (hidden) return;
            if (root.classList && typeof root.classList.remove === "function") {
              root.classList.remove("aws-pip-hidden");
            }
            trackPipEvent("aws_pip_view", { item_index: 0 });
            animateIn();
            scheduleNext();
          }, delay);
          if (typeof document === "undefined" || !image || opts.skipReady) {
            reveal(opts.initialDelayMs == null ? PIP_INITIAL_DELAY_MS : opts.initialDelayMs);
            return true;
          }
          Promise.all([loadCurrentImage(started.item), pageReady()]).then(([ok]) => {
            if (hidden) return;
            if (!ok) {
              hideWidget("image-error");
              return;
            }
            reveal(opts.initialDelayMs == null ? PIP_READY_DELAY_MS : opts.initialDelayMs);
          });
          return true;
        }
        function trackPipClickOnce() {
          if (hidden) return;
          const now = Date.now();
          if (now - lastClickTrackAt < 500) return;
          lastClickTrackAt = now;
          trackPipEvent("aws_pip_click", { item_index: session ? session.index : 0 });
        }
        function onClose(ev) {
          if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
          trackPipEvent("aws_pip_close", { item_index: session ? session.index : 0 });
          hideWidget("close");
        }
        on(link, "pointerdown", trackPipClickOnce, true);
        on(link, "click", trackPipClickOnce, true);
        on(closeBtn, "click", onClose, false);
        const defaultItems = coerceItems(parseJsonList(root.dataset && root.dataset.items, []));
        const token = ++loadGeneration;
        const loader = opts.loadItems ? Promise.resolve(opts.loadItems()) : loadItemsFromCdn(root, opts.fetch);
        Promise.resolve(loader).then((cdnItems) => {
          if (token !== loadGeneration) return;
          const next = Array.isArray(cdnItems) && cdnItems.length ? cdnItems : defaultItems;
          beginCycle(next);
        });
        return {
          hide: hideWidget,
          isHidden() {
            return hidden;
          },
          isInteractive() {
            return !hidden && session && session.isInteractive();
          },
          getSession() {
            return session;
          },
          beginCycle
        };
      }
      function bootPipViral(root, options) {
        return mountPipViral(root, options);
      }
      var api = {
        PIP_INITIAL_DELAY_MS,
        PIP_VISIBLE_MS,
        PIP_FADE_MS,
        PIP_WORD_STEP_MS,
        PIP_READY_DELAY_MS,
        pageFeedPending,
        imageReady,
        fitTitle,
        prefersReducedMotion,
        shouldAnimateSequence,
        normalizeItem,
        coerceItems,
        shuffleOnce,
        shownHasRepeat,
        createPipViralSession,
        applyInactiveWidget,
        pickImage,
        normalizeCdnUrl,
        loadItemsFromCdn,
        mountPipViral,
        bootPipViral
      };
      if (typeof window !== "undefined") {
        window.awtPipViral = api;
      }
      module.exports = api;
    }
  });

  // src/js/lib/shuffle.js
  var require_shuffle = __commonJS({
    "src/js/lib/shuffle.js"(exports, module) {
      function shuffleCopy(items, random) {
        const arr = Array.isArray(items) ? items.slice() : [];
        const rand = typeof random === "function" ? random : Math.random;
        for (let i = arr.length - 1; i > 0; i -= 1) {
          const j = Math.floor(rand() * (i + 1));
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
        }
        return arr;
      }
      function shuffleInPlace(items, random) {
        const arr = Array.isArray(items) ? items : [];
        const rand = typeof random === "function" ? random : Math.random;
        for (let i = arr.length - 1; i > 0; i -= 1) {
          const j = Math.floor(rand() * (i + 1));
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
        }
        return arr;
      }
      function pickRandom(items, random) {
        const arr = Array.isArray(items) ? items : [];
        if (!arr.length) return void 0;
        const rand = typeof random === "function" ? random : Math.random;
        return arr[Math.floor(rand() * arr.length)];
      }
      function sampleCopy(items, count, random) {
        const size = Number(count);
        const n = Number.isFinite(size) ? Math.max(0, Math.floor(size)) : 0;
        return shuffleCopy(items, random).slice(0, n);
      }
      module.exports = {
        shuffleCopy,
        shuffleInPlace,
        pickRandom,
        sampleCopy
      };
    }
  });

  // src/js/components/viral-slideshow.js
  var require_viral_slideshow = __commonJS({
    "src/js/components/viral-slideshow.js"(exports, module) {
      var { normalizeItem, coerceItems: coercePipItems } = require_pip_viral();
      var { shuffleCopy, sampleCopy } = require_shuffle();
      function viralSlideshow(items) {
        return {
          items: Array.isArray(items) ? items : [],
          index: 0,
          featureOrder: [],
          orderPos: 0,
          titleText: "",
          currentUrl: "#",
          currentImages: [],
          durationVisibleMs: 3600,
          wordStepMs: 70,
          cycleTimer: null,
          init() {
            this.items = this.coerceItems(this.items);
            if (this.items.length) this.startSlides();
            this.loadItemsFromCdn().then((cdnItems) => {
              if (!cdnItems.length) return;
              this.items = cdnItems;
              this.startSlides();
            });
          },
          startSlides() {
            if (!this.items.length) return;
            if (this.cycleTimer) clearTimeout(this.cycleTimer);
            this.clearSeqState();
            this.shuffleFeatureOrder();
            this.applySlide(this.nextFeatureIndex());
            if (this.$nextTick) {
              this.$nextTick(() => {
                this.animateIn();
                this.scheduleNext();
              });
            }
          },
          normalizeItem,
          coerceItems(payload) {
            return sampleCopy(coercePipItems(payload), 4);
          },
          parseCdnPaths() {
            try {
              const parsed = JSON.parse(this.$el && this.$el.dataset && this.$el.dataset.cdnPaths || "[]");
              return Array.isArray(parsed) ? parsed : [];
            } catch (e) {
              return [];
            }
          },
          normalizeUrl(base, path) {
            if (!path) return "";
            if (/^https?:\/\//i.test(path)) return path;
            if (!base) return path;
            return `${String(base).replace(/\/+$/, "")}/${String(path).replace(/^\/+/, "")}`;
          },
          async tryFetch(url) {
            try {
              const res = await fetch(url, { cache: "no-store" });
              if (!res.ok) throw new Error(`bad status ${res.status}`);
              return this.coerceItems(await res.json());
            } catch (e) {
              return [];
            }
          },
          async loadItemsFromCdn() {
            if (!this.$el) return [];
            const base = this.$el.dataset.cdnBase || "";
            const paths = this.parseCdnPaths();
            if (!paths.length) return [];
            const urls = paths.map((path) => this.normalizeUrl(base, path)).filter(Boolean);
            for (const url of urls) {
              const found = await this.tryFetch(url);
              if (found.length) return found;
            }
            return [];
          },
          shuffleFeatureOrder() {
            this.featureOrder = shuffleCopy(this.items.map((_, i) => i));
            this.orderPos = 0;
          },
          nextFeatureIndex() {
            if (!this.featureOrder.length || this.orderPos >= this.featureOrder.length) {
              this.shuffleFeatureOrder();
            }
            const idx = this.featureOrder[this.orderPos];
            this.orderPos += 1;
            return idx;
          },
          shuffleImages(images) {
            const list = Array.isArray(images) && images.length ? [...images] : [""];
            while (list.length < 5) list.push(list[0] || "");
            return shuffleCopy(list).slice(0, 5);
          },
          clearSeqState() {
            if (!this.$el) return;
            this.$el.querySelectorAll(".viral-is-visible").forEach((el) => el.classList.remove("viral-is-visible"));
            const shell = this.$el.querySelector("#viral-slide-shell");
            if (shell) shell.classList.remove("viral-is-fading");
            if (this.$refs && this.$refs.title && this.$refs.title.dataset.raw) {
              this.$refs.title.textContent = this.$refs.title.dataset.raw;
            }
          },
          prepareWords(el) {
            const text = (el.textContent || "").replace(/\s+/g, " ").trim();
            el.dataset.raw = text;
            el.textContent = "";
            const words = text ? text.split(" ") : [];
            const frag = document.createDocumentFragment();
            words.forEach((word, i) => {
              const span = document.createElement("span");
              span.className = "viral-seq-word";
              span.textContent = word;
              frag.appendChild(span);
              if (i !== words.length - 1) frag.appendChild(document.createTextNode(" "));
            });
            el.appendChild(frag);
            return Array.from(el.querySelectorAll(".viral-seq-word"));
          },
          applySlide(nextIndex) {
            const item = this.items[nextIndex] || {};
            this.index = nextIndex;
            this.titleText = item.title || "";
            this.currentUrl = item.url || "#";
            this.currentImages = this.shuffleImages(item.images);
          },
          animateIn() {
            if (!this.$refs || !this.$el) return;
            const title = this.$refs.title;
            const cta = this.$refs.cta;
            if (!title || !cta) return;
            const words = this.prepareWords(title);
            const images = Array.from(this.$el.querySelectorAll(".viral-seq-image"));
            words.forEach((word, i) => {
              setTimeout(() => word.classList.add("viral-is-visible"), i * this.wordStepMs);
            });
            const titleDone = Math.max(0, words.length - 1) * this.wordStepMs + 560;
            setTimeout(() => cta.classList.add("viral-seq-fade", "viral-is-visible"), titleDone + 120);
            images.forEach((img, i) => {
              setTimeout(() => img.classList.add("viral-is-visible"), titleDone + 280 + i * 120);
            });
          },
          animateOut() {
            const shell = this.$el && this.$el.querySelector("#viral-slide-shell");
            if (shell) shell.classList.add("viral-is-fading");
          },
          scheduleNext() {
            if (this.cycleTimer) clearTimeout(this.cycleTimer);
            this.cycleTimer = setTimeout(() => {
              this.animateOut();
              setTimeout(() => {
                this.clearSeqState();
                const next = this.nextFeatureIndex();
                this.applySlide(next);
                if (this.$nextTick) {
                  this.$nextTick(() => {
                    this.animateIn();
                    this.scheduleNext();
                  });
                }
              }, 1200);
            }, this.durationVisibleMs);
          }
        };
      }
      module.exports = { viralSlideshow };
    }
  });

  // src/js/components/tell-me-more.js
  var require_tell_me_more = __commonJS({
    "src/js/components/tell-me-more.js"(exports, module) {
      var { beacontrack } = require_tracking();
      var { getTranslator } = require_i18n();
      var { createSubscriptionState } = require_subscription();
      var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sZ2R2dnhvdXl0ZGNodmVpYWFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE5MDA1OTEsImV4cCI6MjA2NzQ3NjU5MX0.Y8QlgS1L8oaxdNuRWtAF2QnCewXUE0dS91MSt_BtU_8";
      var ENDPOINT = "https://olgdvvxouytdchveiaad.supabase.co/functions/v1/tellmemore";
      var COOLDOWN_SECONDS = 12;
      var MAX_DEPTH = 3;
      function getCooldownSeconds() {
        return COOLDOWN_SECONDS;
      }
      var postCooldowns = /* @__PURE__ */ new Map();
      var postProgressions = /* @__PURE__ */ new Map();
      var postInFlight = /* @__PURE__ */ new Map();
      var postPending = /* @__PURE__ */ new Map();
      function prepareWordReveal(html, doc) {
        const container = doc.createElement("div");
        container.innerHTML = html;
        const walker = doc.createTreeWalker(container, 4);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        const wordCount = nodes.reduce((total, node) => total + (node.nodeValue.match(/\S+/g) || []).length, 0);
        if (!wordCount) return { html, duration: 0 };
        const step = Math.min(45, 5e3 / wordCount);
        let index = 0;
        for (const node of nodes) {
          const parts = node.nodeValue.match(/\s+|\S+/g) || [];
          const fragment = doc.createDocumentFragment();
          for (const part of parts) {
            if (!/\S/.test(part)) {
              fragment.appendChild(doc.createTextNode(part));
              continue;
            }
            const word = doc.createElement("span");
            word.className = "tell-me-more-word";
            word.style.animationDelay = `${Math.round(index * step)}ms`;
            word.textContent = part;
            fragment.appendChild(word);
            index += 1;
          }
          node.parentNode.replaceChild(fragment, node);
        }
        return { html: container.innerHTML, duration: Math.round((wordCount - 1) * step + 260) };
      }
      var REPORT_REASONS = [
        { id: "inaccurate", key: "tellMore.reportReasons.inaccurate", fallback: "Inaccurate information" },
        { id: "repetitive", key: "tellMore.reportReasons.repetitive", fallback: "Repetitive content" },
        { id: "irrelevant", key: "tellMore.reportReasons.irrelevant", fallback: "Irrelevant content" },
        { id: "unsafe", key: "tellMore.reportReasons.unsafe", fallback: "Unsafe or inappropriate advice" },
        { id: "formatting", key: "tellMore.reportReasons.formatting", fallback: "Formatting problem" },
        { id: "other", key: "tellMore.reportReasons.other", fallback: "Other" }
      ];
      function tellMoreComponent(options) {
        var _a, _b, _c, _d;
        const opts = options || {};
        const translator = opts.translator || getTranslator();
        const doFetch = opts.fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
        const endpoint = opts.endpoint || ENDPOINT;
        const againLabels = translator.list("tellMore.again");
        const now = opts.now || Date.now;
        const cooldowns = opts.cooldowns || postCooldowns;
        const progressions = opts.progressions || postProgressions;
        const inFlight = opts.inFlight || postInFlight;
        const pendingMap = opts.pendingMap || postPending;
        const storage = opts.storage || (typeof sessionStorage !== "undefined" ? sessionStorage : null);
        const schedule = opts.setInterval || setInterval;
        const unschedule = opts.clearInterval || clearInterval;
        const scheduleTimeout = opts.setTimeout || setTimeout;
        const unscheduleTimeout = opts.clearTimeout || clearTimeout;
        const defaultCooldown = Number.isFinite(opts.cooldownSeconds) ? opts.cooldownSeconds : COOLDOWN_SECONDS;
        const doc = opts.document || (typeof document !== "undefined" ? document : null);
        const reducedMotion = (_c = opts.reducedMotion) != null ? _c : Boolean((_b = (_a = doc == null ? void 0 : doc.defaultView) == null ? void 0 : _a.matchMedia) == null ? void 0 : _b.call(_a, "(prefers-reduced-motion: reduce)").matches);
        const resultDelayMs = (_d = opts.resultDelayMs) != null ? _d : doc ? 650 : 0;
        const track = opts.track || beacontrack;
        const wait = (ms) => ms > 0 ? new Promise((resolve) => scheduleTimeout(resolve, ms)) : Promise.resolve();
        return {
          postid: "",
          page: "",
          scope: "section",
          depth: 0,
          startDepth: 0,
          items: [],
          additions: [],
          loading: false,
          pending: false,
          pendingTimer: null,
          pendingPromise: null,
          hasMore: true,
          error: "",
          label: "",
          cooldownLeft: 0,
          cooldownTimer: null,
          followup: null,
          exhaustedLabel: translator.t("tellMore.exhausted"),
          loadingLabel: translator.t("tellMore.loading"),
          labels: {
            like: translator.t("tellMore.like"),
            dislike: translator.t("tellMore.dislike"),
            report: translator.t("tellMore.report"),
            reported: translator.t("tellMore.reported"),
            thankFeedback: translator.t("tellMore.thankFeedback"),
            reportTitle: translator.t("tellMore.reportTitle"),
            reportCancel: translator.t("tellMore.reportCancel"),
            retry: translator.t("tellMore.retry"),
            feedbackError: translator.t("tellMore.feedbackError")
          },
          reportReasons: REPORT_REASONS.map((r) => ({
            id: r.id,
            label: translator.t(r.key) || r.fallback
          })),
          init(dataset) {
            var _a2, _b2, _c2, _d2, _e;
            if (!dataset) return;
            const d = dataset || {};
            this.postid = String(d.postid || "");
            this.page = String((_a2 = d.page) != null ? _a2 : "");
            this.scope = d.scope === "article" ? "article" : "section";
            this.startDepth = Math.max(0, Number.parseInt(d.depth || "0", 10) || 0);
            const rawMax = (_e = (_d2 = (_c2 = (_b2 = d.maxDepth) != null ? _b2 : d.threshold) != null ? _c2 : d.maxAdditions) != null ? _d2 : opts.maxDepth) != null ? _e : opts.threshold;
            this.maxDepth = Number.isInteger(Number(rawMax)) && Number(rawMax) > 0 ? Number(rawMax) : this.startDepth + MAX_DEPTH;
            this.depth = this.startDepth;
            this.hasMore = this.depth < this.maxDepth;
            this.label = this.nextLabel();
            this.pending = false;
            this.loading = false;
            this.followup = createSubscriptionState({
              fetch: doFetch,
              storage: opts.emailStorage,
              source: "tellmore",
              postId: this.postid,
              slot: `${this.scope}-${this.page}`,
              t: translator.t
            });
            this.followup.emailFieldId = () => `awt-tellmore-email-${this.postid}-${this.scope}-${this.page}`;
            this.followup.title = translator.t("tellMore.emailTitle");
            this.followup.subtitle = translator.t("tellMore.emailSubtitle");
            this.followup.offer = translator.t("tellMore.emailOffer");
            this.followup.successMessage = translator.t("tellMore.emailSuccess");
            this.restoreRequestCount();
            this.restoreCooldown();
            this.restoreProgression();
            this.refreshCooldown();
            this.cooldownTimer = schedule(() => this.refreshCooldown(), 1e3);
            if (this.cooldownTimer && this.cooldownTimer.unref) this.cooldownTimer.unref();
          },
          nextLabel() {
            const clicks = this.depth - this.startDepth;
            if (clicks === 0) {
              return translator.t("tellMore.first");
            }
            if (!againLabels.length) return translator.t("tellMore.first");
            return againLabels[(clicks - 1) % againLabels.length];
          },
          destroy() {
            if (this.cooldownTimer) unschedule(this.cooldownTimer);
            if (this.pendingTimer) unscheduleTimeout(this.pendingTimer);
            if (pendingMap.get(this.postid) === this) pendingMap.delete(this.postid);
          },
          cooldownKey() {
            return `tellmore:cooldown:${this.postid}`;
          },
          progressionKey() {
            return `tellmore:progression:${this.postid}`;
          },
          additionsKey() {
            return `tellmore:progress:v4:${this.postid}:${this.scope}:${this.resolvePage()}`;
          },
          restoreRequestCount() {
            try {
              const saved = JSON.parse(storage && storage.getItem(this.additionsKey()));
              const completed = saved == null ? void 0 : saved.completed;
              if (!Number.isInteger(completed) || completed < 0 || completed > this.maxDepth - this.startDepth) return;
              this.depth = this.startDepth + completed;
              this.hasMore = saved.hasMore !== false && this.depth < this.maxDepth;
              this.label = this.nextLabel();
            } catch (e) {
            }
          },
          saveRequestCount() {
            try {
              if (storage) storage.setItem(this.additionsKey(), JSON.stringify({
                completed: this.depth - this.startDepth,
                hasMore: this.hasMore
              }));
            } catch (e) {
            }
          },
          restoreCooldown() {
            try {
              const saved = Number(storage && storage.getItem(this.cooldownKey())) || 0;
              if (saved > (cooldowns.get(this.postid) || 0)) cooldowns.set(this.postid, saved);
            } catch (e) {
            }
          },
          restoreProgression() {
            try {
              const saved = Number(storage && storage.getItem(this.progressionKey())) || 0;
              if (saved > (progressions.get(this.postid) || 0)) {
                progressions.set(this.postid, saved);
              }
            } catch (e) {
            }
          },
          getProgression() {
            this.restoreProgression();
            return progressions.get(this.postid) || 0;
          },
          advanceProgression() {
            const next = this.getProgression() + 1;
            progressions.set(this.postid, next);
            try {
              if (storage) storage.setItem(this.progressionKey(), String(next));
            } catch (e) {
            }
            return next;
          },
          refreshCooldown() {
            this.restoreCooldown();
            const until = cooldowns.get(this.postid) || 0;
            this.cooldownLeft = Math.max(0, Math.ceil((until - now()) / 1e3));
            if (this.pending && now() >= until) {
              return this.checkPending();
            }
          },
          setCooldown(seconds) {
            var _a2;
            const sec = Math.max(0, (_a2 = Number(seconds)) != null ? _a2 : defaultCooldown);
            const until = sec > 0 ? now() + sec * 1e3 : 0;
            cooldowns.set(this.postid, until);
            try {
              if (storage) {
                if (until > 0) storage.setItem(this.cooldownKey(), String(until));
                else storage.removeItem(this.cooldownKey());
              }
            } catch (e) {
            }
            this.refreshCooldown();
          },
          buttonLabel() {
            if (this.loading || this.pending) return this.loadingLabel;
            return this.label;
          },
          resolvePage() {
            if (this.scope === "article") return -1;
            const base = Number.parseInt(this.page, 10);
            return Number.isInteger(base) && base >= 0 ? base : 1;
          },
          async request() {
            if (!doFetch) return null;
            const targetPage = this.resolvePage();
            const nextProgression = this.getProgression() + 1;
            const res = await doFetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
              body: JSON.stringify({
                postid: this.postid,
                page: targetPage,
                scope: this.scope,
                depth: this.depth,
                startDepth: this.startDepth,
                progression: nextProgression
              })
            });
            const data = await res.json().catch(() => null);
            if (res.status === 429) {
              const retry = Number(data && data.retryAfter) || Number(res.headers && res.headers.get("Retry-After")) || defaultCooldown;
              return { cooldown: true, retryAfter: retry };
            }
            if (res.status === 404 || data && data.terminal) {
              return { terminal: true, error: data == null ? void 0 : data.error, ...data };
            }
            if (!res.ok || !data) return null;
            return data;
          },
          getAddition(i) {
            if (!this.additions[i]) {
              const additionDepth = this.startDepth + i;
              this.additions[i] = {
                id: `awt-add-${this.postid}-${this.scope}-${this.resolvePage()}-${additionDepth}`,
                depth: additionDepth,
                correlationId: "",
                reaction: "",
                reporting: false,
                reported: false,
                reportReason: "",
                feedbackStatus: "idle",
                feedbackError: "",
                lastFailedAction: null,
                revealing: false
              };
            }
            return this.additions[i];
          },
          toggleReport(i) {
            const add = this.getAddition(i);
            if (add.reported) return;
            add.reporting = !add.reporting;
            add.feedbackError = "";
          },
          openReport(i) {
            const add = this.getAddition(i);
            if (add.reported) return;
            add.reporting = true;
            add.feedbackError = "";
          },
          closeReport(i) {
            const add = this.getAddition(i);
            add.reporting = false;
          },
          async sendFeedback(index, payload) {
            const addition = this.getAddition(index);
            addition.feedbackStatus = "submitting";
            addition.feedbackError = "";
            if (!doFetch) {
              addition.feedbackStatus = "error";
              addition.feedbackError = this.labels.feedbackError || translator.t("tellMore.feedbackError");
              addition.lastFailedAction = payload;
              return null;
            }
            try {
              const url = typeof window !== "undefined" && window.location ? window.location.href.slice(0, 500) : "";
              const res = await doFetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
                body: JSON.stringify({
                  action: "feedback",
                  postid: this.postid,
                  scope: this.scope,
                  page: this.resolvePage(),
                  depth: addition.depth,
                  additionId: addition.id,
                  requestId: addition.correlationId,
                  url,
                  ...payload
                })
              });
              if (!res.ok) throw new Error(`Feedback failed (${res.status})`);
              const data = await res.json().catch(() => ({}));
              addition.feedbackStatus = "submitted";
              addition.lastFailedAction = null;
              return data;
            } catch (e) {
              addition.feedbackStatus = "error";
              addition.feedbackError = this.labels.feedbackError || translator.t("tellMore.feedbackError");
              addition.lastFailedAction = payload;
              return null;
            }
          },
          async react(index, reaction) {
            const addition = this.getAddition(index);
            if (addition.reaction === reaction && addition.feedbackStatus === "submitted") return;
            addition.reaction = reaction;
            beacontrack({
              type: "tellmore_reaction",
              action: 1,
              post_id: this.postid,
              item: { scope: this.scope, page: this.page, depth: addition.depth, additionId: addition.id, reaction }
            });
            await this.sendFeedback(index, {
              type: "reaction",
              reaction,
              submissionId: `react-${this.postid}-${addition.id}-${reaction}`
            });
          },
          async submitReport(index, reason) {
            const addition = this.getAddition(index);
            addition.reporting = false;
            addition.reportReason = reason;
            beacontrack({
              type: "tellmore_report",
              action: 1,
              post_id: this.postid,
              item: { scope: this.scope, page: this.page, depth: addition.depth, additionId: addition.id, reason }
            });
            const res = await this.sendFeedback(index, {
              type: "report",
              reason,
              submissionId: `report-${this.postid}-${addition.id}-${reason}`
            });
            if (res) {
              addition.reported = true;
            }
          },
          async retryFeedback(index) {
            const addition = this.getAddition(index);
            if (!addition.lastFailedAction) return;
            const action = addition.lastFailedAction;
            if (action.type === "reaction") {
              await this.react(index, action.reaction);
            } else if (action.type === "report") {
              await this.submitReport(index, action.reason);
            }
          },
          async checkPending() {
            if (!this.pending) return;
            const until = cooldowns.get(this.postid) || 0;
            if (now() < until) return;
            if (this.pendingTimer) {
              unscheduleTimeout(this.pendingTimer);
              this.pendingTimer = null;
            }
            this.pending = false;
            if (pendingMap.get(this.postid) === this) {
              pendingMap.delete(this.postid);
            }
            this.pendingPromise = this.executeRequest();
            await this.pendingPromise;
          },
          async more() {
            this.refreshCooldown();
            if (this.loading || !this.hasMore || this.pending) return;
            if (inFlight.get(this.postid) || pendingMap.has(this.postid)) return;
            const until = cooldowns.get(this.postid) || 0;
            const remainingMs = until - now();
            track({
              type: "tellmore",
              action: 1,
              post_id: this.postid,
              item: { label: this.label, page: this.page, scope: this.scope, depth: this.depth, waited: remainingMs > 0 }
            });
            if (remainingMs > 0) {
              this.pending = true;
              pendingMap.set(this.postid, this);
              this.pendingTimer = scheduleTimeout(() => this.checkPending(), remainingMs);
              if (this.pendingTimer && this.pendingTimer.unref) this.pendingTimer.unref();
              return;
            }
            await this.executeRequest();
          },
          async executeRequest() {
            if (this.loading || !this.hasMore || inFlight.get(this.postid)) return;
            inFlight.set(this.postid, true);
            this.loading = true;
            this.error = "";
            const startedAt = now();
            let data = null;
            try {
              data = await this.request();
            } catch (e) {
              data = null;
            }
            try {
              if (data && data.cooldown) {
                this.setCooldown(data.retryAfter);
              } else if (data && data.terminal) {
                this.hasMore = false;
                this.error = "";
                this.saveRequestCount();
              } else if (data && typeof data.response === "string" && data.response.trim()) {
                if (this.items.includes(data.response)) {
                  this.hasMore = false;
                  this.saveRequestCount();
                  return;
                }
                await wait(Math.max(0, resultDelayMs - (now() - startedAt)));
                let reveal = null;
                try {
                  if (doc && !reducedMotion) reveal = prepareWordReveal(data.response, doc);
                } catch (e) {
                }
                const additionDepth = this.depth;
                const additionId = data.id || data.additionId || `awt-add-${this.postid}-${this.scope}-${this.resolvePage()}-${additionDepth}`;
                const correlationId = data.requestId || data.correlationId || "";
                this.items.push(reveal ? reveal.html : data.response);
                const existing = this.additions[this.items.length - 1];
                this.additions[this.items.length - 1] = {
                  id: additionId,
                  depth: additionDepth,
                  correlationId,
                  reaction: existing ? existing.reaction : "",
                  reporting: false,
                  reported: existing ? existing.reported : false,
                  reportReason: existing ? existing.reportReason : "",
                  feedbackStatus: existing ? existing.feedbackStatus : "idle",
                  feedbackError: "",
                  lastFailedAction: null,
                  revealing: Boolean(reveal && reveal.duration)
                };
                if (reveal && reveal.duration) {
                  await wait(reveal.duration);
                  this.items[this.items.length - 1] = data.response;
                  this.additions[this.items.length - 1].revealing = false;
                }
                this.depth += 1;
                this.hasMore = this.depth < this.maxDepth;
                this.saveRequestCount();
                this.label = this.nextLabel();
                this.advanceProgression();
                const nextCooldown = Math.max(0, Number(data.cooldownSeconds) || defaultCooldown);
                this.setCooldown(nextCooldown);
              } else if (data && data.hasMore === false) {
                this.hasMore = false;
                this.saveRequestCount();
                this.advanceProgression();
                const nextCooldown = Math.max(0, Number(data.cooldownSeconds) || defaultCooldown);
                this.setCooldown(nextCooldown);
              } else {
                this.error = translator.t("tellMore.error");
              }
            } finally {
              this.loading = false;
              inFlight.delete(this.postid);
            }
          }
        };
      }
      module.exports = {
        tellMoreComponent,
        getCooldownSeconds,
        COOLDOWN_SECONDS,
        COOLDOWN_SCHEDULE: [COOLDOWN_SECONDS],
        MAX_COOLDOWN_SECONDS: COOLDOWN_SECONDS,
        MAX_DEPTH
      };
    }
  });

  // src/js/lib/feeds.js
  var require_feeds = __commonJS({
    "src/js/lib/feeds.js"(exports, module) {
      var POSTS_CDN = "https://pub-ff359827c45e40a7b6e9bad1878cd18a.r2.dev";
      var CREATE_CONTENT_URL = "https://us-east-1.aws.data.mongodb-api.com/app/azoio-evvkb/endpoint/create";
      function postsPageUrl(category, page) {
        const prefix = category ? `${POSTS_CDN}/posts/${category}/` : `${POSTS_CDN}/posts/`;
        return `${prefix}${Number(page) || 0}.json`;
      }
      function categoryFeedUrl(slug) {
        return `${POSTS_CDN}/feed/${slug || "love"}.json`;
      }
      function postFeedUrl(postId) {
        return `${POSTS_CDN}/feed/${postId}.json`;
      }
      async function fetchJson(url, options) {
        const opts = options || {};
        const fetchFn = opts.fetch || (typeof fetch === "function" ? fetch : null);
        if (typeof fetchFn !== "function" || !url) return opts.fallback == null ? null : opts.fallback;
        try {
          const response = await fetchFn(url, opts.init);
          if (!response || !response.ok) return opts.fallback == null ? null : opts.fallback;
          if (typeof response.json === "function") return await response.json();
          if (typeof response.text === "function") {
            const text = await response.text();
            return text ? JSON.parse(text) : opts.fallback == null ? null : opts.fallback;
          }
          return opts.fallback == null ? null : opts.fallback;
        } catch (e) {
          return opts.fallback == null ? null : opts.fallback;
        }
      }
      async function firstSuccessfulJson(urls, options) {
        const list = Array.isArray(urls) ? urls : [];
        for (let i = 0; i < list.length; i += 1) {
          const data = await fetchJson(list[i], options);
          if (data != null) return data;
        }
        return options && options.fallback != null ? options.fallback : null;
      }
      function markdownToHtml(markdown, converter) {
        const text = String(markdown == null ? "" : markdown).replace(/#.*\n/, "");
        if (converter && typeof converter.makeHtml === "function") {
          return converter.makeHtml(text);
        }
        return text;
      }
      async function ensureShowdown(loadScript) {
        const loader = loadScript || (typeof globalThis.loadJs === "function" ? globalThis.loadJs : null);
        try {
          if (typeof window !== "undefined" && !window.showdown && typeof loader === "function") {
            await loader("https://cdn.jsdelivr.net/npm/showdown/dist/showdown.min.js");
          }
          if (typeof window !== "undefined" && window.showdown && !window.converter) {
            window.converter = new window.showdown.Converter();
          }
        } catch (e) {
          return null;
        }
        return typeof window !== "undefined" ? window.converter : null;
      }
      async function fetchGeneratedContent(itemId, options) {
        const opts = options || {};
        const data = await fetchJson(`${CREATE_CONTENT_URL}?id=${itemId}`, opts);
        if (!data || typeof data !== "object") return null;
        const converter = opts.converter || await ensureShowdown(opts.loadScript);
        data.html = markdownToHtml(data.content, converter);
        return data;
      }
      module.exports = {
        POSTS_CDN,
        CREATE_CONTENT_URL,
        postsPageUrl,
        categoryFeedUrl,
        postFeedUrl,
        fetchJson,
        firstSuccessfulJson,
        markdownToHtml,
        ensureShowdown,
        fetchGeneratedContent
      };
    }
  });

  // src/js/components/lists.js
  var require_lists = __commonJS({
    "src/js/components/lists.js"(exports, module) {
      var { beacontrack } = require_tracking();
      var { firstSuccessfulJson, fetchJson } = require_feeds();
      var { shuffleCopy } = require_shuffle();
      var { readPageConfig } = require_config();
      var { getTranslator } = require_i18n();
      function datasetValue(el, key, fallback) {
        if (!el || !el.dataset) return fallback;
        const value = el.dataset[key];
        return value == null || value === "" ? fallback : value;
      }
      function videos() {
        const config = readPageConfig(typeof document !== "undefined" ? document : null);
        return {
          list: [],
          displayedVideos: [],
          currentVideoId: "",
          showVideo: false,
          loadAmount: 3,
          init() {
            this.loadVideos();
          },
          loadVideos() {
            const postId = datasetValue(this.$el, "postId", config.postId || "");
            const category = datasetValue(this.$el, "category", config.postCategory || "");
            firstSuccessfulJson([
              `https://pub-24af77b4388c41c18c367526fb612109.r2.dev/${postId}.json`,
              `https://pub-24af77b4388c41c18c367526fb612109.r2.dev/${category}.json`
            ], { fallback: [] }).then((data) => {
              this.list = shuffleCopy(Array.isArray(data) ? data : []);
              this.displayedVideos = this.list.slice(0, this.loadAmount);
              this.currentVideoId = this.displayedVideos[0] && this.displayedVideos[0].videoId || null;
            });
          },
          shuffleList() {
            this.list = shuffleCopy(this.list);
          },
          updateMainVideo(videoId) {
            this.showVideo = false;
            this.currentVideoId = videoId;
            if (this.$nextTick) {
              this.$nextTick(() => {
                this.showVideo = true;
              });
            } else {
              this.showVideo = true;
            }
            beacontrack({ type: "video", action: 1, post_id: config.postId || "", item: videoId });
          },
          loadMore() {
            this.loadAmount += 3;
            this.displayedVideos = this.list.slice(0, this.loadAmount);
          }
        };
      }
      function popularstories(options) {
        const t = options && typeof options.t === "function" ? options.t : getTranslator().t;
        return {
          title: t("lists.storiesTitle"),
          list: [],
          init() {
            if (this.$el && this.$el.dataset && this.$el.dataset.title) {
              this.title = this.$el.dataset.title;
            }
            fetchJson("https://allwomenstalk.com/stories/list.json", { fallback: { items: [] } }).then((data) => {
              const items = shuffleCopy(data && data.items ? data.items : []);
              this.list = items.map((el) => {
                el.title = String(el.title || "").replace(/&#39;|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, "");
                return el;
              });
              const playerEl = typeof document !== "undefined" ? document.querySelector("amp-story-player") : null;
              if (playerEl && typeof playerEl.add === "function") {
                playerEl.add(this.list.map((el) => ({ href: el.url, title: el.title, posterImage: el.image })));
              }
            });
          },
          change(s, n) {
            const playerEl = typeof document !== "undefined" ? document.querySelector("amp-story-player") : null;
            if (playerEl && typeof playerEl.go === "function") playerEl.go(s, n);
          }
        };
      }
      function mix() {
        return {
          list: [],
          observer: null,
          init() {
            if (typeof IntersectionObserver !== "function" || !this.$el) return;
            this.observer = new IntersectionObserver((entries, observer) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  this.fetchData();
                  observer.disconnect();
                }
              });
            });
            this.observer.observe(this.$el);
          },
          async fetchData() {
            const data = await fetchJson("https://allwomenstalk.com/mix.json", { fallback: { items: [] } });
            const items = Array.isArray(data.items) ? data.items : [];
            items.forEach((item) => {
              item.title = decodeHtmlEntities(item.title);
            });
            this.list = shuffleCopy(items);
          }
        };
      }
      function decodeHtmlEntities(str) {
        if (typeof document === "undefined") return String(str == null ? "" : str);
        const tempElement = document.createElement("div");
        tempElement.innerHTML = str;
        return tempElement.textContent;
      }
      function trivia() {
        const apiUrl = "https://us-east-1.aws.data.mongodb-api.com/app/azoio-evvkb/endpoint/trivia";
        return {
          answered: [],
          title: "",
          slug: "",
          async fetchQuestions() {
            const data = await fetchJson(apiUrl, { fallback: null });
            return data ? [data] : [];
          },
          open() {
            const question = this.answered[0];
            if (!question) return;
            fetchJson(`${apiUrl}?action=click&questionId=${question._id}`, { fallback: null }).then(() => {
              window.location.href = `https://quiz.allwomenstalk.com/trivia/${this.slug}`;
            });
          },
          async loadQuestions() {
            const questions = await this.fetchQuestions();
            if (!questions[0]) return;
            this.title = getTranslator().t("lists.triviaTitle", { title: questions[0].title || "" });
            this.answered = questions;
            this.slug = questions[0].category;
          }
        };
      }
      module.exports = {
        videos,
        popularstories,
        mix,
        trivia,
        decodeHtmlEntities
      };
    }
  });

  // src/js/lib/spin-id-registry.json
  var require_spin_id_registry = __commonJS({
    "src/js/lib/spin-id-registry.json"(exports, module) {
      module.exports = {
        stories: [
          {
            id: "best-places-for-women-to-get-tattoos",
            keys: [
              "|best places for women to get tattoos"
            ],
            aliases: []
          },
          {
            id: "dating-tips-to-make-every-connection-count-love-spark",
            keys: [
              "love spark|dating tips to make every connection count"
            ],
            aliases: []
          },
          {
            id: "essential-dating-tips-for-a-strong-connection-love-spark",
            keys: [
              "love spark|essential dating tips for a strong connection"
            ],
            aliases: []
          },
          {
            id: "essential-fitness-tips-for-a-stronger-you-fit-and-strong",
            keys: [
              "fit & strong|essential fitness tips for a stronger you"
            ],
            aliases: []
          },
          {
            id: "essential-skincare-tips-for-healthy-radiant-skin-skin-glow",
            keys: [
              "skin glow|essential skincare tips for healthy, radiant skin"
            ],
            aliases: []
          },
          {
            id: "makeup-tips-every-beauty-lover-should-know-glow-up",
            keys: [
              "glow up|makeup tips every beauty lover should know"
            ],
            aliases: []
          },
          {
            id: "makeup-tips-for-a-flawless-look-glow-up",
            keys: [
              "glow up|makeup tips for a flawless look"
            ],
            aliases: []
          },
          {
            id: "simple-daily-habits-for-a-healthier-life-wellness-boost",
            keys: [
              "wellness boost|simple daily habits for a healthier life"
            ],
            aliases: []
          },
          {
            id: "simple-fitness-tips-to-elevate-your-routine-fit-and-strong",
            keys: [
              "fit & strong|simple fitness tips to elevate your routine"
            ],
            aliases: []
          },
          {
            id: "simple-steps-to-heal-yourself-emotionally-emotional-wellness",
            keys: [
              "emotional wellness|simple steps to heal yourself emotionally"
            ],
            aliases: []
          },
          {
            id: "skincare-tips-for-radiant-and-healthy-skin-skin-goals",
            keys: [
              "skin goals|skincare tips for radiant and healthy skin"
            ],
            aliases: []
          },
          {
            id: "the-power-of-inspiration-and-motivation-empower-your-inner-drive",
            keys: [
              "empower your inner drive|the power of inspiration and motivation"
            ],
            aliases: []
          },
          {
            id: "timeless-fashion-staples-for-every-woman-style-essentials",
            keys: [
              "style essentials|timeless fashion staples for every woman"
            ],
            aliases: []
          },
          {
            id: "ways-to-show-love-without-saying-i-love-you-love-language",
            keys: [
              "love language|ways to show love without saying 'i love you'"
            ],
            aliases: []
          }
        ]
      };
    }
  });

  // src/js/lib/spin-ids.js
  var require_spin_ids = __commonJS({
    "src/js/lib/spin-ids.js"(exports, module) {
      var registry = require_spin_id_registry();
      var MAX_ID_LENGTH = 72;
      function textOf(value) {
        if (Array.isArray(value)) return textOf(value[0]);
        return typeof value === "string" || typeof value === "number" ? String(value) : "";
      }
      function normalizeKeyPart(value) {
        return textOf(value).toLowerCase().replace(/\s+/g, " ").trim();
      }
      function slugify(value) {
        const slug = textOf(value).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        if (slug.length <= MAX_ID_LENGTH) return slug;
        const cut = slug.slice(0, MAX_ID_LENGTH + 1);
        const boundary = cut.lastIndexOf("-");
        return (boundary > 20 ? cut.slice(0, boundary) : slug.slice(0, MAX_ID_LENGTH)).replace(/-+$/g, "");
      }
      function coverOf(story) {
        return Array.isArray(story) && story[0] && typeof story[0] === "object" ? story[0] : null;
      }
      function spinCategoryText(cover) {
        return cover ? textOf(cover.category || cover.subheading) : "";
      }
      function spinStoryKey(story) {
        const cover = coverOf(story);
        if (!cover) return "";
        const heading = normalizeKeyPart(cover.heading);
        return heading ? `${normalizeKeyPart(spinCategoryText(cover))}|${heading}` : "";
      }
      function deriveSpinId(story) {
        const cover = coverOf(story);
        if (!cover) return "";
        return slugify(`${textOf(cover.heading)} ${spinCategoryText(cover)}`) || "";
      }
      function storyHash(story) {
        const text = JSON.stringify(story) || "";
        let hash = 2166136261;
        for (let i = 0; i < text.length; i += 1) {
          hash ^= text.charCodeAt(i);
          hash = Math.imul(hash, 16777619) >>> 0;
        }
        return hash.toString(36).padStart(7, "0").slice(-6);
      }
      function registryEntries(source) {
        const stories = source && Array.isArray(source.stories) ? source.stories : [];
        return stories.filter((entry) => entry && typeof entry.id === "string" && entry.id);
      }
      function buildIndex(source) {
        const byKey = /* @__PURE__ */ new Map();
        const byId = /* @__PURE__ */ new Map();
        registryEntries(source).forEach((entry) => {
          byId.set(entry.id, entry.id);
          (Array.isArray(entry.keys) ? entry.keys : []).forEach((key) => {
            const normalized = String(key).split("|").map(normalizeKeyPart).join("|");
            if (!byKey.has(normalized)) byKey.set(normalized, entry.id);
          });
        });
        registryEntries(source).forEach((entry) => {
          (Array.isArray(entry.aliases) ? entry.aliases : []).forEach((alias) => {
            if (typeof alias === "string" && alias && !byId.has(alias)) byId.set(alias, entry.id);
          });
        });
        return { byKey, byId };
      }
      function assignSpinIds(spins, source = registry) {
        const stories = Array.isArray(spins) ? spins : [];
        const { byKey, byId } = buildIndex(source);
        const ids = stories.map((story) => byKey.get(spinStoryKey(story)) || "");
        const derived = stories.map((story, index) => ids[index] || !spinStoryKey(story) ? "" : deriveSpinId(story));
        const counts = derived.reduce((map, id) => id ? map.set(id, (map.get(id) || 0) + 1) : map, /* @__PURE__ */ new Map());
        const used = new Set(ids.filter(Boolean));
        return ids.map((id, index) => {
          if (id) return id;
          const base = derived[index];
          if (!base) return "";
          return counts.get(base) > 1 || byId.has(base) || used.has(base) ? `${base}-${storyHash(stories[index])}` : base;
        });
      }
      function resolveSpinId(hash, ids, source = registry) {
        const raw = String(hash == null ? "" : hash).replace(/^#/, "");
        let requested = raw;
        try {
          requested = decodeURIComponent(raw);
        } catch (e) {
        }
        requested = requested.trim().toLowerCase();
        if (!requested || !Array.isArray(ids)) return null;
        const canonical = buildIndex(source).byId.get(requested) || requested;
        const index = ids.indexOf(canonical);
        return index === -1 ? null : { index, id: canonical };
      }
      module.exports = {
        spinStoryKey,
        deriveSpinId,
        assignSpinIds,
        resolveSpinId,
        slugify,
        registry
      };
    }
  });

  // src/js/lib/spin-themes.js
  var require_spin_themes = __commonJS({
    "src/js/lib/spin-themes.js"(exports, module) {
      var PALETTES = {
        cobalt: { card: "#2B3BE5", ink: "#F4F1EA", accent: "#C8F04A" },
        violet: { card: "#5B3DF5", ink: "#FFFFFF", accent: "#FFB8E0" },
        charcoal: { card: "#141414", ink: "#F2EFE8", accent: "#FF5A36" },
        forest: { card: "#0F3D2E", ink: "#F1EDE3", accent: "#E9C46A" }
      };
      var BACKGROUNDS = {
        site: { page: "var(--bg, #f9fafb)", text: "var(--text, #111827)", muted: "var(--text-muted, #6b7280)", line: "var(--border, #e5e7eb)", field: "var(--surface, #ffffff)", dark: false },
        sand: { page: "#ECE9E2", text: "#141414", muted: "rgba(20,20,20,.62)", line: "rgba(20,20,20,.18)", field: "#FFFFFF", dark: false },
        white: { page: "#FFFFFF", text: "#141414", muted: "rgba(20,20,20,.62)", line: "rgba(20,20,20,.16)", field: "#F4F1EA", dark: false },
        dark: { page: "#1A1A1A", text: "#F4F1EA", muted: "rgba(244,241,234,.66)", line: "rgba(244,241,234,.2)", field: "#262626", dark: true }
      };
      var CARD_STYLES = ["solid", "glow", "outline"];
      var FONTS = {
        site: { head: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif', body: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif', weight: 800, tracking: "-0.03em", scale: 1 },
        geist: { head: '"Geist", "Helvetica Neue", Arial, sans-serif', body: '"Geist", "Helvetica Neue", Arial, sans-serif', weight: 600, tracking: "-0.03em", scale: 1 },
        editorial: { head: '"Instrument Serif", Georgia, "Times New Roman", serif', body: '"Geist", "Helvetica Neue", Arial, sans-serif', weight: 400, tracking: "-0.01em", scale: 1.25 },
        space: { head: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif', body: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif', weight: 500, tracking: "-0.035em", scale: 1 },
        bricolage: { head: '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif', body: '"Geist", "Helvetica Neue", Arial, sans-serif', weight: 800, tracking: "-0.04em", scale: 1 }
      };
      var TITLE_SIZES = Object.freeze({ cover: 44, content: 34 });
      var RADIUS = Object.freeze({ min: 0, max: 40, step: 2 });
      var ALIGNMENTS = ["left", "center"];
      var LIGHT_POSITIONS = Object.freeze({
        "top-left": ["0%", "0%"],
        top: ["50%", "0%"],
        "top-right": ["100%", "0%"],
        left: ["0%", "50%"],
        center: ["50%", "50%"],
        right: ["100%", "50%"],
        "bottom-left": ["0%", "100%"],
        bottom: ["50%", "100%"],
        "bottom-right": ["100%", "100%"]
      });
      var DEFAULT_SPIN_THEME = Object.freeze({
        palette: "cobalt",
        background: "site",
        style: "glow",
        font: "bricolage",
        radius: 40,
        align: "left",
        numbers: true,
        light: "top-right"
      });
      var ARCHIVE_SPIN_THEME = Object.freeze({ ...DEFAULT_SPIN_THEME, font: "site" });
      var SPIN_THEME_OPTIONS = {
        palette: Object.keys(PALETTES),
        background: Object.keys(BACKGROUNDS),
        style: CARD_STYLES,
        font: Object.keys(FONTS),
        align: ALIGNMENTS,
        light: Object.keys(LIGHT_POSITIONS)
      };
      var SPIN_THEME_STORAGE_KEY = "spinsTheme.v2";
      var LEGACY_SPIN_THEME_STORAGE_KEYS = ["spinsTheme"];
      var CARD_SHADOW = "0 1px 2px rgba(0,0,0,.06), 0 20px 40px -20px rgba(0,0,0,.25)";
      function normalizeRadius(value) {
        const number = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
        if (!Number.isFinite(number)) return null;
        const clamped = Math.min(RADIUS.max, Math.max(RADIUS.min, number));
        return Math.round(clamped / RADIUS.step) * RADIUS.step;
      }
      function normalizeSpinTheme(value, base = DEFAULT_SPIN_THEME) {
        const input = value && typeof value === "object" ? value : {};
        const theme = { ...base };
        Object.keys(SPIN_THEME_OPTIONS).forEach((key) => {
          if (SPIN_THEME_OPTIONS[key].includes(input[key])) theme[key] = input[key];
        });
        const radius = normalizeRadius(input.radius);
        if (radius !== null) theme.radius = radius;
        if (typeof input.numbers === "boolean") theme.numbers = input.numbers;
        return theme;
      }
      function isDefaultSpinTheme(theme, base = DEFAULT_SPIN_THEME) {
        const normalized = normalizeSpinTheme(theme, base);
        return Object.keys(base).every((key) => normalized[key] === base[key]);
      }
      function randomSpinTheme(random = Math.random) {
        const pick = (list) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
        const theme = {};
        Object.keys(SPIN_THEME_OPTIONS).forEach((key) => {
          theme[key] = pick(SPIN_THEME_OPTIONS[key]);
        });
        const steps = (RADIUS.max - RADIUS.min) / RADIUS.step;
        theme.radius = RADIUS.min + Math.min(steps, Math.floor(random() * (steps + 1))) * RADIUS.step;
        theme.numbers = random() >= 0.25;
        return theme;
      }
      function rgba(hex, alpha) {
        const value = parseInt(hex.slice(1), 16);
        return `rgba(${value >> 16 & 255},${value >> 8 & 255},${value & 255},${alpha})`;
      }
      function spinThemeVars(value) {
        const theme = normalizeSpinTheme(value);
        return themeVarsFor(PALETTES[theme.palette], theme);
      }
      function themeVarsFor(palette, theme) {
        const page = BACKGROUNDS[theme.background];
        const font = FONTS[theme.font];
        const outline = theme.style === "outline";
        const fg = outline ? palette.card : palette.ink;
        const [glowX, glowY] = LIGHT_POSITIONS[theme.light];
        const glow = `radial-gradient(120% 80% at ${glowX} ${glowY}, color-mix(in oklch, ${palette.accent} 45%, ${palette.card}) 0%, ${palette.card} 60%)`;
        return {
          "--spins-blue": palette.card,
          "--spins-cream": palette.ink,
          "--spins-lime": palette.accent,
          "--spins-card-color": outline ? palette.ink : palette.card,
          "--spins-card-image": theme.style === "glow" ? glow : "none",
          "--spins-glow-target-x": glowX,
          "--spins-glow-target-y": glowY,
          "--spins-card-fg": fg,
          "--spins-card-accent": outline ? palette.card : palette.accent,
          "--spins-card-border": outline ? `1.5px solid ${palette.card}` : "0 solid transparent",
          "--spins-card-shadow": outline ? "none" : CARD_SHADOW,
          "--spins-fg-soft": rgba(fg, 0.22),
          "--spins-fg-line": rgba(fg, 0.35),
          "--spins-stack-1": outline ? "transparent" : rgba(palette.card, 0.27),
          "--spins-stack-2": outline ? "transparent" : rgba(palette.card, 0.16),
          "--spins-stack-3": outline ? "transparent" : rgba(palette.card, 0.07),
          "--spins-radius": `${theme.radius}px`,
          "--spins-head-font": font.head,
          "--spins-body-font": font.body,
          "--spins-head-weight": String(font.weight),
          "--spins-head-tracking": font.tracking,
          "--spins-title-scale": String(font.scale),
          "--spins-page": page.page,
          "--spins-page-text": page.text,
          "--spins-page-muted": page.muted,
          "--spins-page-line": page.line,
          "--spins-page-field": page.field
        };
      }
      var CARD_VAR_KEYS = Object.freeze([
        "--spins-blue",
        "--spins-cream",
        "--spins-lime",
        "--spins-card-color",
        "--spins-card-image",
        "--spins-card-fg",
        "--spins-card-accent",
        "--spins-card-border",
        "--spins-fg-soft",
        "--spins-fg-line",
        "--spins-stack-1",
        "--spins-stack-2",
        "--spins-stack-3"
      ]);
      function spinCardVars(tone, value) {
        const hex = /^#[0-9a-f]{6}$/i;
        if (!tone || !hex.test(tone.card || "") || !hex.test(tone.ink || "")) return {};
        const palette = { card: tone.card, ink: tone.ink, accent: hex.test(tone.accent || "") ? tone.accent : tone.ink };
        const vars = themeVarsFor(palette, normalizeSpinTheme(value));
        const out = {};
        CARD_VAR_KEYS.forEach((key) => {
          out[key] = vars[key];
        });
        return out;
      }
      function spinThemeClasses(value) {
        const theme = normalizeSpinTheme(value);
        return [
          `spins-style-${theme.style}`,
          `spins-align-${theme.align}`,
          `spins-font-${theme.font}`,
          `spins-page-${theme.background}`,
          theme.numbers ? "" : "spins-hide-numbers"
        ].filter(Boolean).join(" ");
      }
      function defaultStorage() {
        try {
          return typeof localStorage !== "undefined" ? localStorage : null;
        } catch (e) {
          return null;
        }
      }
      function loadSpinTheme(storage = defaultStorage(), base = DEFAULT_SPIN_THEME) {
        try {
          if (storage) LEGACY_SPIN_THEME_STORAGE_KEYS.forEach((key) => storage.removeItem(key));
        } catch (e) {
        }
        try {
          const raw = storage && storage.getItem(SPIN_THEME_STORAGE_KEY);
          return normalizeSpinTheme(raw ? JSON.parse(raw) : null, base);
        } catch (e) {
          return normalizeSpinTheme(null, base);
        }
      }
      function saveSpinTheme(theme, storage = defaultStorage(), base = DEFAULT_SPIN_THEME) {
        try {
          if (!storage) return;
          if (isDefaultSpinTheme(theme, base)) storage.removeItem(SPIN_THEME_STORAGE_KEY);
          else storage.setItem(SPIN_THEME_STORAGE_KEY, JSON.stringify(normalizeSpinTheme(theme, base)));
        } catch (e) {
        }
      }
      module.exports = {
        PALETTES,
        BACKGROUNDS,
        FONTS,
        TITLE_SIZES,
        RADIUS,
        LIGHT_POSITIONS,
        DEFAULT_SPIN_THEME,
        ARCHIVE_SPIN_THEME,
        SPIN_THEME_OPTIONS,
        SPIN_THEME_STORAGE_KEY,
        LEGACY_SPIN_THEME_STORAGE_KEYS,
        normalizeRadius,
        normalizeSpinTheme,
        isDefaultSpinTheme,
        randomSpinTheme,
        spinThemeVars,
        spinCardVars,
        CARD_VAR_KEYS,
        spinThemeClasses,
        loadSpinTheme,
        saveSpinTheme
      };
    }
  });

  // src/js/lib/spin-media.js
  var require_spin_media = __commonJS({
    "src/js/lib/spin-media.js"(exports, module) {
      var { DEFAULT_SPIN_THEME } = require_spin_themes();
      var SPINS_MEDIA_BASE = "https://pub-56c58d9f0cd64f4ea0f67eba69a26e7b.r2.dev/spins/";
      var SPINS_MEDIA_MANIFEST_URL = `${SPINS_MEDIA_BASE}manifest.json`;
      var SPINS_MEDIA_MANIFEST_VERSION = 1;
      var MEDIA_THEME_PALETTES = Object.freeze({
        default: DEFAULT_SPIN_THEME.palette,
        violet: "violet",
        charcoal: "charcoal",
        forest: "forest"
      });
      var MEDIA_THEME_NAMES = Object.keys(MEDIA_THEME_PALETTES);
      function spinCategory(slide) {
        const value = slide && (slide.category || slide.subheading);
        return typeof value === "string" ? value.trim() : Array.isArray(value) ? String(value[0] || "").trim() : "";
      }
      function cleanText(value) {
        const text = Array.isArray(value) ? value[0] : value;
        return typeof text === "string" || typeof text === "number" ? String(text).replace(/\s+/g, " ").trim() : "";
      }
      function spinSlideImage(slide) {
        const value = slide && typeof slide.image === "string" ? slide.image.trim() : "";
        return /^(https?:)?\/\//i.test(value) || /^\/[^/]/.test(value) ? value : "";
      }
      function spinSlideAlt(slide) {
        if (!slide || typeof slide !== "object") return "";
        return cleanText(slide.alt) || [cleanText(slide.heading), cleanText(slide.paragraph)].filter(Boolean).join(". ");
      }
      function spinSlideBackground(slide) {
        const value = slide && typeof slide.background === "string" ? slide.background.trim() : "";
        return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : "#fff";
      }
      function isGraphicStory(story) {
        return Array.isArray(story) && Boolean(spinSlideImage(story[0]));
      }
      function spinMediaStory(story) {
        const slides = (Array.isArray(story) ? story : []).filter((slide) => slide && typeof slide === "object").map((slide) => ({ heading: cleanText(slide.heading), paragraph: cleanText(slide.paragraph) })).filter((slide) => slide.heading);
        return { category: spinCategory(Array.isArray(story) ? story[0] : null), slides };
      }
      function spinStoryFingerprint(story) {
        const { category, slides } = Array.isArray(story) || !story ? spinMediaStory(story) : { category: story.category || "", slides: story.slides || [] };
        const text = JSON.stringify({ category, slides });
        let a = 2166136261;
        let b = 3421674724;
        for (let i = 0; i < text.length; i += 1) {
          const code = text.charCodeAt(i);
          a = Math.imul(a ^ code, 16777619) >>> 0;
          b = Math.imul(b ^ code, 16777619 ^ 1540483477) >>> 0;
        }
        return `${a.toString(16).padStart(8, "0")}${b.toString(16).padStart(8, "0")}`;
      }
      function isMediaUrl(value) {
        return typeof value === "string" && value.startsWith(SPINS_MEDIA_BASE) && !/[\s"'<>]/.test(value);
      }
      function isFileEntry(entry) {
        return Boolean(entry && isMediaUrl(entry.url) && /^[0-9a-f]{64}$/.test(entry.sha256 || "") && Number(entry.bytes) > 0);
      }
      function spinDownloads(manifest, id, story) {
        const unavailable = { status: "unavailable", themes: [] };
        if (!manifest || manifest.version !== SPINS_MEDIA_MANIFEST_VERSION || !manifest.spins || !id) return unavailable;
        const entry = Object.prototype.hasOwnProperty.call(manifest.spins, id) ? manifest.spins[id] : null;
        if (!entry || !entry.themes || entry.fingerprint !== spinStoryFingerprint(story)) {
          return entry ? { status: "stale", themes: [] } : unavailable;
        }
        const themes = MEDIA_THEME_NAMES.map((name) => {
          const set = entry.themes[name];
          if (!set) return null;
          const zip = isFileEntry(set.zip) ? { url: set.zip.url, bytes: Number(set.zip.bytes) } : null;
          const video = isFileEntry(set.video) ? { url: set.video.url, bytes: Number(set.video.bytes) } : null;
          return zip || video ? { name, palette: MEDIA_THEME_PALETTES[name], zip, video } : null;
        }).filter(Boolean);
        return themes.length ? { status: "available", themes } : unavailable;
      }
      function formatMediaSize(bytes) {
        const value = Number(bytes) || 0;
        if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
        return `${Math.max(1, Math.round(value / 1024))} KB`;
      }
      module.exports = {
        SPINS_MEDIA_BASE,
        SPINS_MEDIA_MANIFEST_URL,
        SPINS_MEDIA_MANIFEST_VERSION,
        MEDIA_THEME_PALETTES,
        MEDIA_THEME_NAMES,
        spinCategory,
        spinSlideImage,
        spinSlideAlt,
        spinSlideBackground,
        isGraphicStory,
        spinMediaStory,
        spinStoryFingerprint,
        spinDownloads,
        formatMediaSize
      };
    }
  });

  // src/js/lib/spin-category.js
  var require_spin_category = __commonJS({
    "src/js/lib/spin-category.js"(exports, module) {
      var FALLBACK_SPIN_CATEGORY = "lifestyle";
      var CATEGORY_KEYWORDS = {
        makeup: ["makeup", "make-up", "lipstick", "mascara", "eyeliner", "eyeshadow", "foundation", "concealer", "primer", "blush", "bronzer", "contour", "highlighter", "brows"],
        skincare: ["skin", "skincare", "acne", "moistur", "serum", "sunscreen", "spf", "wrinkle", "complexion", "pores", "exfoliat", "cleans", "radiant"],
        hair: ["hair", "hairstyle", "curls", "shampoo", "conditioner", "braid", "ponytail"],
        nails: ["nail", "manicure", "pedicure"],
        bodyart: ["tattoo", "piercing", "henna"],
        perfumes: ["perfume", "fragrance", "scent"],
        beauty: ["beauty", "beautiful", "glamour"],
        fashion: ["fashion", "style", "stylish", "outfit", "wardrobe", "dress", "blazer", "jeans", "closet", "staple", "chic", "trend"],
        shoes: ["shoe", "sneaker", "heels", "boots", "sandals"],
        bags: ["bag", "handbag", "purse", "tote"],
        jewelry: ["jewelry", "jewellery", "necklace", "earring", "bracelet"],
        love: ["love", "dating", "date", "dates", "relationship", "romance", "romantic", "partner", "crush", "kiss", "couple", "boyfriend", "girlfriend", "flirt", "spark", "connection", "affection", "compliment"],
        wedding: ["wedding", "bride", "bridal", "engagement"],
        fitness: ["fitness", "fit", "workout", "exercise", "strength", "stronger", "gym", "muscle", "cardio", "squat", "warm-up", "training", "reps"],
        running: ["running", "runner", "marathon", "jog"],
        health: ["health", "healthy", "healthier", "wellness", "hydrat", "immun", "digestion", "vitamin", "doctor"],
        sleep: ["sleep", "insomnia", "bedtime", "nap"],
        diet: ["diet", "nutrition", "protein", "calorie"],
        weightloss: ["weight", "slim", "fat-burn"],
        mindfulness: ["mindful", "meditat", "breath", "calm", "gratitude", "emotion", "feelings", "heal", "compassion", "boundaries", "anxiety", "self-care", "mental"],
        inspiration: ["inspir", "motivat", "empower", "drive", "goal", "confiden", "success", "mindset", "dream", "positiv", "believe", "quote", "why"],
        money: ["money", "budget", "saving", "finance", "invest", "debt", "salary"],
        travel: ["travel", "trip", "vacation", "destination", "packing", "flight"],
        food: ["food", "snack", "eat"],
        cooking: ["cook", "recipe", "meal", "kitchen"],
        baking: ["bake", "baking", "cake", "cookie", "bread"],
        desserts: ["dessert", "chocolate", "sweet"],
        parenting: ["parent", "mom", "mother", "kid", "baby", "child", "toddler"],
        interior: ["decor", "interior", "home", "bedroom", "living room"],
        gardening: ["garden", "plant", "flower", "seed"],
        diy: ["diy", "craft", "handmade"],
        gifts: ["gift", "present"],
        books: ["book", "novel", "reading"],
        movies: ["movie", "film", "cinema"],
        music: ["music", "song", "playlist", "album"],
        celebs: ["celeb", "celebrity", "actress", "star"],
        funny: ["funny", "hilarious", "laugh", "meme"]
      };
      var WEIGHTS = Object.freeze({ topic: 4, cover: 2, slide: 1 });
      function text(value) {
        if (Array.isArray(value)) return value.map(text).join(" ");
        return typeof value === "string" || typeof value === "number" ? String(value) : "";
      }
      function words(value) {
        return text(value).toLowerCase().replace(/[’']/g, "'").match(/[a-z][a-z'-]*/g) || [];
      }
      function scoreText(value, weight, scores) {
        const list = words(value);
        if (!list.length) return;
        const joined = ` ${list.join(" ")} `;
        for (const [id, stems] of Object.entries(CATEGORY_KEYWORDS)) {
          for (const stem of stems) {
            const hits = stem.includes(" ") ? joined.split(` ${stem}`).length - 1 : list.filter((word) => word.startsWith(stem)).length;
            if (hits) scores[id] = (scores[id] || 0) + hits * weight;
          }
        }
      }
      function knownIds(known) {
        if (!known) return null;
        if (known instanceof Set) return known;
        if (Array.isArray(known)) return new Set(known);
        return typeof known === "object" ? new Set(Object.keys(known)) : null;
      }
      function cleanId(value) {
        return text(Array.isArray(value) ? value[0] : value).trim().toLowerCase();
      }
      function spinStoryCategory(story, known) {
        const slides = Array.isArray(story) ? story.filter((slide) => slide && typeof slide === "object") : [];
        const ids = knownIds(known);
        const allowed = (id) => Boolean(id) && (ids ? ids.has(id) : Object.prototype.hasOwnProperty.call(CATEGORY_KEYWORDS, id) || id === FALLBACK_SPIN_CATEGORY);
        const cover = slides[0] || {};
        const explicit = cleanId(cover.category);
        if (allowed(explicit)) return explicit;
        const scores = {};
        scoreText(cover.subheading, WEIGHTS.topic, scores);
        scoreText(cover.heading, WEIGHTS.cover, scores);
        slides.slice(1).forEach((slide) => {
          scoreText(slide.heading, WEIGHTS.slide, scores);
          scoreText(slide.paragraph, WEIGHTS.slide, scores);
        });
        let best = "";
        let bestScore = 0;
        for (const id of Object.keys(CATEGORY_KEYWORDS)) {
          if (allowed(id) && (scores[id] || 0) > bestScore) {
            best = id;
            bestScore = scores[id];
          }
        }
        if (best) return best;
        return !ids || ids.has(FALLBACK_SPIN_CATEGORY) ? FALLBACK_SPIN_CATEGORY : "";
      }
      function spinStoryTopic(story, categoryName) {
        const cover = Array.isArray(story) && story[0] && typeof story[0] === "object" ? story[0] : {};
        const topic = text(Array.isArray(cover.subheading) ? cover.subheading[0] : cover.subheading).replace(/\s+/g, " ").trim();
        if (!topic) return "";
        return categoryName && topic.toLowerCase() === String(categoryName).trim().toLowerCase() ? "" : topic;
      }
      module.exports = {
        CATEGORY_KEYWORDS,
        FALLBACK_SPIN_CATEGORY,
        spinStoryCategory,
        spinStoryTopic
      };
    }
  });

  // src/js/components/feeds.js
  var require_feeds2 = __commonJS({
    "src/js/components/feeds.js"(exports, module) {
      var { readPageConfig } = require_config();
      var { beacontrack } = require_tracking();
      var { getTranslator } = require_i18n();
      var { loadJs } = require_load_script();
      var { shuffleCopy, pickRandom } = require_shuffle();
      var {
        categoryFeedUrl,
        postFeedUrl,
        fetchJson: fetchFeedJson,
        firstSuccessfulJson,
        fetchGeneratedContent
      } = require_feeds();
      var { PLACEHOLDER_IMAGES } = require_placeholder_images();
      var { assignSpinIds, resolveSpinId } = require_spin_ids();
      var {
        ARCHIVE_SPIN_THEME,
        normalizeSpinTheme,
        isDefaultSpinTheme,
        randomSpinTheme,
        spinThemeVars,
        spinCardVars,
        spinThemeClasses,
        loadSpinTheme,
        saveSpinTheme
      } = require_spin_themes();
      var {
        SPINS_MEDIA_MANIFEST_URL,
        spinCategory,
        spinSlideImage,
        spinSlideAlt,
        spinSlideBackground,
        isGraphicStory,
        spinDownloads,
        formatMediaSize
      } = require_spin_media();
      var { spinStoryCategory, spinStoryTopic } = require_spin_category();
      var HUES = [0, 15, 30, 60, 90];
      var ROTATIONS = [0, 180];
      function readAttr(component, key, fallback) {
        if (component && component.$el && component.$el.dataset && component.$el.dataset[key] != null) {
          const value = component.$el.dataset[key];
          if (value !== "") return value;
        }
        return fallback;
      }
      function decorateItem(item, images) {
        const next = { ...item };
        if (!next.image) next.image = pickRandom(images && images.length ? images : PLACEHOLDER_IMAGES);
        next.hue = pickRandom(HUES);
        next.rotation = pickRandom(ROTATIONS);
        if (next.outline && next.outline.length > 4) {
          const length = next.outline.length;
          next.outline = next.outline.slice(0, 3);
          next.outline.push(`... ${length - 3} more ...`);
        }
        return next;
      }
      function infinity() {
        const config = readPageConfig(typeof document !== "undefined" ? document : null);
        return {
          type: "feed",
          list: [],
          url: "",
          postid: "",
          category: "love",
          index: 0,
          page: 0,
          bg: PLACEHOLDER_IMAGES.slice(),
          currentTitle: null,
          feed: [],
          loading: false,
          rotation: true,
          currentIndex: 0,
          mode: "article",
          init() {
            this.mode = readAttr(this, "mode", "article");
            this.type = readAttr(this, "feedType", "feed");
            this.url = readAttr(this, "postUrl", config.postUrl || "");
            this.postid = readAttr(this, "postId", config.postId || "");
            this.category = readAttr(this, "category", config.postCategory || "love");
            if (this.mode === "archive") {
              this.loadArchiveList();
              return;
            }
            if (this.mode === "infeed") {
              this.loadInfeedList();
              return;
            }
            this.observeInfinity();
          },
          observeInfinity() {
            if (!this.$nextTick) {
              this.loadList();
              return;
            }
            this.$nextTick(() => {
              const infinityElement = typeof document !== "undefined" ? document.getElementById("infinity") : this.$el;
              if (!infinityElement || typeof IntersectionObserver !== "function") {
                this.loadList();
                return;
              }
              const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                  if (entry.isIntersecting) {
                    this.loadList();
                    observer.unobserve(entry.target);
                    beacontrack({
                      type: "infinityinview",
                      action: 0,
                      post_id: this.postid,
                      item: { label: "inview", page: window.location.href }
                    });
                  }
                });
              }, { threshold: 0.1 });
              observer.observe(infinityElement);
            });
          },
          async loadList() {
            const data = await firstSuccessfulJson(
              [postFeedUrl(this.postid), categoryFeedUrl(this.category)],
              { fallback: [] }
            );
            const rows = Array.isArray(data) ? data.filter((item) => item.url !== this.url) : [];
            const decorated = rows.map((item) => decorateItem(item, this.bg));
            this.list.push(...decorated);
          },
          async loadArchiveList() {
            const data = await fetchFeedJson(categoryFeedUrl(this.category), { fallback: [] });
            this.list = shuffleCopy((Array.isArray(data) ? data : []).map((item) => decorateItem(item, this.bg)));
            this.currentTitle = this.list[0] || null;
          },
          async loadInfeedList() {
            const data = await firstSuccessfulJson(
              [categoryFeedUrl(this.category), categoryFeedUrl("love")],
              { fallback: [] }
            );
            const rows = shuffleCopy(Array.isArray(data) ? data.filter((item) => item.url !== this.url) : []);
            this.list = this.list.concat(rows.map((item) => decorateItem(item, this.bg)));
          },
          async getContent(item) {
            this.loading = true;
            this.rotation = false;
            const data = await fetchGeneratedContent(item && item._id, { loadScript: loadJs });
            this.loading = false;
            return data;
          },
          async select(item) {
            beacontrack({
              type: "infinity",
              action: 1,
              post_id: this.postid,
              item: { label: "expand", page: typeof window !== "undefined" ? window.location.href : "", item: item && item.title }
            });
            this.currentTitle = { ...item, ...await this.getContent(item) };
          },
          async selectTitle(index) {
            this.currentTitle = this.list[index];
            await this.getContent(this.currentTitle);
          },
          subscribe: [""],
          cta: [""]
        };
      }
      function normalizeSpinSearch(value) {
        return String(value == null ? "" : value).toLowerCase().replace(/\s+/g, " ").trim();
      }
      function spinFieldText(value) {
        if (Array.isArray(value)) return value.map(spinFieldText).join(" ");
        return typeof value === "string" || typeof value === "number" ? String(value) : "";
      }
      function spinSearchText(story) {
        if (!Array.isArray(story)) return "";
        return normalizeSpinSearch(story.map((slide) => slide && typeof slide === "object" ? [slide.heading, slide.category, slide.subheading, slide.paragraph, slide.alt].map(spinFieldText).join(" ") : "").join(" "));
      }
      function filterSpinStories(spins, query) {
        const needle = normalizeSpinSearch(query);
        const stories = Array.isArray(spins) ? spins : [];
        return stories.reduce((matches, story, index) => {
          if (Array.isArray(story) && story[0] && (!needle || spinSearchText(story).includes(needle))) matches.push(index);
          return matches;
        }, []);
      }
      var SPINS_SHARE_BASE = "https://allwomenstalk.com/spins/";
      function spinShareUrl(id) {
        return `${SPINS_SHARE_BASE}#${encodeURIComponent(id)}`;
      }
      function currentHash() {
        return typeof window !== "undefined" && window.location ? window.location.hash.replace(/^#/, "") : "";
      }
      function setHistory(method, state, hash) {
        if (typeof window === "undefined" || !window.history || typeof window.history[method] !== "function") return;
        const { pathname, search } = window.location;
        window.history[method](state, "", `${pathname}${search}${hash ? `#${encodeURIComponent(hash)}` : ""}`);
      }
      function parseMap(json) {
        try {
          const value = json ? JSON.parse(json) : null;
          return value && typeof value === "object" && !Array.isArray(value) ? value : {};
        } catch (e) {
          return {};
        }
      }
      function parseStories(json) {
        if (!json) return [];
        try {
          const data = JSON.parse(json);
          return Array.isArray(data) ? data.filter((story) => Array.isArray(story) && story[0]) : [];
        } catch (e) {
          return [];
        }
      }
      function spinsdata() {
        const config = readPageConfig(typeof document !== "undefined" ? document : null);
        return {
          spins: [],
          blocks: [],
          isList: true,
          position: 0,
          storyCategory: "",
          archive: false,
          // Stories embedded in the page (data-stories) shown ahead of the live
          // feed, e.g. graphic spins previewed before they are in the feed. They
          // are never tracked.
          featured: [],
          // Stories embedded in the page (data-extra), e.g. a rotating sample of
          // quote spins, shuffled in with the live feed.
          extra: [],
          loading: true,
          error: false,
          query: "",
          total: 0,
          ids: [],
          // Archive cards are read in place: slide positions are keyed by story
          // index so search filtering and clearing never reset them.
          slideIndexes: {},
          turned: {},
          tracked: {},
          slideStatus: "",
          missingStory: false,
          // Last URL hash handled, so the popstate + hashchange pair that one
          // Back/Forward step fires is only acted on once.
          syncedHash: "",
          shareId: "",
          shareStatus: "",
          shareFallbackUrl: "",
          mediaManifest: null,
          mediaLoading: false,
          theme: { ...ARCHIVE_SPIN_THEME },
          themePanel: "",
          // Site category per story (archive only): its band/ink colour the card,
          // its wordmark sits beside the story's own topic, and the chip rail
          // filters by it. `tones` and `categoryNames` come from the page.
          tones: {},
          categoryNames: {},
          storyCategories: [],
          category: "",
          async init() {
            this.archive = Boolean(this.$el && this.$el.dataset && this.$el.dataset.archive === "true");
            this.featured = parseStories(this.$el && this.$el.dataset && this.$el.dataset.stories);
            this.extra = parseStories(this.$el && this.$el.dataset && this.$el.dataset.extra);
            if (this.archive) {
              this.tones = parseMap(this.$el.dataset.tones);
              this.categoryNames = parseMap(this.$el.dataset.categoryNames);
              this.theme = loadSpinTheme(void 0, ARCHIVE_SPIN_THEME);
              this.syncPageTheme();
            }
            if (this.archive && typeof window !== "undefined") {
              const sync = () => this.syncFromHash();
              window.addEventListener("popstate", sync);
              window.addEventListener("hashchange", sync);
            }
            if (this.archive) this.loadMedia();
            await this.load();
            this.setupScrollTracking();
            this.$nextTick(() => this.setupCardReveal());
          },
          load() {
            const archive = this.archive;
            this.loading = true;
            this.error = false;
            return fetch("https://spins.azo.workers.dev", {
              method: "GET",
              headers: {
                category: config.postCategory || "",
                postid: config.postId || "",
                url: config.postUrl || ""
              }
            }).then((r) => r.ok ? r.json() : Promise.reject(r.statusText)).then((data) => {
              if (!Array.isArray(data)) throw new Error("Invalid spins feed");
              this.spins = archive ? data : [...this.featured, ...shuffleCopy([...data, ...this.extra])];
              if (archive) {
                this.ids = assignSpinIds(this.spins);
                this.storyCategories = this.spins.map((story) => spinStoryCategory(story, Object.keys(this.tones).length ? this.tones : null));
              }
              this.loading = false;
              this.list();
              if (archive) this.syncFromHash(true);
              if (!archive && this.spins[0] && this.spins[0][0]) this.display(0, true);
            }).catch(() => {
              this.loading = false;
              this.error = true;
              if (!archive && (this.featured.length || this.extra.length)) {
                this.spins = [...this.featured, ...shuffleCopy(this.extra)];
                this.list();
                this.display(0, true);
              }
            });
          },
          slideImage(slide) {
            return spinSlideImage(slide);
          },
          slideAlt(slide) {
            return spinSlideAlt(slide);
          },
          slideBackground(slide) {
            return spinSlideBackground(slide);
          },
          // A slide may carry its own top-left label (e.g. a quote's author);
          // otherwise the story's category is shown.
          slideCategory(slide) {
            return spinCategory(slide) || this.storyCategory;
          },
          // Published downloads are optional: a missing or unreadable manifest only
          // turns a story's download list into an unavailable note.
          loadMedia() {
            this.mediaLoading = true;
            return fetch(SPINS_MEDIA_MANIFEST_URL).then((r) => r.ok ? r.json() : null).catch(() => null).then((data) => {
              this.mediaManifest = data && typeof data === "object" ? data : null;
              this.mediaLoading = false;
            });
          },
          cardDownloads(storyIndex) {
            return spinDownloads(this.mediaManifest, this.ids[storyIndex] || "", this.spins[storyIndex]);
          },
          downloadLabel(theme) {
            return getTranslator().t(`spins.theme.options.${theme.palette}`);
          },
          downloadSize(file) {
            return formatMediaSize(file && file.bytes);
          },
          get searching() {
            return normalizeSpinSearch(this.query) !== "" || Boolean(this.category);
          },
          categoryName(id) {
            return this.categoryNames[id] || (id ? id.charAt(0).toUpperCase() + id.slice(1) : "");
          },
          // Chip rail: every category with stories, most stories first.
          get categoryChips() {
            const counts = {};
            this.storyCategories.forEach((id) => {
              if (id) counts[id] = (counts[id] || 0) + 1;
            });
            return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || this.categoryName(a).localeCompare(this.categoryName(b))).map((id) => ({ id, name: this.categoryName(id), count: counts[id] }));
          },
          setCategory(id) {
            this.category = this.category === id ? "" : id || "";
            this.list();
          },
          chipStyle(id) {
            const tone = this.tones[id];
            return tone ? `--c:${tone[0]};--k:${tone[1]}` : "";
          },
          // Category colours on top of the visitor's style/light choices.
          cardStyle(block) {
            const tone = this.tones[block.category];
            return tone ? spinCardVars({ card: tone[0], ink: tone[1] }, this.theme) : {};
          },
          get resultCount() {
            return this.isList ? this.blocks.length : 0;
          },
          search() {
            if (this.isList) this.list();
          },
          clearSearch() {
            this.query = "";
            this.category = "";
            this.search();
            const input = this.$refs && this.$refs.search;
            if (input && typeof input.focus === "function") input.focus();
          },
          async display(index, notrack) {
            const story = this.spins[index];
            if (!story) return;
            const track = typeof document !== "undefined" ? document.getElementById("spinblocks") : null;
            if (!notrack && track && track.scrollLeft > 16) {
              if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
                track.scrollTo({ left: 0 });
              } else {
                track.scrollTo({ left: 0, behavior: "smooth" });
                await new Promise((resolve) => {
                  const started = performance.now();
                  const check = () => {
                    if (track.scrollLeft <= 1 || performance.now() - started > 950) resolve();
                    else requestAnimationFrame(check);
                  };
                  requestAnimationFrame(check);
                });
              }
            }
            this.blocks = story;
            this.position = 0;
            this.storyCategory = spinCategory(story[0]);
            this.isList = false;
            this.$nextTick(() => track == null ? void 0 : track.scrollTo({ left: 0 }));
            if (!notrack && index >= this.featured.length) beacontrack({ type: "spins", action: 1, post_id: config.postId || "", item: story[0] });
          },
          // Archive grid reading: each card shows one slide of its story, starting
          // at the cover (index 0) and wrapping back to it after the final slide.
          slideAt(storyIndex) {
            return this.slideIndexes[storyIndex] || 0;
          },
          slideCount(storyIndex) {
            const story = this.spins[storyIndex];
            return Array.isArray(story) ? story.length : 0;
          },
          cardSlide(storyIndex) {
            const story = this.spins[storyIndex];
            return Array.isArray(story) && story[this.slideAt(storyIndex)] || {};
          },
          goToSlide(storyIndex, slideIndex) {
            const count = this.slideCount(storyIndex);
            if (!count) return;
            const next = (slideIndex % count + count) % count;
            if (next === this.slideAt(storyIndex)) return;
            this.slideIndexes = { ...this.slideIndexes, [storyIndex]: next };
            this.turned = { ...this.turned, [storyIndex]: true };
            this.markStory(storyIndex);
            const story = this.spins[storyIndex];
            const slide = story[next] || {};
            this.slideStatus = getTranslator().t("spins.slideStatus", {
              title: story[0].heading || getTranslator().t("spins.storyFallback"),
              current: next + 1,
              total: count,
              text: [slide.heading, next > 0 && slide.paragraph ? slide.paragraph.trim() : ""].filter(Boolean).join(". ")
            });
            if (!this.tracked[storyIndex]) {
              this.tracked = { ...this.tracked, [storyIndex]: true };
              beacontrack({ type: "spins", action: 1, post_id: config.postId || "", item: story[0] });
            }
          },
          advanceSlide(storyIndex) {
            this.goToSlide(storyIndex, this.slideAt(storyIndex) + 1);
          },
          // Previous/Next buttons and arrow keys stop at the ends; only the card
          // surface (and Next on the final slide) wraps back to the cover.
          stepSlide(storyIndex, delta) {
            const target = this.slideAt(storyIndex) + delta;
            if (target < 0 || target >= this.slideCount(storyIndex)) return;
            this.goToSlide(storyIndex, target);
          },
          // The first interaction with a card adds a history entry for its story,
          // so Back/Forward return to the cards a reader has visited. Turning more
          // slides on the same card adds nothing: the hash names a story only.
          markStory(storyIndex) {
            const id = this.ids[storyIndex];
            if (!this.archive || !id || currentHash() === encodeURIComponent(id)) return;
            this.missingStory = false;
            this.syncedHash = encodeURIComponent(id);
            setHistory("pushState", null, id);
          },
          // A `#<spin-id>` link (on load, or via Back/Forward) brings its card into
          // view and focuses it, clearing a search that would hide it. A direct
          // link opens the story at its cover. Hashes that name an element on the
          // page are ordinary anchors.
          syncFromHash(fromLoad) {
            if (!this.archive || this.loading || this.error) return;
            const hash = currentHash();
            if (!fromLoad && hash === this.syncedHash) return;
            this.syncedHash = hash;
            if (!hash) return;
            if (typeof document !== "undefined" && document.getElementById(hash)) return;
            const match = resolveSpinId(hash, this.ids);
            if (!match) {
              this.missingStory = true;
              this.syncedHash = "";
              setHistory("replaceState", null, "");
              return;
            }
            this.missingStory = false;
            if (match.id !== hash) {
              this.syncedHash = encodeURIComponent(match.id);
              setHistory("replaceState", typeof window !== "undefined" ? window.history.state : null, match.id);
            }
            if (fromLoad && this.slideAt(match.index) !== 0) {
              this.slideIndexes = { ...this.slideIndexes, [match.index]: 0 };
            }
            if (!this.blocks.some((block) => block.storyIndex === match.index)) {
              this.query = "";
              this.category = "";
              this.list();
            }
            if (this.$nextTick) {
              this.$nextTick(() => {
                const card = typeof document !== "undefined" ? document.querySelector(`[data-spin-id="${match.id}"] .spins-card-open`) : null;
                if (!card) return;
                card.focus({ preventScroll: true });
                const smooth = !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
                card.closest(".spins-grid-item").scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
              });
            }
            return match;
          },
          get canNativeShare() {
            return typeof navigator !== "undefined" && typeof navigator.share === "function";
          },
          // Sharing never changes the card's slide.
          async shareStory(storyIndex) {
            const id = this.ids[storyIndex];
            if (!id) return;
            const url = spinShareUrl(id);
            const t = getTranslator().t;
            this.shareId = id;
            this.shareStatus = "";
            this.shareFallbackUrl = "";
            if (this.canNativeShare) {
              try {
                await navigator.share({ title: this.spins[storyIndex][0] && this.spins[storyIndex][0].heading || t("spins.storyFallback"), url });
                return;
              } catch (error) {
                if (error && error.name === "AbortError") return;
              }
            }
            try {
              await navigator.clipboard.writeText(url);
              this.shareStatus = t("spins.linkCopied");
            } catch (e) {
              this.shareStatus = t("spins.copyFailed");
              this.shareFallbackUrl = url;
            }
          },
          // Visitor theme (archive only; embedded widgets keep the stylesheet
          // defaults). `themePanel` is "grid" while the single panel is open.
          get themeVars() {
            return this.archive ? spinThemeVars(this.theme) : {};
          },
          get themeClass() {
            return this.archive ? spinThemeClasses(this.theme) : "";
          },
          get themeIsDefault() {
            return isDefaultSpinTheme(this.theme, ARCHIVE_SPIN_THEME);
          },
          setTheme(key, value) {
            this.theme = normalizeSpinTheme({ ...this.theme, [key]: value }, ARCHIVE_SPIN_THEME);
            saveSpinTheme(this.theme, void 0, ARCHIVE_SPIN_THEME);
            this.syncPageTheme();
          },
          // The archive page around the grid (.spins-archive-page) takes the same
          // background, so header and grid always read as one surface.
          syncPageTheme() {
            const page = this.archive && typeof document !== "undefined" ? document.querySelector(".spins-archive-page") : null;
            if (!page) return;
            const vars = spinThemeVars(this.theme);
            for (const key of ["--spins-page", "--spins-page-text", "--spins-page-muted"]) page.style.setProperty(key, vars[key]);
          },
          randomTheme(random) {
            const roll = () => normalizeSpinTheme({ ...randomSpinTheme(random), palette: this.theme.palette }, ARCHIVE_SPIN_THEME);
            let next = roll();
            for (let tries = 0; tries < 5 && JSON.stringify(next) === JSON.stringify(this.theme); tries++) {
              next = roll();
            }
            this.theme = next;
            saveSpinTheme(this.theme, void 0, ARCHIVE_SPIN_THEME);
            this.syncPageTheme();
          },
          resetTheme() {
            this.theme = { ...ARCHIVE_SPIN_THEME };
            saveSpinTheme(this.theme, void 0, ARCHIVE_SPIN_THEME);
            this.syncPageTheme();
          },
          toggleThemePanel(name) {
            this.themePanel = this.themePanel === name ? "" : name;
          },
          scrollNext(index) {
            const track = typeof document !== "undefined" ? document.getElementById("spinblocks") : null;
            const nextCard = track == null ? void 0 : track.querySelectorAll(".spins-card")[index + 1];
            if (!nextCard) return;
            const left = track.scrollLeft + nextCard.getBoundingClientRect().left - track.getBoundingClientRect().left;
            track.scrollTo({ left, behavior: "smooth" });
          },
          list() {
            const spins = Array.isArray(this.spins) ? this.spins : [];
            this.total = filterSpinStories(spins, "").length;
            const category = this.archive ? this.category : "";
            this.blocks = filterSpinStories(spins, this.archive ? this.query : "").filter((storyIndex) => !category || this.storyCategories[storyIndex] === category).map((storyIndex) => {
              const id = this.storyCategories[storyIndex] || "";
              return { ...spins[storyIndex][0], slides: spins[storyIndex].length, storyIndex, spinId: this.ids[storyIndex] || "", categoryLabel: spinCategory(spins[storyIndex][0]), graphic: isGraphicStory(spins[storyIndex]), category: id, categoryName: this.categoryName(id), topic: spinStoryTopic(spins[storyIndex], this.categoryName(id)) };
            });
            this.position = 0;
            this.isList = true;
            if (this.$nextTick) this.$nextTick(() => {
              var _a;
              return (_a = document.getElementById("spinblocks")) == null ? void 0 : _a.scrollTo({ left: 0 });
            });
          },
          setupCardReveal() {
            const track = this.$el.querySelector("#spinblocks");
            if (!track) return;
            if (typeof IntersectionObserver !== "function" || typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            this.$el.classList.add("spins-reveal-ready");
            const inTrack = /* @__PURE__ */ new Set();
            const pending = /* @__PURE__ */ new WeakSet();
            const root = this.archive ? null : track;
            let widgetInView = this.archive;
            const order = (card) => Array.prototype.indexOf.call(track.children, card.closest(".spins-grid-item") || card);
            const reveal = () => {
              if (!widgetInView) return;
              [...inTrack].filter((card) => card.isConnected && !card.classList.contains("spins-card-visible") && !pending.has(card)).sort((a, b) => order(a) - order(b)).forEach((card, index) => {
                pending.add(card);
                setTimeout(() => {
                  pending.delete(card);
                  if (widgetInView && inTrack.has(card) && card.isConnected) card.classList.add("spins-card-visible");
                }, index * 135);
              });
            };
            const observer = new IntersectionObserver((entries) => {
              entries.forEach(({ target, isIntersecting }) => {
                if (isIntersecting) inTrack.add(target);
                else {
                  inTrack.delete(target);
                  target.classList.remove("spins-card-visible");
                }
              });
              reveal();
            }, { root, threshold: 0.18 });
            if (!this.archive) {
              new IntersectionObserver(([entry]) => {
                widgetInView = entry.isIntersecting;
                if (widgetInView) reveal();
                else track.querySelectorAll(".spins-card:not(.spins-cta-card)").forEach((card) => card.classList.remove("spins-card-visible"));
              }, { threshold: 0.12 }).observe(this.$el);
            }
            const watched = /* @__PURE__ */ new WeakSet();
            const watch = () => track.querySelectorAll(".spins-card:not(.spins-cta-card)").forEach((card) => {
              if (!watched.has(card)) {
                watched.add(card);
                observer.observe(card);
              }
            });
            watch();
            new MutationObserver((records) => {
              records.forEach((record) => record.removedNodes.forEach((node) => {
                if (node.nodeType !== 1) return;
                const cards = node.matches(".spins-card:not(.spins-cta-card)") ? [node] : [...node.querySelectorAll(".spins-card:not(.spins-cta-card)")];
                cards.forEach((card) => {
                  inTrack.delete(card);
                  observer.unobserve(card);
                });
              }));
              watch();
            }).observe(track, { childList: true });
          },
          setupScrollTracking() {
            const scrollContainer = typeof document !== "undefined" ? document.querySelector("#spinblocks") : null;
            if (!scrollContainer) return;
            let lastScrollLeft = 0;
            const handleScroll = () => {
              const scrollLeft = scrollContainer.scrollLeft;
              if (Math.abs(scrollLeft - lastScrollLeft) > 100) {
                lastScrollLeft = scrollLeft;
                beacontrack({ type: "spins", action: "horizontal_scroll", position: scrollLeft, post_id: config.postId || "" });
                scrollContainer.removeEventListener("scroll", handleScroll);
              }
            };
            scrollContainer.addEventListener("scroll", handleScroll);
          }
        };
      }
      function productList() {
        const config = readPageConfig(typeof document !== "undefined" ? document : null);
        return {
          products: [],
          hasFetched: false,
          init() {
            if (typeof IntersectionObserver !== "function" || !this.$el) {
              this.fetchProducts();
              return;
            }
            const observer = new IntersectionObserver((entries, obs) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting && !this.hasFetched) {
                  this.hasFetched = true;
                  this.fetchProducts();
                  obs.unobserve(entry.target);
                }
              });
            });
            observer.observe(this.$el);
          },
          fetchProducts() {
            const category = config.postCategory || "default";
            const categoryUrl = `https://pub-32f53c81c4ca4d1b9c8f46637cea8290.r2.dev/feed/${category}.json`;
            const defaultUrl = "https://pub-32f53c81c4ca4d1b9c8f46637cea8290.r2.dev/feed/default.json";
            let feed = category;
            fetch(categoryUrl).then((response) => {
              if (!response.ok) {
                feed = "default";
                return fetch(defaultUrl);
              }
              return response;
            }).then((response) => response.json()).then((data) => {
              (Array.isArray(data) ? data : []).forEach((product, index) => {
                product.link = `https://allwomenstalk.com/products/?id=${feed}-${index}`;
              });
              this.products = shuffleCopy(data);
            }).catch(() => {
            });
          },
          async select(item) {
            try {
              await fetch("https://botnotify.iniret.workers.dev/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: item.Title, price: item.MSRP })
              });
            } catch (e) {
            }
          }
        };
      }
      module.exports = {
        infinity,
        spinsdata,
        normalizeSpinSearch,
        spinSearchText,
        filterSpinStories,
        spinShareUrl,
        spinCategory,
        productList,
        decorateItem
      };
    }
  });

  // src/js/components/misc.js
  var require_misc = __commonJS({
    "src/js/components/misc.js"(exports, module) {
      var { beacontrack } = require_tracking();
      var { readPageConfig } = require_config();
      function sectionReaction(postId, section) {
        return {
          reaction: "",
          vote(reaction) {
            this.reaction = reaction;
            beacontrack({
              type: "section_reaction",
              action: 1,
              post_id: postId,
              item: { section: Number(section), reaction }
            });
          }
        };
      }
      function preferredSource() {
        const config = readPageConfig(typeof document !== "undefined" ? document : null);
        return {
          show: true,
          trackAndOpen() {
            beacontrack({ type: "preferred", post_id: config.postId || "", action: "click" });
            window.open("https://www.google.com/preferences/source?q=allwomenstalk.com", "_blank", "noopener,noreferrer");
          },
          dismiss() {
            this.show = false;
            beacontrack({ type: "preferred", post_id: config.postId || "", action: "dismiss" });
          }
        };
      }
      module.exports = {
        sectionReaction,
        preferredSource
      };
    }
  });

  // src/js/stores/site-data.js
  var require_site_data = __commonJS({
    "src/js/stores/site-data.js"(exports, module) {
      var { readPageConfig } = require_config();
      var { beacontrack } = require_tracking();
      var { getTranslator } = require_i18n();
      var { loadJs, addMultilineHtml } = require_load_script();
      var { shuffleCopy, pickRandom } = require_shuffle();
      var {
        postsPageUrl,
        categoryFeedUrl,
        fetchJson,
        fetchGeneratedContent
      } = require_feeds();
      var { PLACEHOLDER_IMAGES } = require_placeholder_images();
      var SUPABASE_URL = "https://olgdvvxouytdchveiaad.supabase.co";
      var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sZ2R2dnhvdXl0ZGNodmVpYWFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE5MDA1OTEsImV4cCI6MjA2NzQ3NjU5MX0.Y8QlgS1L8oaxdNuRWtAF2QnCewXUE0dS91MSt_BtU_8";
      function normalizeQuery(value) {
        return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      }
      var SEARCH_URL = "https://olgdvvxouytdchveiaad.supabase.co/functions/v1/search";
      var COMMENTS_URL = "https://olgdvvxouytdchveiaad.supabase.co/functions/v1/comments";
      var BANNERS_URL = "https://pub-ff359827c45e40a7b6e9bad1878cd18a.r2.dev/banners.json";
      var TITLES_URL = "https://pub-ff359827c45e40a7b6e9bad1878cd18a.r2.dev/after.json";
      var HUE_CLASSES = [
        "hue-rotate-[-30deg]",
        "hue-rotate-[30deg]",
        "hue-rotate-[45deg]",
        "hue-rotate-[60deg]",
        "hue-rotate-[90deg]",
        "hue-rotate-[180deg]",
        "hue-rotate-[240deg]",
        "hue-rotate-[270deg]",
        "hue-rotate-[300deg]"
      ];
      function pageConfigFrom(options) {
        if (options && options.pageConfig) return options.pageConfig;
        const root = options && options.document;
        return readPageConfig(root || (typeof document !== "undefined" ? document : null));
      }
      function createBannerState() {
        return {
          banner: { show: true, strong: getTranslator().t("banner.greeting"), text: "", link: "", cta: false },
          bannerinit() {
            fetchJson(BANNERS_URL, { fallback: [] }).then((data2) => {
              if (Array.isArray(data2) && data2.length) {
                this.banner = { ...shuffleCopy(data2)[0], show: true };
              }
            });
          }
        };
      }
      function createSearchState() {
        return {
          search: { show: false, query: "", results: [], quick: [], tags: [], loading: false, categories: [], pool: [] },
          async showsearch() {
            this.search.show = true;
            this.search.query = "";
            this.search.results = [];
            this.search.quick = [];
            if (typeof document !== "undefined") {
              const dialog = document.getElementById("awt-search");
              if (dialog) {
                dialog.style.removeProperty("display");
                const input = dialog.querySelector("input");
                if (input) input.focus({ preventScroll: true });
              }
            }
            if (this.search.categories.length === 0) {
              const cats = await fetchJson("/data/categories.json", { fallback: [] });
              if (Array.isArray(cats)) this.search.categories = cats;
            }
            this.search.categories = shuffleCopy(this.search.categories);
            this.search.tags = this.search.categories;
            if (this.search.pool.length === 0) {
              const pages = await Promise.all([0, 1].map((n) => fetchJson(postsPageUrl("", n), { fallback: [] })));
              this.search.pool = pages.flat().filter((p) => p && p.url && p.title);
            }
            this.quicksearch();
          },
          // Instant, local: filter the category tags and match loaded story titles on
          // every keystroke, so something shows before the server search answers.
          quicksearch() {
            const query = normalizeQuery(this.search.query);
            const words = query.split(" ").filter((w) => w.length > 1);
            this.search.tags = query ? this.search.categories.filter((c) => normalizeQuery(c && c.name).includes(query) || normalizeQuery(c && c._id).includes(query)) : this.search.categories;
            if (!words.length) {
              this.search.quick = [];
              return;
            }
            const seen = /* @__PURE__ */ new Set();
            const pool = [...Array.isArray(this.posts) ? this.posts.flat() : [], ...this.search.pool];
            this.search.quick = pool.filter((p) => {
              if (!p || !p.url || seen.has(p.url)) return false;
              seen.add(p.url);
              const title = normalizeQuery(p.title);
              return words.every((w) => title.includes(w));
            }).slice(0, 8);
          },
          async getsearch() {
            const query = String(this.search.query || "");
            this.quicksearch();
            if (query.trim().length < 3) {
              this.search.results = [];
              this.search.loading = false;
              return;
            }
            this.search.loading = true;
            const token = this._searchToken = (this._searchToken || 0) + 1;
            let results = [];
            try {
              const data2 = await fetchJson(`${SEARCH_URL}?q=${encodeURIComponent(query)}`, { fallback: {} });
              if (data2 && data2.success && Array.isArray(data2.results)) {
                results = data2.results.map((result) => ({
                  id: result.id,
                  title: result.content,
                  similarity: result.similarity,
                  image: result.metadata && result.metadata.image_url || "",
                  url: result.url || `/${result.id}/`,
                  category: result.metadata && (result.metadata.category || result.metadata.source) || "posts"
                }));
              }
            } catch (e) {
              results = [];
            }
            if (token !== this._searchToken) return;
            this.search.results = results;
            this.search.loading = false;
          }
        };
      }
      function createCommentsState(options) {
        const config = pageConfigFrom(options);
        return {
          comment: {
            disable: false,
            loadall: true,
            use_profile_identity: false
          },
          comments: [],
          commentspanel: false,
          commentstatic: true,
          async getAuthHeaders() {
            let bearer = SUPABASE_ANON_KEY;
            try {
              if (this.supabase) {
                const { data: data2 } = await this.supabase.auth.getSession();
                const accessToken = data2 && data2.session && data2.session.access_token;
                if (accessToken) bearer = accessToken;
              }
            } catch (e) {
            }
            return { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${bearer}` };
          },
          async getComments(all) {
            const postId = config.postId || "";
            let api = `${COMMENTS_URL}?postid=${encodeURIComponent(postId)}`;
            if (all) api += "&all=true";
            const authHeaders = await this.getAuthHeaders();
            const data2 = await fetchJson(api, { init: { headers: authHeaders }, fallback: [] });
            if (!Array.isArray(data2)) return;
            data2.forEach((item, i) => {
              data2[i].comment_date = new Date(item.comment_date).getTime();
            });
            this.comments = data2.sort((a, b) => a.comment_date - b.comment_date);
            this.commentstatic = false;
            this.comment.loadall = this.comments.length >= 100;
            if (all) this.comment.loadall = false;
            if (!all && typeof document !== "undefined") {
              setTimeout(() => {
                const el = document.getElementById("comments");
                if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 100);
            }
          },
          async commentSubmit() {
            if (!this.comment.comment_content || this.comment.comment_content.length < 3) {
              if (typeof alert === "function") alert(getTranslator().t("comments.tooShort"));
              return;
            }
            this.syncCommentIdentityFromProfile();
            this.comment.disable = true;
            this.comment.postid = config.postId || "";
            const authHeaders = await this.getAuthHeaders();
            try {
              const response = await fetch(COMMENTS_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify(this.comment)
              });
              const data2 = await response.json();
              if (data2.error) {
                this.comment.disable = false;
                if (typeof alert === "function") alert(data2.error);
              } else {
                this.comments.push({
                  ...this.comment,
                  ...data2,
                  comment_date: new Date(data2.comment_date || Date.now()).getTime()
                });
                this.comment.comment_content = "";
                this.comment.disable = false;
              }
            } catch (e) {
              this.comment.disable = false;
            }
            try {
              window.localStorage.setItem("comment_author", this.comment.comment_author);
              window.localStorage.setItem("comment_author_email", this.comment.comment_author_email);
            } catch (e) {
            }
          }
        };
      }
      function createAuthState() {
        return {
          user: false,
          supabase: null,
          async authcheck() {
            try {
              await this.loadSupabaseSDK();
              this.initSupabaseClient();
              const { data: data2 } = await this.supabase.auth.getSession();
              this.user = data2 && data2.session && data2.session.user || false;
              this.syncCommentIdentityFromProfile();
              this.supabase.auth.onAuthStateChange((_event, session) => {
                this.user = session && session.user || false;
                this.syncCommentIdentityFromProfile();
              });
            } catch (e) {
              this.supabase = null;
              this.user = false;
            }
          },
          getAuthorizedProfile() {
            if (!this.user) return null;
            const data2 = this.user.user_metadata || this.user.data || this.user._profile && this.user._profile.data || {};
            const email = String(this.user.email || data2.email || "").trim();
            const metadataName = String(data2.full_name || data2.name || data2.display_name || data2.first_name || data2.username || "").trim();
            const emailName = email.includes("@") ? email.split("@")[0] : "";
            const name = metadataName || emailName || "Reader";
            return { name, email };
          },
          syncCommentIdentityFromProfile() {
            if (!this.comment) return;
            const profile = this.getAuthorizedProfile();
            this.comment.use_profile_identity = false;
            if (!profile) return;
            const profileName = (profile.name || "").trim();
            const profileEmail = (profile.email || "").trim();
            if (profileName.length >= 1) {
              this.comment.comment_author = profileName;
              if (profileEmail) this.comment.comment_author_email = profileEmail;
              this.comment.use_profile_identity = true;
              return;
            }
            if (profileEmail) this.comment.comment_author_email = profileEmail;
          },
          async loadSupabaseSDK() {
            await loadJs("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
            await new Promise((resolve) => {
              const checkSupabase = setInterval(() => {
                if (window.supabase && window.supabase.createClient) {
                  clearInterval(checkSupabase);
                  resolve();
                }
              }, 100);
            });
          },
          initSupabaseClient() {
            if (this.supabase) return;
            if (!/^https?:\/\//i.test(SUPABASE_URL)) return;
            this.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
              auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
            });
          },
          bookmark(postId) {
            if (!postId) return;
            if (!this.user) {
              window.location.href = "https://allwomenstalk.com/app/signin?redirect=" + encodeURIComponent(window.location.href);
              return;
            }
            window.location.href = "https://allwomenstalk.com/app/saved/";
          },
          savepoint() {
            if (!this.user) {
              window.location.href = "https://allwomenstalk.com/app/signin?redirect=" + encodeURIComponent(window.location.href);
              return;
            }
            window.location.href = "https://allwomenstalk.com/app/saved/";
          }
        };
      }
      function createFeedState(options) {
        const config = pageConfigFrom(options);
        return {
          category: null,
          posts: [],
          feed: [],
          page: 0,
          loading: false,
          currentTitle: false,
          titleOverrides: null,
          titleOverridesPromise: null,
          source: false,
          loadTitleOverrides() {
            if (this.titleOverridesPromise) return this.titleOverridesPromise;
            this.titleOverridesPromise = fetchJson(TITLES_URL, { init: { cache: "no-store" }, fallback: [] }).then((list) => {
              const map = {};
              (Array.isArray(list) ? list : []).forEach((entry) => {
                if (!entry || !entry.url) return;
                let titles = [];
                if (Array.isArray(entry.titles)) titles = titles.concat(entry.titles);
                if (entry.new_title) titles.push(entry.new_title);
                titles = titles.filter((t) => typeof t === "string" && t.trim());
                if (titles.length) map[entry.url] = titles;
              });
              this.titleOverrides = map;
              return map;
            }).catch(() => {
              this.titleOverrides = {};
              return {};
            });
            return this.titleOverridesPromise;
          },
          async applyTitleOverrides(list) {
            if (!Array.isArray(list)) return list;
            const map = this.titleOverrides || await this.loadTitleOverrides();
            list.forEach((post) => {
              const alts = post && post.url && map[post.url];
              if (alts && alts.length) {
                post.title = pickRandom(alts);
              }
            });
            return list;
          },
          loadposts(category) {
            this.category = category;
            if (this.loading) return;
            this.loading = true;
            const cacheBuster = Date.now();
            fetchJson(`${postsPageUrl(category, this.page)}?${cacheBuster}`, { fallback: [] }).then((data2) => this.applyTitleOverrides(data2)).then((data2) => {
              this.posts.push(data2);
              this.loading = false;
            }).catch(() => {
              this.loading = false;
            });
            this.page += 1;
          },
          select(item) {
            this.currentTitle = item;
            if (typeof document !== "undefined") {
              const modal = document.getElementById("modal");
              if (modal) modal.style.top = `${window.scrollY}px`;
            }
            beacontrack({ type: "infinity", action: 1, item: { label: "archive", page: typeof window !== "undefined" ? window.location.href : "", item: item && item.title } });
            this.getContent(item);
          },
          async getContent(item) {
            this.rotation = false;
            this.loading = true;
            try {
              const data2 = await fetchGeneratedContent(item._id, { loadScript: loadJs });
              if (data2 && this.currentTitle) this.currentTitle.html = data2.html;
            } catch (e) {
            }
            this.loading = false;
          },
          formattedDate(date) {
            return new Date(date).toLocaleDateString("en-US", { month: "long", day: "numeric" });
          },
          handleScroll() {
            if (typeof window === "undefined" || typeof document === "undefined") return;
            const windowHeight = window.innerHeight;
            const scrollTop = document.documentElement.scrollTop;
            const offsetHeight = document.documentElement.offsetHeight;
            if (windowHeight + scrollTop >= offsetHeight - 2e3) {
              this.loadposts(this.category);
            }
          },
          showsource() {
            const img = config.postImage || "";
            if (!img) return;
            const json = img.replace(".jpg", ".json");
            fetchJson(json, { fallback: null }).then((data2) => {
              if (data2) this.source = data2;
            });
          },
          async getfeed() {
            let cat = this.category;
            if (!cat) cat = pickRandom(["travel", "beauty", "cooking", "books"]);
            if (this.feed.length === 0) {
              const data2 = await fetchJson(categoryFeedUrl(cat), { fallback: [] });
              const items = Array.isArray(data2) ? data2 : [];
              let mapped = items.map((item) => ({
                ...item,
                type: "feed",
                url: false,
                hue: HUE_CLASSES[Math.floor(Math.random() * 5)],
                rotation: pickRandom([0, 180]),
                image: pickRandom(PLACEHOLDER_IMAGES)
              }));
              if (config.isProduction) mapped = shuffleCopy(mapped);
              this.feed = mapped;
            }
            const feed = [...this.feed];
            let feedIndex = 0;
            if (this.posts[0]) {
              this.posts[0] = this.posts[0].flatMap((post, i) => (i + 1) % 2 === 0 && feedIndex < feed.length && i % 7 !== 6 ? [post, feed[feedIndex++]] : [post]);
            }
            this.feed = this.feed.slice(feedIndex);
          }
        };
      }
      function createPageLifecycle() {
        return {
          init() {
            this.bannerinit();
            this.loadTitleOverrides();
            try {
              this.comment.comment_author = window.localStorage.getItem("comment_author") || "";
              this.comment.comment_author_email = window.localStorage.getItem("comment_author_email") || "";
            } catch (e) {
            }
            this.authcheck();
            this.syncCommentIdentityFromProfile();
            this.showsource();
          }
        };
      }
      function createShellState(options) {
        const config = pageConfigFrom(options);
        return {
          title: "Other",
          list: {},
          partials: ["azo", "popular", "recent"],
          menu: false,
          bookmarked: false,
          async check() {
            for (const partial of this.partials.slice()) {
              if (typeof document === "undefined") continue;
              const element = document.querySelector(`#${partial}`);
              if (!element) continue;
              const position = element.getBoundingClientRect();
              if (!(position.top >= 0 && position.bottom <= window.innerHeight)) continue;
              this.partials.splice(this.partials.indexOf(partial), 1);
              try {
                await loadJs(`/js/${partial}.js`);
                const source = window[partial];
                if (!source || typeof source.load !== "function") continue;
                await addMultilineHtml(source.html, partial);
                const items = await source.load(2);
                if (Array.isArray(items) && items.length) this.list[partial] = items;
              } catch (e) {
                continue;
              }
            }
          },
          rate(rating) {
            const api = `https://us-central1.gcp.data.mongodb-api.com/app/allwomenstalk-ebogu/endpoint/rate?postid=${config.postId || ""}&rating=${rating}`;
            fetchJson(api, { fallback: null }).then(() => {
              const el = document.getElementById("rating");
              const title = document.getElementById("ratingtitle");
              if (el) el.innerHTML = "\u2606".repeat(5 - rating) + "\u2605".repeat(rating);
              if (title) title.textContent = getTranslator().t("feedback.thanks");
            });
          },
          reportElaborate(page) {
            const reportapi = `https://us-central1.gcp.data.mongodb-api.com/app/allwomenstalk-ebogu/endpoint/report?postid=${config.postId || ""}&page=${page}&type=elaborate`;
            const thankYouMessages = getTranslator().list("feedback.reportThanks");
            fetchJson(reportapi, { fallback: null });
            return pickRandom(thankYouMessages);
          },
          async share() {
            if (typeof navigator !== "undefined" && navigator.canShare) {
              navigator.share({ url: config.postUrl || "", text: document.title }).catch(() => {
              });
            }
          },
          loadmore() {
          }
        };
      }
      function createSiteData(options) {
        return Object.assign(
          {},
          createShellState(options),
          createBannerState(options),
          createSearchState(options),
          createCommentsState(options),
          createAuthState(options),
          createFeedState(options),
          createPageLifecycle(options)
        );
      }
      function data(options) {
        return createSiteData(options);
      }
      function createSiteStores(options) {
        return {
          site: createShellState(options),
          search: createSearchState(options),
          comments: createCommentsState(options),
          auth: createAuthState(options),
          feed: createFeedState(options),
          banner: createBannerState(options)
        };
      }
      module.exports = {
        SUPABASE_URL,
        SUPABASE_ANON_KEY,
        createBannerState,
        createSearchState,
        createCommentsState,
        createAuthState,
        createFeedState,
        createShellState,
        createPageLifecycle,
        createSiteData,
        createSiteStores,
        data
      };
    }
  });

  // src/js/app.js
  var require_app = __commonJS({
    "src/js/app.js"(exports, module) {
      var { toPlain, beacontrack } = require_tracking();
      var { initBrowserFoundations } = require_bootstrap();
      var { loadJs, addMultilineHtml, getCookieValue } = require_load_script();
      var { PLACEHOLDER_IMAGES } = require_placeholder_images();
      var { readPageConfig } = require_config();
      var { translatorFromPageConfig, setTranslator } = require_i18n();
      var { personalize } = require_personalize();
      var { subscriptionComponent } = require_subscription();
      var { poll } = require_poll();
      var { quizComponent } = require_quiz();
      var { createTocComponent } = require_toc();
      var { profilePage } = require_profile_page();
      require_pip_viral();
      var { viralSlideshow } = require_viral_slideshow();
      var { tellMoreComponent } = require_tell_me_more();
      var { videos, popularstories, mix, trivia } = require_lists();
      var { infinity, spinsdata, productList } = require_feeds2();
      var { sectionReaction, preferredSource } = require_misc();
      var { data, createSiteStores } = require_site_data();
      var i18n = setTranslator(
        translatorFromPageConfig(typeof document !== "undefined" ? readPageConfig(document) : null)
      );
      function registerI18nMagic() {
        const alpine = typeof window !== "undefined" ? window.Alpine : null;
        if (alpine && typeof alpine.magic === "function") {
          alpine.magic("t", () => i18n.t);
        }
      }
      var txtAdBannerMounted = false;
      function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
      }
      function mountTxtAdBanner() {
        if (txtAdBannerMounted) return;
        const bannerHtml = `
<div class="flex w-full max-w-full items-center gap-x-2 overflow-hidden bg-gray-900 px-2 py-2.5 sm:gap-x-6 sm:px-3.5 sm:before:flex-1">
  <p class="min-w-0 flex-1 truncate text-sm leading-6 text-white opacity-0 sm:flex-none"
     :class="{ 'opacity-100': banner.text }"
     x-transition x-transition.duration.2500ms>
    <a :href="banner.link" target="_blank" class="block min-w-0 truncate">
      <strong x-text="banner.strong" class="font-semibold"></strong>
      <svg viewBox="0 0 2 2" class="mx-2 inline h-0.5 w-0.5 fill-current" aria-hidden="true"><circle cx="1" cy="1" r="1" /></svg>
      <span x-text="banner.text"></span>
      <svg viewBox="0 0 2 2" class="mx-2 hidden h-0.5 w-0.5 fill-current sm:inline" aria-hidden="true"><circle cx="1" cy="1" r="1" /></svg>
      <span class="flex-none rounded-full whitespace-nowrap bg-gray-50 px-3.5 py-1 text-sm font-semibold text-black shadow-sm hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900">
        <span x-text="banner.cta" class="hidden sm:inline-block"></span>
        <span aria-hidden="true">&rarr;</span>
      </span>
    </a>
  </p>
  <div class="flex shrink-0 justify-end sm:flex-1">
    <a href="https://allwomenstalk.com/banner/" target="_blank" class="text-white opacity-40 hover:opacity-80 inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
      <span class="md:hidden text-black">${escapeHtml(i18n.t("ads.label"))}</span>
      <span class="hidden md:inline-block text-black">${escapeHtml(i18n.t("ads.advertise"))}</span>
    </a>
  </div>
</div>`;
        const targetDiv = typeof document !== "undefined" ? document.getElementById("txtad") : null;
        if (!targetDiv) return;
        targetDiv.innerHTML = bannerHtml;
        txtAdBannerMounted = true;
      }
      var alpineComponents = {
        data,
        personalize,
        poll,
        quizComponent,
        subscriptionComponent,
        tocComponent: createTocComponent,
        profilePage,
        viralSlideshow,
        tellMoreComponent,
        videos,
        popularstories,
        mix,
        trivia,
        infinity,
        spinsdata,
        productList,
        sectionReaction,
        preferredSource
      };
      var readerGlobals = {
        loadJs,
        addMultilineHtml,
        getCookieValue,
        toPlain,
        beacontrack,
        sectionReaction,
        tellMoreComponent,
        subscriptionComponent,
        poll,
        quizComponent,
        personalize,
        data,
        videos,
        popularstories,
        mix,
        trivia,
        infinity,
        spinsdata,
        productList,
        preferredSource,
        viralSlideshow,
        bg: PLACEHOLDER_IMAGES.join("\n"),
        awtI18n: i18n
      };
      if (typeof document !== "undefined") {
        initBrowserFoundations({
          document,
          window,
          components: alpineComponents,
          stores: createSiteStores(),
          globals: readerGlobals,
          onAlpineInit() {
            registerI18nMagic();
            mountTxtAdBanner();
          }
        });
      }
      module.exports = {
        alpineComponents,
        readerGlobals,
        data,
        i18n
      };
    }
  });
  require_app();
})();
