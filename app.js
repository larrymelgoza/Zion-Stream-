const demoChannels = [
  { id: "prime-sport", name: "Prime Sports", category: "Sports", label: "SPORTS", symbol: "P", color: "linear-gradient(135deg,#402c72,#171827)", number: "101" },
  { id: "world-news", name: "World News", category: "News", label: "WORLD", symbol: "W", color: "linear-gradient(135deg,#293e72,#171a2a)", number: "204" },
  { id: "cinema-one", name: "Cinema One", category: "Movies", label: "CINEMA", symbol: "C1", color: "linear-gradient(135deg,#763f57,#241927)", number: "310" },
  { id: "arena-live", name: "Arena Live", category: "Sports", label: "LIVE", symbol: "A", color: "linear-gradient(135deg,#536044,#20291f)", number: "106" },
  { id: "city-report", name: "City Report", category: "News", label: "NEWS", symbol: "CR", color: "linear-gradient(135deg,#38557a,#19232d)", number: "209" },
  { id: "movie-house", name: "Movie House", category: "Movies", label: "MOVIES", symbol: "MH", color: "linear-gradient(135deg,#785044,#281c23)", number: "315" },
  { id: "playground", name: "Playground", category: "Entertainment", label: "FAMILY", symbol: "▶", color: "linear-gradient(135deg,#39745b,#192820)", number: "410" },
  { id: "studio-plus", name: "Studio Plus", category: "Entertainment", label: "STUDIO", symbol: "S+", color: "linear-gradient(135deg,#624a82,#251d33)", number: "418" },
  { id: "match-day", name: "Match Day", category: "Sports", label: "SPORTS", symbol: "MD", color: "linear-gradient(135deg,#6a4c35,#30231d)", number: "112" },
  { id: "global-desk", name: "Global Desk", category: "News", label: "GLOBAL", symbol: "G", color: "linear-gradient(135deg,#35586b,#1a242d)", number: "212" },
  { id: "film-club", name: "Film Club", category: "Movies", label: "FILM", symbol: "FC", color: "linear-gradient(135deg,#724653,#2c1b27)", number: "322" },
  { id: "after-hours", name: "After Hours", category: "Entertainment", label: "VARIETY", symbol: "AH", color: "linear-gradient(135deg,#775342,#2c211c)", number: "426" },
];

const sportsLeagues = {
  nfl: { label: "NFL", path: "football/nfl" },
  nba: { label: "NBA", path: "basketball/nba" },
  mlb: { label: "MLB", path: "baseball/mlb" },
  nhl: { label: "NHL", path: "hockey/nhl" },
  ufc: { label: "UFC", path: "mma/ufc" },
  "college-football": { label: "CFB", path: "football/college-football" },
  soccer: { label: "SOCCER", path: "soccer/usa.1" },
  boxing: { label: "BOXING", path: null },
};

const userAgentPresets = {
  default: "",
  wink: "Wink/1.31.1",
  vlc: "VLC/3.0.20 LibVLC/3.0.20",
  tvmate: "TVMate/5.33",
  mag250: "Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 (KHTML, like Gecko) MAG250 stbapp ver: 4 rev: 1812 Safari/533.3",
};

function getPreferredLayout() {
  const saved = localStorage.getItem("zion-layout");
  return ["1", "2", "3", "4"].includes(saved) ? saved : "2";
}

function readStoredSet(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(stored) || stored.some((item) => typeof item !== "string")) {
      throw new Error(`Saved ${key.replace("zion-", "").replaceAll("-", " ")} must be a list of IDs.`);
    }
    return new Set(stored);
  } catch (error) {
    console.error(`Couldn't read ${key}:`, error);
    return new Set();
  }
}

function readStoredRecord(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "{}");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)
        || Object.entries(stored).some(([id, name]) => !id || typeof name !== "string" || name.length > 60)) {
      throw new Error(`Saved ${key.replace("zion-", "").replaceAll("-", " ")} must map channel IDs to folder names.`);
    }
    return stored;
  } catch (error) {
    console.error(`Couldn't read ${key}:`, error);
    return {};
  }
}

const defaultSettings = {
  accentColor: "#a56cff",
  guideOpacity: 86,
  textScale: 100,
  showChannelLogos: true,
  autoPlayLastChannel: false,
  bufferMode: "low",
  streamFormat: "auto",
  showProgramOverlay: true,
  radioMode: false,
  videoFit: "contain",
  videoZoom: 100,
  playlistRefreshMinutes: 0,
  epgUrl: "",
  epgRefreshMinutes: 0,
  userAgent: "Wink/1.31.1",
  adultCategories: [],
  pinSalt: "",
  pinHash: "",
};

let settingsReadWarning = "";

function readSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem("zion-settings") || "{}");
    const settings = { ...defaultSettings, ...stored };
    settings.accentColor = /^#[\da-f]{6}$/i.test(settings.accentColor) ? settings.accentColor : defaultSettings.accentColor;
    settings.guideOpacity = Math.min(95, Math.max(45, Number(settings.guideOpacity) || defaultSettings.guideOpacity));
    settings.textScale = Math.min(125, Math.max(80, Number(settings.textScale) || defaultSettings.textScale));
    settings.videoZoom = Math.min(150, Math.max(100, Number(settings.videoZoom) || defaultSettings.videoZoom));
    settings.bufferMode = ["low", "balanced", "stable"].includes(settings.bufferMode) ? settings.bufferMode : defaultSettings.bufferMode;
    settings.streamFormat = ["auto", "hls", "mpegts"].includes(settings.streamFormat) ? settings.streamFormat : "auto";
    settings.videoFit = ["contain", "cover", "fill"].includes(settings.videoFit) ? settings.videoFit : "contain";
    settings.playlistRefreshMinutes = [0, 15, 30, 60].includes(Number(settings.playlistRefreshMinutes)) ? Number(settings.playlistRefreshMinutes) : 0;
    settings.epgRefreshMinutes = [0, 30, 60, 120].includes(Number(settings.epgRefreshMinutes)) ? Number(settings.epgRefreshMinutes) : 0;
    settings.showChannelLogos = settings.showChannelLogos !== false;
    settings.showProgramOverlay = settings.showProgramOverlay !== false;
    settings.autoPlayLastChannel = Boolean(settings.autoPlayLastChannel);
    settings.radioMode = Boolean(settings.radioMode);
    settings.epgUrl = typeof settings.epgUrl === "string" ? settings.epgUrl : "";
    settings.userAgent = typeof settings.userAgent === "string" ? settings.userAgent.slice(0, 512) : "";
    settings.adultCategories = Array.isArray(settings.adultCategories)
      ? [...new Set(settings.adultCategories.filter((category) => typeof category === "string"))]
      : [];
    settings.pinSalt = typeof settings.pinSalt === "string" ? settings.pinSalt : "";
    settings.pinHash = typeof settings.pinHash === "string" ? settings.pinHash : "";
    if (!/^[\da-f]{32}$/i.test(settings.pinSalt) || !/^[\da-f]{64}$/i.test(settings.pinHash)) {
      settings.pinSalt = "";
      settings.pinHash = "";
      settings.adultCategories = [];
    }
    return settings;
  } catch (error) {
    settingsReadWarning = `Couldn't read saved settings: ${error.message}`;
    return { ...defaultSettings, adultCategories: [] };
  }
}

let savedProfilesReadWarning = "";

function readSavedProfiles() {
  try {
    const profiles = JSON.parse(localStorage.getItem("zion-saved-profiles") || "[]");
    if (!Array.isArray(profiles)) throw new Error("Saved sign-ins are not a list.");
    return profiles.filter((profile) => {
      if (!profile || typeof profile !== "object") return false;
      if (profile.type === "m3u-local") {
        return typeof profile.id === "string"
          && Array.isArray(profile.channels)
          && profile.channels.length > 0
          && profile.channels.every((channel) => {
            try {
              const url = new URL(channel.url);
              return ["http:", "https:"].includes(url.protocol) && typeof channel.name === "string";
            } catch {
              return false;
            }
          });
      }
      try {
        const url = new URL(profile.server || profile.url);
        if (!["http:", "https:"].includes(url.protocol)) return false;
        if (profile.type === "xtream") return Boolean(profile.server && profile.username && profile.password);
        if (profile.type === "stalker") return Boolean(profile.server && profile.mac && /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/i.test(profile.mac));
        if (profile.type === "m3u") return Boolean(profile.url);
        return false;
      } catch {
        return false;
      }
    }).map((profile) => ({
      ...profile,
      enabled: profile.enabled !== false,
      userAgent: typeof profile.userAgent === "string" ? profile.userAgent.slice(0, 512) : "",
      epgUrl: typeof profile.epgUrl === "string" ? profile.epgUrl.slice(0, 2048) : "",
      label: typeof profile.label === "string" ? profile.label : "",
      expiresAt: typeof profile.expiresAt === "string" ? profile.expiresAt : "",
    }));
  } catch (error) {
    savedProfilesReadWarning = `Couldn't read saved sign-ins: ${error.message}`;
    return [];
  }
}

const state = {
  channels: [...demoChannels],
  contentMode: ["live", "movie", "series"].includes(localStorage.getItem("zion-content-mode"))
    ? localStorage.getItem("zion-content-mode")
    : "live",
  filter: "All",
  view: "live",
  favorites: new Set(JSON.parse(localStorage.getItem("zion-favorites") || "[]")),
  hiddenChannelIds: readStoredSet("zion-hidden-channels"),
  hiddenGroupIds: readStoredSet("zion-hidden-groups"),
  customChannelGroups: readStoredRecord("zion-channel-folders"),
  playlistName: "Zion Demo Guide",
  portalType: null,
  savedProfiles: readSavedProfiles(),
  activeProfileId: localStorage.getItem("zion-active-profile"),
  activePlaylistView: localStorage.getItem("zion-playlist-view") || "demo",
  selectedProfileIds: new Set(),
  sourceProfile: null,
  currentChannelId: null,
  currentMedia: null,
  lastChannelId: localStorage.getItem("zion-last-channel"),
  collapsedGroups: new Set(),
  settings: readSettings(),
  adultUnlocked: false,
  epgSchedule: new Map(),
  playlistRefreshTimer: null,
  epgRefreshTimer: null,
  epgProgressTimer: null,
  epgRefreshBusy: false,
  playlistRefreshBusy: false,
  activeSportsLeague: "nfl",
  sportsHubOpen: false,
  sportsHubBusy: false,
  sportsHubCache: new Map(),
  sportsHubRefreshTimer: null,
  sportsHubCloseTimer: null,
  sportsHubReturnFocus: null,
  toastTimeout: null,
  videoSwitchTimer: null,
  videoSwitchToken: 0,
  playerOverlayVisible: true,
  playerOverlayTimer: null,
  tvChromeTimer: null,
  tvNavTimer: null,
  playerRate: 1,
  seriesLoadToken: 0,
  seriesRequestController: null,
  inlinePipOpen: false,
  inlinePipGuideWasVisible: true,
  remoteConfig: { appEnabled: true, maintenanceMode: false, message: "", features: {} },
  appUpdatePending: false,
};

const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const toast = document.querySelector("#toast");
const pageTitle = document.querySelector("#page-title");
const liveView = document.querySelector("#live-view");
const sportsView = document.querySelector("#sports-view");
const portalView = document.querySelector("#portal-view");
const settingsView = document.querySelector("#settings-view");
const primaryVideo = document.querySelector("#main-video");
const secondaryVideo = document.querySelector("#standby-video");
let mainVideo = primaryVideo;
let standbyVideo = secondaryVideo;
const playerVideos = [primaryVideo, secondaryVideo];
const playerStatus = document.querySelector("#live-player-status");
const portalForm = document.querySelector("#portal-form");
const portalMessage = document.querySelector("#portal-message");
const sportsGrid = document.querySelector("#multiview-grid");
const epgPanel = document.querySelector("#epg-panel");
const livePlayerLayout = document.querySelector("#live-player-layout");
const sportsHubPanel = document.querySelector("#sports-hub-panel");
const sportsHubScrim = document.querySelector("#sports-hub-scrim");
const hlsInstances = new WeakMap();
const mpegtsInstances = new WeakMap();
const streamStates = new WeakMap();
let mpegtsLoadPromise = null;

function showToast(message, duration = 3200) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(state.toastTimeout);
  state.toastTimeout = setTimeout(() => toast.classList.remove("visible"), duration);
}

const remoteFeatureNames = ["sports", "portals", "movies", "favorites", "pip"];
const nativeRemoteConfigUrl = "https://raw.githubusercontent.com/larrymelgoza/Zion-Stream-/main/remote-config.json";

function getRemoteConfigUrl() {
  if (!window.Capacitor?.isNativePlatform?.()) return new URL("remote-config.json", document.baseURI);
  const url = new URL(nativeRemoteConfigUrl);
  url.searchParams.set("refresh", String(Math.floor(Date.now() / 60000)));
  return url;
}

function applyRemoteConfig() {
  const { features } = state.remoteConfig;
  const maintenance = !state.remoteConfig.appEnabled || state.remoteConfig.maintenanceMode;
  if (maintenance) {
    stopSportVideos();
    if (state.currentChannelId) resetLivePlayer();
  }
  const maintenanceView = document.querySelector("#remote-maintenance");
  maintenanceView.hidden = !maintenance;
  document.querySelector("#app-shell").inert = maintenance;
  document.querySelector("#maintenance-message").textContent = state.remoteConfig.message
    || "Zion Streams is temporarily unavailable. Please try again later.";
  document.querySelector("#maintenance-version").textContent = `Version ${APP_VERSION}`;
  document.querySelector("#remote-config-status").textContent = maintenance
    ? "Remote configuration has disabled the app."
    : `Remote configuration active · checked ${new Date().toLocaleTimeString()}`;
  document.querySelector('[data-view="sports"]').hidden = features.sports === false;
  document.querySelector("#open-sports-hub").hidden = features.sports === false;
  document.querySelector('[data-view="portal"]').hidden = features.portals === false;
  document.querySelector('[data-view="favorites"]').hidden = features.favorites === false;
  document.querySelector('[data-player-nav="favorites"]').hidden = features.favorites === false;
  document.querySelector("#player-favorite").hidden = features.favorites === false;
  document.querySelector('[data-content-mode="movie"]').hidden = features.movies === false;
  document.querySelector('[data-player-nav="movies"]').hidden = features.movies === false;
  document.querySelector('[data-content-mode="series"]').hidden = features.movies === false;
  document.querySelector('[data-player-nav="series"]').hidden = features.movies === false;
  document.querySelector('[data-player-nav="sports-hub"]').hidden = features.sports === false;
  document.querySelector('[data-player-nav="multiview"]').hidden = features.sports === false;
  document.querySelector("#player-multiview").hidden = features.sports === false;
  document.querySelector('[data-player-nav="playlists"]').hidden = features.portals === false;
  document.querySelector("#pip-button").hidden = features.pip === false;

  if (features.pip === false && state.inlinePipOpen) closeInlineMiniPlayer();
  if (features.sports === false && state.sportsHubOpen) closeSportsHub(false);
  if ((state.view === "sports" && features.sports === false)
      || (state.view === "portal" && features.portals === false)
      || (state.view === "favorites" && features.favorites === false)) {
    setView("live");
  }
  if (features.movies === false && ["movie", "series"].includes(state.contentMode)) {
    setContentMode("live");
  }
  if (maintenance) maintenanceView.focus();
}

async function refreshRemoteConfig() {
  const status = document.querySelector("#remote-config-status");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(getRemoteConfigUrl(), {
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const config = await response.json();
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("Remote configuration must be a JSON object.");
    }
    if (config.appEnabled !== undefined && typeof config.appEnabled !== "boolean") {
      throw new Error("appEnabled must be a boolean.");
    }
    if (config.maintenanceMode !== undefined && typeof config.maintenanceMode !== "boolean") {
      throw new Error("maintenanceMode must be a boolean.");
    }
    if (config.message !== undefined && (typeof config.message !== "string" || config.message.length > 500)) {
      throw new Error("message must be a string of at most 500 characters.");
    }
    if (config.features !== undefined
        && (!config.features || typeof config.features !== "object" || Array.isArray(config.features))) {
      throw new Error("features must be a JSON object.");
    }
    const features = {};
    for (const name of remoteFeatureNames) {
      const enabled = config.features?.[name];
      if (enabled !== undefined && typeof enabled !== "boolean") {
        throw new Error(`features.${name} must be a boolean.`);
      }
      if (enabled !== undefined) features[name] = enabled;
    }
    const wasAppEnabled = state.remoteConfig.appEnabled && !state.remoteConfig.maintenanceMode;
    state.remoteConfig = {
      appEnabled: config.appEnabled !== false,
      maintenanceMode: config.maintenanceMode === true,
      message: config.message || "",
      features,
    };
    applyRemoteConfig();
    if (!wasAppEnabled && state.remoteConfig.appEnabled && !state.remoteConfig.maintenanceMode) {
      try {
        await restoreActiveProfile();
      } catch (error) {
        showToast(`App re-enabled, but the saved playlist could not be restored: ${error.message}`);
      }
    }
  } catch (error) {
    status.textContent = `Remote configuration unavailable; local defaults are active (${error.message}).`;
  } finally {
    clearTimeout(timeout);
  }
}

const APP_VERSION = "1.1.0";

function normalizeSportsText(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getSportsChannelMatches(event) {
  const competition = event.competitions?.[0] || {};
  const broadcasts = (competition.broadcasts || []).flatMap((broadcast) => broadcast.names || []);
  const teams = (competition.competitors || []).flatMap((competitor) => {
    const team = competitor.team || {};
    const athlete = competitor.athlete || {};
    return [team.displayName, team.name, team.abbreviation, team.shortDisplayName, athlete.displayName, athlete.fullName];
  }).filter(Boolean);
  const candidates = state.channels.filter((channel) => !isChannelProtected(channel) && (channel.mediaType || "live") === "live" && channel.url);

  return candidates.map((channel) => {
    const channelName = normalizeSportsText(channel.name);
    let score = 0;
    for (const broadcast of broadcasts) {
      const network = normalizeSportsText(broadcast);
      if (!network) continue;
      if (channelName === network) score = Math.max(score, 120);
      else if (channelName.includes(network)) score = Math.max(score, 95);
      else if (network.length >= 5 && network.includes(channelName)) score = Math.max(score, 75);
    }
    for (const teamName of teams) {
      const team = normalizeSportsText(teamName);
      if (!team) continue;
      if (channelName === team) score = Math.max(score, 70);
      else if (team.length >= 5 && channelName.includes(team)) score = Math.max(score, 60);
    }
    if (/sport|football|basketball|soccer|racing|motorsport|baseball|hockey/i.test(`${channel.category || ""} ${channel.name || ""}`)) score += 20;
    if (/\bnews\b|\bweather\b|\bradio\b/.test(channelName)) score -= 40;
    return { channel, score };
  }).filter((candidate) => candidate.score >= 65)
    .sort((a, b) => b.score - a.score || a.channel.name.localeCompare(b.channel.name))
    .map((candidate) => candidate.channel);
}

function createSportsElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function getSportsEventState(event) {
  const status = event.competitions?.[0]?.status || event.status || {};
  const type = status.type || {};
  return {
    state: type.state || "pre",
    label: type.shortDetail || type.detail || type.description || "Scheduled",
    clock: status.displayClock || "",
    period: status.period || 0,
    completed: Boolean(type.completed),
  };
}

function getSportsDateGroup(date) {
  const current = new Date();
  const todayKey = new Date(current.getFullYear(), current.getMonth(), current.getDate()).getTime();
  const eventKey = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDifference = Math.round((eventKey - todayKey) / 86400000);
  if (dayDifference === 0) return "Today";
  if (dayDifference === 1) return "Tomorrow";
  return date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

function renderSportsHub() {
  const list = document.querySelector("#sports-hub-events");
  const leagueKey = state.activeSportsLeague;
  const league = sportsLeagues[leagueKey];
  const cached = state.sportsHubCache.get(leagueKey);
  list.replaceChildren();

  if (!league?.path) {
    const empty = createSportsElement("div", "sports-hub-empty");
    empty.append(
      createSportsElement("strong", "", `No ESPN ${league.label.toLocaleLowerCase()} scoreboard`),
      createSportsElement("span", "", "ESPN’s public scoreboard does not currently provide this feed. No events are fabricated."),
    );
    list.append(empty);
    return;
  }
  if (!cached) {
    const empty = createSportsElement("div", "sports-hub-empty");
    empty.append(
      createSportsElement("strong", "", state.sportsHubBusy ? "Loading scores…" : "Scores not loaded"),
      createSportsElement("span", "", state.sportsHubBusy ? "Connecting to ESPN’s public scoreboard." : "Refresh scores to load today’s and upcoming events."),
    );
    list.append(empty);
    return;
  }
  if (cached.error && !cached.events?.length) {
    const empty = createSportsElement("div", "sports-hub-empty");
    empty.append(
      createSportsElement("strong", "", "Scoreboard unavailable"),
      createSportsElement("span", "", cached.error),
    );
    list.append(empty);
    return;
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const events = (cached.events || []).filter((event) => {
    const date = new Date(event.date);
    if (!Number.isFinite(date.getTime())) return false;
    const status = getSportsEventState(event);
    return date >= todayStart || status.state === "in";
  }).sort((a, b) => new Date(a.date) - new Date(b.date));
  if (!events.length) {
    const empty = createSportsElement("div", "sports-hub-empty");
    empty.append(
      createSportsElement("strong", "", "No events scheduled"),
      createSportsElement("span", "", `${league.label} has no events listed for today or the upcoming scoreboard window.`),
    );
    list.append(empty);
    return;
  }

  const groups = new Map();
  events.forEach((event) => {
    const date = new Date(event.date);
    const groupName = getSportsDateGroup(date);
    if (!groups.has(groupName)) groups.set(groupName, []);
    groups.get(groupName).push(event);
  });
  groups.forEach((groupEvents, groupName) => {
    const group = createSportsElement("section", "sports-hub-date-group");
    group.append(createSportsElement("h3", "sports-hub-date-heading", groupName));
    groupEvents.forEach((event) => group.append(renderSportsEvent(event)));
    list.append(group);
  });
  if (cached.error) {
    const stale = createSportsElement("p", "sports-hub-status", `Showing the last successful update. Refresh failed: ${cached.error}`);
    list.prepend(stale);
  }
}

function renderSportsEvent(event) {
  const competition = event.competitions?.[0] || {};
  const stateInfo = getSportsEventState(event);
  const card = createSportsElement("article", "sports-hub-event");
  const top = createSportsElement("div", "sports-hub-event-top");
  top.append(createSportsElement("strong", "sports-hub-event-name", event.name || event.shortName || "Sports event"));
  const status = createSportsElement("span", `sports-hub-event-status${stateInfo.state === "in" ? " is-live" : stateInfo.completed ? " is-final" : ""}`,
    stateInfo.state === "in" ? "LIVE" : stateInfo.completed ? "FINAL" : "UPCOMING");
  top.append(status);
  card.append(top);

  const match = createSportsElement("div", "sports-hub-match");
  const competitors = competition.competitors || [];
  competitors.forEach((competitor) => {
    const participant = competitor.team?.displayName || competitor.athlete?.displayName || competitor.athlete?.fullName || competitor.displayName || competitor.name;
    if (!participant) return;
    const row = createSportsElement("div", `sports-hub-team${competitor.winner ? " is-winner" : ""}`);
    row.append(createSportsElement("span", "", participant));
    if (competitor.score != null && (stateInfo.state === "in" || stateInfo.completed)) {
      row.append(createSportsElement("strong", "sports-hub-score", String(competitor.score)));
    }
    match.append(row);
  });
  if (match.childElementCount) card.append(match);

  const details = createSportsElement("div", "sports-hub-event-detail");
  if (stateInfo.state === "in" && (stateInfo.label || stateInfo.clock || stateInfo.period)) {
    details.append(createSportsElement("span", "", stateInfo.label || `${stateInfo.period} · ${stateInfo.clock}`));
  } else if (stateInfo.state !== "in" && !stateInfo.completed) {
    const eventDate = new Date(event.date);
    details.append(createSportsElement("span", "", eventDate.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })));
  }
  const networks = [...new Set((competition.broadcasts || []).flatMap((broadcast) => broadcast.names || []))];
  if (networks.length) details.append(createSportsElement("span", "", `On ${networks.join(", ")}`));
  if (details.childElementCount) card.append(details);

  const matches = getSportsChannelMatches(event);
  const tuneRow = createSportsElement("div", "sports-hub-tune-row");
  if (!matches.length) {
    const noMatch = createSportsElement("button", "sports-hub-tune", "No matching playlist channel");
    noMatch.type = "button";
    noMatch.disabled = true;
    noMatch.title = "Add a channel matching this event’s teams or broadcast network.";
    tuneRow.append(noMatch);
  } else {
    let selectedChannel = matches[0];
    if (matches.length > 1) {
      const select = createSportsElement("select", "sports-hub-channel-select");
      select.setAttribute("aria-label", `Choose a channel for ${event.name || "this event"}`);
      matches.forEach((channel) => select.add(new Option(channel.name, channel.id)));
      select.addEventListener("change", () => {
        selectedChannel = matches.find((channel) => channel.id === select.value) || matches[0];
      });
      tuneRow.append(select);
    }
    const tune = createSportsElement("button", "sports-hub-tune", `▶ Tune ${matches.length === 1 ? matches[0].name : "selected channel"}`);
    tune.type = "button";
    tune.addEventListener("click", () => {
      closeSportsHub(false);
      openPlayer(selectedChannel);
      document.querySelector("#toggle-guide").focus();
    });
    tuneRow.append(tune);
  }
  card.append(tuneRow);
  return card;
}

async function fetchSportsScoreboard(leagueKey) {
  const league = sportsLeagues[leagueKey];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${league.path}/scoreboard?limit=100`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`ESPN returned HTTP ${response.status}.`);
    const result = await response.json();
    if (!Array.isArray(result.events)) throw new Error("ESPN returned an unexpected scoreboard response.");
    return { events: result.events, updatedAt: Date.now(), error: "" };
  } catch (error) {
    const message = error.name === "AbortError"
      ? "The ESPN scoreboard request timed out."
      : error.message.startsWith("ESPN returned")
        ? error.message
        : "Could not load ESPN scores. Check your internet connection and browser access to site.api.espn.com.";
    const previous = state.sportsHubCache.get(leagueKey);
    return { events: previous?.events || [], updatedAt: previous?.updatedAt || 0, error: message };
  } finally {
    clearTimeout(timeout);
  }
}

async function refreshSportsHub() {
  if (state.sportsHubBusy) return;
  state.sportsHubBusy = true;
  const refreshButton = document.querySelector("#refresh-sports-hub");
  const status = document.querySelector("#sports-hub-status");
  refreshButton.disabled = true;
  status.textContent = "Updating ESPN scores…";
  renderSportsHub();
  try {
    const supportedLeagues = Object.keys(sportsLeagues).filter((key) => sportsLeagues[key].path);
    const updates = await Promise.all(supportedLeagues.map(async (leagueKey) => [
      leagueKey,
      await fetchSportsScoreboard(leagueKey),
    ]));
    updates.forEach(([leagueKey, result]) => state.sportsHubCache.set(leagueKey, result));
    const failures = updates.filter(([, result]) => result.error).length;
    const timestamp = new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    status.textContent = failures
      ? `Updated ${timestamp} · ${failures} league${failures === 1 ? "" : "s"} unavailable`
      : `ESPN scores updated ${timestamp} · refreshes every minute while open`;
  } finally {
    state.sportsHubBusy = false;
    refreshButton.disabled = false;
    renderSportsHub();
  }
}

function openSportsHub() {
  if (state.remoteConfig.features.sports === false) return;
  if (state.sportsHubOpen) return;
  state.sportsHubOpen = true;
  state.sportsHubReturnFocus = document.activeElement;
  clearTimeout(state.sportsHubCloseTimer);
  sportsHubPanel.hidden = false;
  sportsHubPanel.inert = false;
  sportsHubPanel.setAttribute("aria-hidden", "false");
  sportsHubScrim.hidden = false;
  document.body.classList.add("sports-hub-open");
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => button.classList.remove("active"));
  document.querySelector("#open-sports-hub").setAttribute("aria-expanded", "true");
  document.querySelector("#open-sports-hub").classList.add("active");
  requestAnimationFrame(() => {
    if (!state.sportsHubOpen) return;
    sportsHubPanel.classList.add("is-open");
    sportsHubScrim.classList.add("is-open");
    document.querySelector("#close-sports-hub").focus();
  });
  renderSportsHub();
  void refreshSportsHub();
  clearInterval(state.sportsHubRefreshTimer);
  state.sportsHubRefreshTimer = setInterval(() => { void refreshSportsHub(); }, 60000);
}

function closeSportsHub(restoreFocus = true) {
  if (!state.sportsHubOpen) return;
  state.sportsHubOpen = false;
  sportsHubPanel.classList.remove("is-open");
  sportsHubPanel.inert = true;
  sportsHubPanel.setAttribute("aria-hidden", "true");
  sportsHubScrim.classList.remove("is-open");
  document.body.classList.remove("sports-hub-open");
  document.querySelector("#open-sports-hub").setAttribute("aria-expanded", "false");
  clearInterval(state.sportsHubRefreshTimer);
  state.sportsHubRefreshTimer = null;
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });
  document.querySelector("#open-sports-hub").classList.remove("active");
  clearTimeout(state.sportsHubCloseTimer);
  state.sportsHubCloseTimer = setTimeout(() => {
    if (state.sportsHubOpen) return;
    sportsHubPanel.hidden = true;
    sportsHubScrim.hidden = true;
    if (restoreFocus && state.sportsHubReturnFocus?.isConnected) state.sportsHubReturnFocus.focus();
  }, 300);
}

if (savedProfilesReadWarning) showToast(savedProfilesReadWarning);
if (settingsReadWarning) showToast(settingsReadWarning);

function isChannelProtected(channel) {
  return Boolean(
    state.settings.pinHash
    && state.settings.adultCategories.includes(channel.category)
    && !state.adultUnlocked
  );
}

function getChannelGroupKey(channel) {
  return `${channel.sourceId || "local"}::${getChannelGroupName(channel)}`;
}

function getChannelGroupName(channel) {
  return state.customChannelGroups[channel.id]?.trim() || channel.category || "Other";
}

function isChannelHidden(channel) {
  return state.hiddenChannelIds.has(channel.id) || state.hiddenGroupIds.has(getChannelGroupKey(channel));
}

function persistChannelVisibility() {
  try {
    localStorage.setItem("zion-hidden-channels", JSON.stringify([...state.hiddenChannelIds]));
    localStorage.setItem("zion-hidden-groups", JSON.stringify([...state.hiddenGroupIds]));
    return true;
  } catch (error) {
    showToast(`Couldn't save channel visibility: ${error.message}`);
    return false;
  }
}

function persistCustomChannelGroups() {
  try {
    localStorage.setItem("zion-channel-folders", JSON.stringify(state.customChannelGroups));
    return true;
  } catch (error) {
    showToast(`Couldn't save custom playlist folders: ${error.message}`);
    return false;
  }
}

function visibleChannels() {
  return state.channels.filter((channel) => !isChannelProtected(channel) && !isChannelHidden(channel)
    && (channel.mediaType || "live") === state.contentMode);
}

function applySettings() {
  const root = document.documentElement;
  root.style.setProperty("--purple", state.settings.accentColor);
  root.style.setProperty("--purple-bright", state.settings.accentColor);
  root.style.setProperty("--guide-opacity", String(state.settings.guideOpacity / 100));
  root.style.setProperty("--ui-text-scale", String(state.settings.textScale / 100));
  playerVideos.forEach((video) => {
    video.style.objectFit = state.settings.videoFit;
    video.style.transform = `scale(${state.settings.videoZoom / 100})`;
  });
  livePlayerLayout.classList.toggle("radio-mode", state.settings.radioMode);
  document.querySelector("#radio-mode-pill").hidden = !state.settings.radioMode;
  document.body.classList.toggle("hide-channel-logos", !state.settings.showChannelLogos);
  state.playerOverlayVisible = state.settings.showProgramOverlay;
  updatePlayerOverlayVisibility();

  const channel = state.channels.find((item) => item.id === state.currentChannelId);
  const logo = document.querySelector("#live-channel-logo");
  const fallback = document.querySelector("#live-channel-fallback");
  if (channel?.logo && state.settings.showChannelLogos) {
    logo.src = channel.logo;
    logo.hidden = false;
    fallback.hidden = true;
  } else {
    logo.hidden = true;
    fallback.hidden = false;
  }
}

function saveSettings() {
  try {
    localStorage.setItem("zion-settings", JSON.stringify(state.settings));
  } catch (error) {
    showToast(`Couldn't save settings: ${error.message}`);
    return false;
  }
  applySettings();
  const currentChannel = state.channels.find((channel) => channel.id === state.currentChannelId);
  if (currentChannel && isChannelProtected(currentChannel)) resetLivePlayer();
  renderChannels();
  updateSportsChannels();
  updateAdultLockUi();
  updateSettingsSource();
  configureRefreshTimers();
  return true;
}

function getBufferConfiguration() {
  if (state.settings.bufferMode === "low") return { maxBufferLength: 6, maxMaxBufferLength: 18, backBufferLength: 10 };
  if (state.settings.bufferMode === "stable") return { maxBufferLength: 45, maxMaxBufferLength: 120, backBufferLength: 60 };
  return { maxBufferLength: 10, maxMaxBufferLength: 30, backBufferLength: 15 };
}

function updateSettingsControls() {
  document.querySelector("#setting-accent-color").value = state.settings.accentColor;
  document.querySelector("#accent-color-value").textContent = state.settings.accentColor.toUpperCase();
  document.querySelector("#setting-guide-opacity").value = String(state.settings.guideOpacity);
  document.querySelector("#setting-guide-opacity-value").textContent = `${state.settings.guideOpacity}%`;
  document.querySelector("#setting-text-scale").value = String(state.settings.textScale);
  document.querySelector("#setting-text-scale-value").textContent = `${state.settings.textScale}%`;
  document.querySelector("#setting-show-logos").checked = state.settings.showChannelLogos;
  document.querySelector("#setting-autoplay-last").checked = state.settings.autoPlayLastChannel;
  document.querySelector("#setting-buffer-mode").value = state.settings.bufferMode;
  document.querySelector("#setting-stream-format").value = state.settings.streamFormat;
  document.querySelector("#setting-show-program-overlay").checked = state.settings.showProgramOverlay;
  document.querySelector("#setting-radio-mode").checked = state.settings.radioMode;
  document.querySelector("#setting-video-fit").value = state.settings.videoFit;
  document.querySelector("#setting-video-zoom").value = String(state.settings.videoZoom);
  document.querySelector("#setting-video-zoom-value").textContent = `${state.settings.videoZoom}%`;
  document.querySelector("#setting-playlist-refresh").value = String(state.settings.playlistRefreshMinutes);
  document.querySelector("#setting-epg-url").value = state.settings.epgUrl;
  document.querySelector("#setting-epg-refresh").value = String(state.settings.epgRefreshMinutes);
  document.querySelector("#setting-user-agent").value = state.settings.userAgent;
  document.querySelector("#epg-refresh-status").textContent = getActiveEpgFeeds().length
    ? "Refresh XMLTV schedule data"
    : "Add a feed in Settings or to a playlist";
  updateSettingsSource();
  renderAdultCategorySettings();
}

function updateSettingsSource() {
  const profile = state.sourceProfile || state.savedProfiles.find((item) => getProfileId(item) === state.activePlaylistView);
  let source = "Local playlist or demo guide";
  if (state.activePlaylistView === "all") {
    source = "All enabled playlists";
  } else if (profile) {
    try {
      source = profile.label || getProfileLabel(profile);
    } catch (error) {
      source = `Connected source (${error.message})`;
    }
  } else if (state.portalType) {
    source = state.playlistName;
  }
  document.querySelector("#settings-source-info").textContent = `${source} · ${state.channels.length} channels`;
}

function renderAdultCategorySettings() {
  const list = document.querySelector("#adult-category-list");
  const categories = [...new Set(state.channels.map((channel) => channel.category || "Other"))].sort((a, b) => a.localeCompare(b));
  list.replaceChildren();
  if (!categories.length) {
    const empty = document.createElement("span");
    empty.className = "adult-category-empty";
    empty.textContent = "Connect a playlist to choose channel groups.";
    list.append(empty);
    return;
  }

  categories.forEach((category) => {
    const label = document.createElement("label");
    label.className = "adult-category-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = category;
    checkbox.checked = state.settings.adultCategories.includes(category);
    checkbox.disabled = !state.settings.pinHash;
    checkbox.addEventListener("change", () => {
      state.settings.adultCategories = checkbox.checked
        ? [...new Set([...state.settings.adultCategories, category])]
        : state.settings.adultCategories.filter((item) => item !== category);
      saveSettings();
    });
    const text = document.createElement("span");
    text.textContent = category;
    label.append(checkbox, text);
    list.append(label);
  });
}

function updateAdultLockUi() {
  const notice = document.querySelector("#adult-lock-notice");
  const configured = Boolean(state.settings.pinHash && state.settings.adultCategories.length);
  notice.hidden = !configured;
  document.querySelector("#adult-lock-title").textContent = state.adultUnlocked ? "Protected groups unlocked" : "Protected channels";
  document.querySelector("#adult-lock-description").textContent = state.adultUnlocked
    ? "Selected groups are visible until you lock them again."
    : "Enter your PIN to unlock selected categories.";
  document.querySelector("#adult-unlock-controls").hidden = state.adultUnlocked;
  document.querySelector("#adult-lock-now").hidden = !state.adultUnlocked;
  document.querySelector("#adult-lock-message").textContent = "";
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPin(pin, salt) {
  if (!globalThis.crypto?.subtle) throw new Error("PIN protection requires a secure browser context with Web Crypto support.");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: Uint8Array.from(salt.match(/.{2}/g), (byte) => Number.parseInt(byte, 16)),
    iterations: 210000,
    hash: "SHA-256",
  }, key, 256);
  return bytesToHex(bits);
}

async function verifyPin(pin) {
  if (!state.settings.pinHash || !state.settings.pinSalt) return false;
  const candidate = await hashPin(pin, state.settings.pinSalt);
  if (candidate.length !== state.settings.pinHash.length) return false;
  let difference = 0;
  for (let index = 0; index < candidate.length; index += 1) {
    difference |= candidate.charCodeAt(index) ^ state.settings.pinHash.charCodeAt(index);
  }
  return difference === 0;
}

function setSettingsTab(tabName, focus = false) {
  document.querySelectorAll("[data-settings-tab]").forEach((tab) => {
    const selected = tab.dataset.settingsTab === tabName;
    tab.classList.toggle("selected", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (focus && selected) tab.focus();
  });
  document.querySelectorAll("[data-settings-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.settingsPanel !== tabName;
  });
}

function configureRefreshTimers() {
  clearInterval(state.playlistRefreshTimer);
  clearInterval(state.epgRefreshTimer);
  clearInterval(state.epgProgressTimer);
  state.playlistRefreshTimer = null;
  state.epgRefreshTimer = null;
  state.epgProgressTimer = null;
  if (state.settings.playlistRefreshMinutes) {
    state.playlistRefreshTimer = setInterval(() => {
      void refreshPlaylist(true).catch((error) => showToast(`Automatic playlist refresh failed: ${error.message}`));
    }, state.settings.playlistRefreshMinutes * 60 * 1000);
  }
  if (state.settings.epgRefreshMinutes && getActiveEpgFeeds().length) {
    state.epgRefreshTimer = setInterval(() => {
      void refreshEpg(true).catch((error) => showToast(`Automatic EPG refresh failed: ${error.message}`));
    }, state.settings.epgRefreshMinutes * 60 * 1000);
  }
  state.epgProgressTimer = setInterval(updateProgramProgress, 30000);
}

function getActiveEpgFeeds() {
  const feeds = [];
  const addFeeds = (value, profileId = "", userAgent = state.settings.userAgent) => {
    String(value || "").split(/\r?\n/).map((url) => url.trim()).filter(Boolean).forEach((url) => {
      if (!feeds.some((feed) => feed.url === url && feed.profileId === profileId)) {
        feeds.push({ url, profileId, userAgent });
      }
    });
  };
  addFeeds(state.settings.epgUrl);

  let profiles = [];
  if (state.activePlaylistView === "all") {
    profiles = state.savedProfiles.filter((profile) => profile.enabled !== false);
  } else if (state.activePlaylistView !== "demo") {
    const profile = state.savedProfiles.find((item) => getProfileId(item) === state.activePlaylistView)
      || (state.sourceProfile && getProfileId(state.sourceProfile) === state.activePlaylistView ? state.sourceProfile : null);
    if (profile) profiles = [profile];
  } else if (state.sourceProfile) {
    profiles = [state.sourceProfile];
  }
  profiles.forEach((profile) => addFeeds(profile.epgUrl, getProfileId(profile), profile.userAgent || state.settings.userAgent));
  return feeds;
}

function getProfileId(profile) {
  if (profile.id) return profile.id;
  if (profile.type === "m3u") {
    const url = new URL(profile.url);
    return `m3u|${url.href}`;
  }
  return `${profile.type}|${profile.server || profile.url}|${profile.username || profile.mac || ""}`;
}

function getProfileLabel(profile) {
  if (profile.type === "m3u-local") return profile.label || "Local M3U playlist";
  const host = new URL(profile.server || profile.url).host;
  if (profile.type === "xtream") return `Xtream · ${host} · ${profile.username}`;
  if (profile.type === "stalker") return `Stalker · ${host}`;
  return `M3U · ${host}`;
}

function refreshSavedProfiles() {
  const panel = document.querySelector("#saved-profiles");
  const select = document.querySelector("#saved-profile-select");
  select.replaceChildren(new Option("Choose a saved sign-in", ""));
  state.savedProfiles.filter((profile) => profile.enabled !== false).forEach((profile) => {
    const option = new Option(profile.label || getProfileLabel(profile), getProfileId(profile));
    select.add(option);
  });
  if (state.savedProfiles.some((profile) => getProfileId(profile) === state.activeProfileId)) {
    select.value = state.activeProfileId;
  }
  panel.hidden = state.savedProfiles.length === 0;
  document.querySelector("#connect-saved-profile").disabled = !select.value;
  document.querySelector("#forget-saved-profile").disabled = !select.value;
  renderPlaylistManager();
  updatePlaylistViewOptions();
}

function renderPlaylistManager() {
  const list = document.querySelector("#playlist-manager-list");
  if (!list) return;
  list.replaceChildren();
  const enabledCount = state.savedProfiles.filter((profile) => profile.enabled !== false).length;
  document.querySelector("#playlist-manager-count").textContent = `${state.savedProfiles.length} saved · ${enabledCount} enabled`;
  document.querySelector("#combine-enabled-playlists").disabled = enabledCount === 0;
  document.querySelector("#delete-selected-playlists").disabled = state.selectedProfileIds.size === 0;
  document.querySelector("#select-all-playlists").checked = state.savedProfiles.length > 0
    && state.savedProfiles.every((profile) => state.selectedProfileIds.has(getProfileId(profile)));
  if (!state.savedProfiles.length) {
    list.append(createSportsElement("div", "playlist-manager-empty", "Connect an M3U, Xtream, or Stalker source to add it here."));
    return;
  }

  state.savedProfiles.forEach((profile) => {
    const id = getProfileId(profile);
    const row = document.createElement("article");
    row.className = "playlist-manager-row";
    row.dataset.profileId = id;
    const selected = document.createElement("input");
    selected.type = "checkbox";
    selected.dataset.profileSelect = "";
    selected.checked = state.selectedProfileIds.has(id);
    selected.setAttribute("aria-label", `Select ${profile.label || getProfileLabel(profile)} for deletion`);
    const info = document.createElement("div");
    info.className = "playlist-manager-meta";
    const name = document.createElement("input");
    name.className = "playlist-manager-name";
    name.type = "text";
    name.maxLength = 80;
    name.value = profile.label || getProfileLabel(profile);
    name.dataset.profileName = "";
    name.setAttribute("aria-label", `Name for ${profile.label || getProfileLabel(profile)}`);
    const details = document.createElement("small");
    const sourceDetails = profile.type === "m3u-local"
      ? `LOCAL M3U · ${profile.channels.length} channels`
      : `${profile.type === "xtream" ? "XTREAM" : profile.type === "stalker" ? "STALKER / MAG" : "M3U URL"} · ${new URL(profile.server || profile.url).host}`;
    const expiry = profile.expiresAt && Number(profile.expiresAt) > 0
      ? ` · Expires ${new Date(Number(profile.expiresAt) * 1000).toLocaleDateString()}`
      : "";
    details.textContent = `${sourceDetails}${expiry}`;
    const epgUrl = document.createElement("input");
    epgUrl.className = "playlist-manager-epg";
    epgUrl.type = "url";
    epgUrl.maxLength = 2048;
    epgUrl.placeholder = "Playlist XMLTV EPG URL (optional)";
    epgUrl.value = profile.epgUrl || "";
    epgUrl.dataset.profileEpg = "";
    epgUrl.setAttribute("aria-label", `XMLTV EPG URL for ${profile.label || getProfileLabel(profile)}`);
    info.append(name, details);
    info.append(epgUrl);
    const toggleLabel = document.createElement("label");
    toggleLabel.className = "playlist-manager-toggle";
    toggleLabel.append(document.createTextNode("Enabled "));
    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.checked = profile.enabled !== false;
    toggle.dataset.profileEnabled = "";
    toggle.setAttribute("aria-label", `Enable ${profile.label || getProfileLabel(profile)}`);
    toggleLabel.append(toggle);
    const open = document.createElement("button");
    open.type = "button";
    open.className = "playlist-manager-open";
    open.dataset.profileOpen = "";
    open.textContent = "View";
    row.append(selected, info, toggleLabel, open);
    list.append(row);
  });
}

function renderChannelManager() {
  const list = document.querySelector("#channel-manager-list");
  if (!list) return;
  const channels = state.channels.filter((channel) => channel.url);
  const showAll = document.querySelector("#show-all-channels");
  const hideAll = document.querySelector("#hide-all-channels");
  document.querySelector("#channel-manager-count").textContent = channels.length
    ? `${channels.length} channels across the loaded playlist view`
    : "Load a playlist to manage its channels.";
  showAll.disabled = !channels.length;
  hideAll.disabled = !channels.length;
  list.replaceChildren();
  if (!channels.length) {
    list.append(createSportsElement("div", "playlist-manager-empty", "Connect an M3U, Xtream, or Stalker playlist to manage channel visibility."));
    return;
  }

  const groups = new Map();
  channels.forEach((channel) => {
    const key = getChannelGroupKey(channel);
    if (!groups.has(key)) groups.set(key, { name: getChannelGroupName(channel), source: channel.sourceName || "", channels: [] });
    groups.get(key).channels.push(channel);
  });
  groups.forEach((group, key) => {
    const section = document.createElement("section");
    section.className = "channel-manager-group";
    const heading = document.createElement("label");
    heading.className = "channel-manager-group-heading";
    const hideGroup = document.createElement("input");
    hideGroup.type = "checkbox";
    hideGroup.checked = state.hiddenGroupIds.has(key);
    hideGroup.setAttribute("aria-label", `Hide group ${group.name}`);
    hideGroup.addEventListener("change", () => {
      if (hideGroup.checked) state.hiddenGroupIds.add(key);
      else state.hiddenGroupIds.delete(key);
      if (!persistChannelVisibility()) {
        hideGroup.checked = !hideGroup.checked;
        if (hideGroup.checked) state.hiddenGroupIds.add(key);
        else state.hiddenGroupIds.delete(key);
        return;
      }
      renderChannelManager();
      renderChannels();
    });
    const title = document.createElement("strong");
    title.textContent = group.name;
    const source = document.createElement("small");
    source.textContent = group.source ? `${group.source} · ${group.channels.length}` : String(group.channels.length);
    heading.append(hideGroup, title, source);
    const rows = document.createElement("div");
    rows.className = "channel-manager-group-rows";
    group.channels.forEach((channel) => {
      const row = document.createElement("div");
      row.className = "channel-manager-row";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = state.hiddenChannelIds.has(channel.id);
      checkbox.setAttribute("aria-label", `Hide channel ${channel.name}`);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) state.hiddenChannelIds.add(channel.id);
        else state.hiddenChannelIds.delete(channel.id);
        if (!persistChannelVisibility()) {
          checkbox.checked = !checkbox.checked;
          if (checkbox.checked) state.hiddenChannelIds.add(channel.id);
          else state.hiddenChannelIds.delete(channel.id);
          return;
        }
        renderChannels();
      });
      const name = document.createElement("span");
      name.textContent = channel.name;
      const folder = document.createElement("input");
      folder.type = "text";
      folder.maxLength = 60;
      folder.placeholder = "Folder";
      folder.value = state.customChannelGroups[channel.id] || "";
      folder.setAttribute("aria-label", `Custom folder for ${channel.name}`);
      folder.addEventListener("change", () => {
        const previous = state.customChannelGroups[channel.id];
        const value = folder.value.trim();
        if (value) state.customChannelGroups[channel.id] = value;
        else delete state.customChannelGroups[channel.id];
        if (!persistCustomChannelGroups()) {
          if (previous) state.customChannelGroups[channel.id] = previous;
          else delete state.customChannelGroups[channel.id];
          folder.value = previous || "";
          return;
        }
        renderChannelManager();
        renderChannels();
      });
      row.append(checkbox, name, folder);
      rows.append(row);
    });
    section.append(heading, rows);
    list.append(section);
  });
}

function setAllChannelVisibility(hidden) {
  const channels = state.channels.filter((channel) => channel.url);
  const channelIds = new Set(channels.map((channel) => channel.id));
  const groupIds = new Set(channels.map(getChannelGroupKey));
  const previousChannelIds = new Set(state.hiddenChannelIds);
  const previousGroupIds = new Set(state.hiddenGroupIds);
  if (hidden) {
    channelIds.forEach((id) => state.hiddenChannelIds.add(id));
    groupIds.forEach((id) => state.hiddenGroupIds.add(id));
  } else {
    channelIds.forEach((id) => state.hiddenChannelIds.delete(id));
    groupIds.forEach((id) => state.hiddenGroupIds.delete(id));
  }
  if (!persistChannelVisibility()) {
    state.hiddenChannelIds = previousChannelIds;
    state.hiddenGroupIds = previousGroupIds;
    return;
  }
  document.querySelector("#channel-manager-status").textContent = hidden
    ? "All channels and groups in this playlist view are hidden."
    : "All channels and groups in this playlist view are visible.";
  renderChannelManager();
  renderChannels();
}

function updatePlaylistViewOptions() {
  const select = document.querySelector("#playlist-view-select");
  if (!select) return;
  const view = state.activePlaylistView;
  select.replaceChildren(new Option("Demo guide", "demo"));
  const enabled = state.savedProfiles.filter((profile) => profile.enabled !== false);
  if (enabled.length) {
    select.add(new Option(`All enabled playlists (${enabled.length})`, "all"));
    enabled.forEach((profile) => select.add(new Option(profile.label || getProfileLabel(profile), getProfileId(profile))));
  }
  if (state.sourceProfile && !state.savedProfiles.some((profile) => getProfileId(profile) === getProfileId(state.sourceProfile))) {
    select.add(new Option(`${state.sourceProfile.label || getProfileLabel(state.sourceProfile)} · session only`, getProfileId(state.sourceProfile)));
  }
  select.value = [...select.options].some((option) => option.value === view) ? view : "demo";
}

function persistManagedProfiles(profiles) {
  try {
    localStorage.setItem("zion-saved-profiles", JSON.stringify(profiles));
  } catch (error) {
    showToast(`Couldn't save playlist manager changes: ${error.message}`);
    return false;
  }
  state.savedProfiles = profiles;
  const savedIds = new Set(profiles.map((profile) => getProfileId(profile)));
  state.selectedProfileIds = new Set([...state.selectedProfileIds].filter((id) => savedIds.has(id)));
  refreshSavedProfiles();
  configureRefreshTimers();
  return true;
}

function updatePlaylistSelectionControls() {
  const profiles = state.savedProfiles;
  document.querySelector("#delete-selected-playlists").disabled = state.selectedProfileIds.size === 0;
  document.querySelector("#select-all-playlists").checked = profiles.length > 0
    && profiles.every((profile) => state.selectedProfileIds.has(getProfileId(profile)));
}

document.querySelector("#playlist-manager-list").addEventListener("change", (event) => {
  const row = event.target.closest("[data-profile-id]");
  if (!row) return;
  const profileId = row.dataset.profileId;
  if (event.target.matches("[data-profile-select]")) {
    if (event.target.checked) state.selectedProfileIds.add(profileId);
    else state.selectedProfileIds.delete(profileId);
    updatePlaylistSelectionControls();
    return;
  }
  const profiles = state.savedProfiles.map((profile) => {
    if (getProfileId(profile) !== profileId) return profile;
    if (event.target.matches("[data-profile-enabled]")) return { ...profile, enabled: event.target.checked };
    if (event.target.matches("[data-profile-name]")) {
      return { ...profile, label: event.target.value.trim().slice(0, 80) || getProfileLabel(profile) };
    }
    if (event.target.matches("[data-profile-epg]")) {
      return { ...profile, epgUrl: event.target.value.trim().slice(0, 2048) };
    }
    return profile;
  });
  const updated = profiles.find((profile) => getProfileId(profile) === profileId);
  if (!updated || !persistManagedProfiles(profiles)) return;
  if (state.sourceProfile && getProfileId(state.sourceProfile) === profileId) state.sourceProfile = updated;
  if (state.activePlaylistView === profileId) {
    if (updated.enabled === false) {
      void loadPlaylistView("demo").catch((error) => {
        document.querySelector("#playlist-manager-status").textContent = error.message;
      });
    } else {
      state.playlistName = updated.label || getProfileLabel(updated);
      updatePlaylistSummary();
      updatePlaylistViewOptions();
    }
  } else if (state.activePlaylistView === "all" && event.target.matches("[data-profile-enabled]")) {
    void loadPlaylistView("all").catch((error) => showToast(`Couldn't reload enabled playlists: ${error.message}`));
  }
});

document.querySelector("#playlist-manager-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-profile-open]");
  if (!button) return;
  const row = button.closest("[data-profile-id]");
  if (row) void loadPlaylistView(row.dataset.profileId).catch((error) => {
    document.querySelector("#playlist-manager-status").textContent = error.message;
    showToast(`Couldn't load playlist: ${error.message}`);
  });
});

document.querySelector("#select-all-playlists").addEventListener("change", (event) => {
  state.selectedProfileIds = event.target.checked
    ? new Set(state.savedProfiles.map((profile) => getProfileId(profile)))
    : new Set();
  renderPlaylistManager();
});

document.querySelector("#delete-selected-playlists").addEventListener("click", () => {
  const selectedIds = new Set(state.selectedProfileIds);
  if (!selectedIds.size) return;
  if (!window.confirm(`Delete ${selectedIds.size} selected playlist${selectedIds.size === 1 ? "" : "s"} from this device?`)) return;
  const profiles = state.savedProfiles.filter((profile) => !selectedIds.has(getProfileId(profile)));
  if (!persistManagedProfiles(profiles)) return;
  if (state.activeProfileId && selectedIds.has(state.activeProfileId)) clearActiveProfile();
  if (selectedIds.has(state.activePlaylistView)) {
    void loadPlaylistView("demo").catch((error) => showToast(`Couldn't switch to the demo guide: ${error.message}`));
  } else if (state.activePlaylistView === "all") {
    void loadPlaylistView("all").catch((error) => showToast(`Couldn't reload enabled playlists: ${error.message}`));
  }
  document.querySelector("#playlist-manager-status").textContent = `Deleted ${selectedIds.size} playlist${selectedIds.size === 1 ? "" : "s"}.`;
});

document.querySelector("#combine-enabled-playlists").addEventListener("click", () => {
  void loadPlaylistView("all").catch((error) => showToast(`Couldn't combine playlists: ${error.message}`));
});

document.querySelector("#playlist-view-select").addEventListener("change", (event) => {
  void loadPlaylistView(event.target.value).catch((error) => {
    showToast(`Couldn't load that playlist view: ${error.message}`);
    updatePlaylistViewOptions();
  });
});
document.querySelector("#show-all-channels").addEventListener("click", () => setAllChannelVisibility(false));
document.querySelector("#hide-all-channels").addEventListener("click", () => setAllChannelVisibility(true));

function setActivePlaylistView(view) {
  state.activePlaylistView = view;
  try {
    localStorage.setItem("zion-playlist-view", view);
  } catch (error) {
    showToast(`Couldn't save the selected playlist view: ${error.message}`);
  }
  updatePlaylistViewOptions();
  updatePlaylistSummary();
  updateSettingsSource();
  configureRefreshTimers();
  if (getActiveEpgFeeds().length) {
    void refreshEpg(true).catch((error) => showToast(`Couldn't load the XMLTV guide: ${error.message}`));
  }
}

function saveLoginProfile(profile, remember, quiet = false) {
  const profileId = getProfileId(profile);
  const existing = state.savedProfiles.find((saved) => getProfileId(saved) === profileId);
  profile.enabled = true;
  profile.userAgent = String(profile.userAgent || "").slice(0, 512);
  profile.epgUrl = String(profile.epgUrl || "").trim().slice(0, 2048);
  profile.expiresAt = String(profile.expiresAt || "");
  let profiles = state.savedProfiles.filter((saved) => getProfileId(saved) !== profileId);
  let activeProfileId = state.activeProfileId;
  if (remember) {
    profile.id = profileId;
    profile.label = String(profile.label || existing?.label || getProfileLabel(profile)).trim().slice(0, 80);
    profiles = [...profiles, profile];
    activeProfileId = profileId;
  } else {
    activeProfileId = null;
  }

  try {
    localStorage.setItem("zion-saved-profiles", JSON.stringify(profiles));
    if (activeProfileId) localStorage.setItem("zion-active-profile", activeProfileId);
    else localStorage.removeItem("zion-active-profile");
    state.savedProfiles = profiles;
    state.activeProfileId = activeProfileId;
    refreshSavedProfiles();
    if (!remember && !quiet) showToast("This login will not be remembered on this device.");
  } catch (error) {
    showToast(`Couldn't save sign-in settings: ${error.message}`);
  }
}

function clearActiveProfile() {
  try {
    localStorage.removeItem("zion-active-profile");
    state.activeProfileId = null;
    refreshSavedProfiles();
  } catch (error) {
    showToast(`Couldn't clear the startup sign-in: ${error.message}`);
  }
}

function forgetSavedProfile(profile) {
  const profileId = getProfileId(profile);
  const profiles = state.savedProfiles.filter((saved) => getProfileId(saved) !== profileId);
  try {
    localStorage.setItem("zion-saved-profiles", JSON.stringify(profiles));
    if (state.activeProfileId === profileId) localStorage.removeItem("zion-active-profile");
    state.savedProfiles = profiles;
    if (state.activeProfileId === profileId) state.activeProfileId = null;
    refreshSavedProfiles();
    showToast("Saved sign-in removed from this device.");
  } catch (error) {
    showToast(`Couldn't remove the saved sign-in: ${error.message}`);
  }
}

function stopStream(video) {
  const hls = hlsInstances.get(video);
  if (hls) {
    hls.destroy();
    hlsInstances.delete(video);
  }
  const mpegtsPlayer = mpegtsInstances.get(video);
  if (mpegtsPlayer) {
    mpegtsPlayer.destroy();
    mpegtsInstances.delete(video);
  }
  const streamState = streamStates.get(video);
  if (streamState?.timeout) clearTimeout(streamState.timeout);
  streamStates.delete(video);
  video.onerror = null;
  video.onplaying = null;
  video.pause();
  video.removeAttribute("src");
  video.load();
}

function isHlsUrl(url) {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".m3u8");
  } catch {
    return false;
  }
}

function isMpegTsUrl(url) {
  try {
    return /\.(?:ts|m2ts)$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

function loadMpegtsLibrary() {
  if (window.mpegts) return Promise.resolve(window.mpegts);
  if (mpegtsLoadPromise) return mpegtsLoadPromise;
  mpegtsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mpegts.js@1.8.2/dist/mpegts.js";
    script.async = true;
    script.onload = () => {
      if (window.mpegts) resolve(window.mpegts);
      else reject(new Error("mpegts.js loaded without its browser API."));
    };
    script.onerror = () => reject(new Error("Could not load mpegts.js from jsDelivr."));
    document.head.append(script);
  }).catch((error) => {
    mpegtsLoadPromise = null;
    throw error;
  });
  return mpegtsLoadPromise;
}

function reportStreamFailure(status, url, format = "auto") {
  let message = "Stream failed. Check the URL and provider access; browser CORS may require provider allow-listing or a trusted proxy.";
  if (format === "mpegts") {
    message = "MPEG-TS failed. Check stream access, browser Media Source support, and provider CORS settings.";
  } else if (format === "hls" || isHlsUrl(url)) {
    message = "HLS failed. The playlist or segments may be blocked by CORS; ask the provider to allow this app or use a trusted proxy.";
  }
  console.warn(`[Zion Streams] ${message} The channel list remains available.`);
  status.textContent = message;
  showToast(message);
}

function loadStream(video, url, status, userAgent = "", isLive = true) {
  stopStream(video);
  status.textContent = "Loading stream…";
  const hlsUrl = isHlsUrl(url);
  const mpegtsUrl = isMpegTsUrl(url);
  const selectedFormat = state.settings.streamFormat;
  const useHls = selectedFormat === "hls" || (selectedFormat === "auto" && hlsUrl);
  const useMpegTs = selectedFormat === "mpegts" || (selectedFormat === "auto" && !hlsUrl && mpegtsUrl);
  if (selectedFormat === "mpegts" && hlsUrl) {
    status.textContent = "Direct MPEG-TS mode needs a .ts stream. Switch to Auto or HLS for this playlist.";
    showToast(status.textContent);
    return;
  }
  if (selectedFormat === "hls" && mpegtsUrl) {
    status.textContent = "HLS mode needs an HLS playlist. Switch to Auto or Direct MPEG-TS for this stream.";
    showToast(status.textContent);
    return;
  }
  const hlsLibrary = window.Hls;
  const streamState = { failed: false };
  streamStates.set(video, streamState);
  streamState.timeout = setTimeout(() => {
    if (streamStates.get(video) !== streamState || streamState.failed) return;
    streamState.failed = true;
    const message = "Stream did not start within 25 seconds. Check its URL or provider; this channel remains in your playlist.";
    console.warn(`[Zion Streams] ${message}`);
    status.textContent = message;
    showToast(message);
  }, 25000);
  video.onerror = () => {
    if (streamStates.get(video) === streamState && !streamState.failed) {
      streamState.failed = true;
      clearTimeout(streamState.timeout);
      reportStreamFailure(status, url, useMpegTs ? "mpegts" : useHls ? "hls" : "auto");
    }
  };
  video.onplaying = () => {
    if (streamStates.get(video) === streamState) {
      clearTimeout(streamState.timeout);
      status.textContent = "";
    }
  };

  const play = () => video.play().catch(() => {
    if (streamStates.get(video) === streamState && !streamState.failed) {
      clearTimeout(streamState.timeout);
      status.textContent = "Press play to start this stream.";
    }
  });

  if (useMpegTs) {
    status.textContent = "Loading MPEG-TS playback engine…";
    void loadMpegtsLibrary().then((mpegtsLibrary) => {
      if (streamStates.get(video) !== streamState) return;
      if (!mpegtsLibrary.isSupported()) {
        throw new Error("Media Source Extensions are not supported in this browser.");
      }
      const mpegtsPlayer = mpegtsLibrary.createPlayer(
        { type: "mpegts", isLive, url },
        {
          enableWorker: true,
          enableStashBuffer: state.settings.bufferMode !== "low",
          stashInitialSize: state.settings.bufferMode === "low" ? 64 * 1024 : 256 * 1024,
          liveBufferLatencyChasing: isLive,
          liveBufferLatencyMaxLatency: state.settings.bufferMode === "low" ? 1.5 : 2,
          liveBufferLatencyMinRemain: 0.4,
          autoCleanupSourceBuffer: true,
          autoCleanupMaxBackwardDuration: 30,
          autoCleanupMinBackwardDuration: 10,
          ...(userAgent ? { headers: { "X-User-Agent": userAgent } } : {}),
        },
      );
      mpegtsInstances.set(video, mpegtsPlayer);
      mpegtsPlayer.on(mpegtsLibrary.Events.ERROR, () => {
        if (streamStates.get(video) !== streamState || streamState.failed) return;
        streamState.failed = true;
        clearTimeout(streamState.timeout);
        reportStreamFailure(status, url, "mpegts");
        mpegtsPlayer.destroy();
        mpegtsInstances.delete(video);
      });
      mpegtsPlayer.attachMediaElement(video);
      mpegtsPlayer.load();
      void mpegtsPlayer.play().catch(() => {
        if (streamStates.get(video) === streamState && !streamState.failed) {
          clearTimeout(streamState.timeout);
          status.textContent = "Press play to start this stream.";
        }
      });
    }).catch((error) => {
      if (streamStates.get(video) !== streamState || streamState.failed) return;
      streamState.failed = true;
      clearTimeout(streamState.timeout);
      status.textContent = `Could not start MPEG-TS playback: ${error.message}`;
      showToast(status.textContent);
    });
    return;
  }

  if (useHls && hlsLibrary?.isSupported()) {
    const hls = new hlsLibrary({
      enableWorker: true,
      lowLatencyMode: true,
      startLevel: -1,
      startFragPrefetch: true,
      capLevelToPlayerSize: true,
      maxBufferHole: 0.3,
      maxFragLookUpTolerance: 0.1,
      liveSyncDurationCount: 2,
      liveMaxLatencyDurationCount: 5,
      maxLoadingDelay: 4,
      manifestLoadingTimeOut: 10000,
      manifestLoadingMaxRetry: 1,
      fragLoadingTimeOut: 20000,
      fragLoadingMaxRetry: 2,
      ...getBufferConfiguration(),
      ...(userAgent ? { xhrSetup: (xhr) => xhr.setRequestHeader("X-User-Agent", userAgent) } : {}),
    });
    hlsInstances.set(video, hls);
    hls.on(hlsLibrary.Events.MANIFEST_PARSED, play);
    hls.on(hlsLibrary.Events.ERROR, (_event, data) => {
      if (!data.fatal || streamState.failed || streamStates.get(video) !== streamState) return;
      streamState.failed = true;
      clearTimeout(streamState.timeout);
      reportStreamFailure(status, url);
      hls.destroy();
      hlsInstances.delete(video);
    });
    hls.loadSource(url);
    hls.attachMedia(video);
    return;
  }

  if (useHls && !video.canPlayType("application/vnd.apple.mpegurl")) {
    const message = hlsLibrary
      ? "This browser cannot play HLS streams."
      : "HLS.js could not load and this browser has no native HLS support.";
    status.textContent = message;
    showToast(message);
    return;
  }

  if (useHls) status.textContent = "Playing HLS with native browser support.";
  video.src = url;
  play();
}

function renderChannels() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const channels = visibleChannels().filter((channel) => {
    const category = getChannelGroupName(channel);
    const matchesQuery = `${channel.name} ${category} ${channel.number ?? ""}`.toLocaleLowerCase().includes(query);
    const matchesFilter = state.filter === "All" || category === state.filter;
    const matchesFavorites = state.view !== "favorites" || state.favorites.has(channel.id);
    return matchesQuery && matchesFilter && matchesFavorites;
  });

  const channelList = document.querySelector("#epg-channel-list");
  channelList.replaceChildren();
  emptyState.hidden = channels.length > 0;
  emptyState.querySelector("strong").textContent = channels.length ? ""
    : state.contentMode === "movie" ? "No movies found"
      : state.contentMode === "series" ? "No TV shows found" : "No channels found";
  emptyState.querySelector("span").textContent = channels.length
    ? ""
    : state.contentMode === "movie"
      ? "This playlist may not provide VOD movies, or its M3U categories may not identify them."
      : state.contentMode === "series"
        ? "Xtream TV shows appear here when the provider supports the standard series API."
      : "Try another search or add a playlist.";
  document.querySelector("#program-guide").hidden = state.contentMode !== "live";
  document.querySelector("#channel-heading").textContent = state.view === "favorites"
    ? `Favorite ${state.contentMode === "movie" ? "movies" : state.contentMode === "series" ? "TV shows" : "channels"}`
    : state.contentMode === "movie" ? "Movies" : state.contentMode === "series" ? "TV shows" : "Live channels";
  document.querySelector(".epg-list-heading > span:first-child").textContent = state.contentMode === "movie"
    ? "MOVIES" : state.contentMode === "series" ? "TV SHOWS" : "CHANNELS";
  document.querySelector('[data-content-mode="series"]').hidden = state.remoteConfig.features.movies === false;
  document.querySelector("#guide-channel-count").textContent = String(channels.length);
  const groups = new Map();
  channels.forEach((channel) => {
    const category = getChannelGroupName(channel);
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(channel);
  });

  for (const [category, groupChannels] of groups) {
    const group = document.createElement("section");
    group.className = "epg-group";
    const collapsed = state.collapsedGroups.has(category);
    const toggle = document.createElement("button");
    toggle.className = "epg-group-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", String(!collapsed));
    const chevron = document.createElement("span");
    chevron.className = "group-chevron";
    chevron.textContent = "⌄";
    const title = document.createElement("strong");
    title.textContent = category;
    const count = document.createElement("span");
    count.className = "group-count";
    count.textContent = String(groupChannels.length);
    toggle.append(chevron, title, count);

    const rows = document.createElement("div");
    rows.className = "epg-group-rows";
    rows.hidden = collapsed;
    toggle.addEventListener("click", () => {
      if (state.collapsedGroups.has(category)) state.collapsedGroups.delete(category);
      else state.collapsedGroups.add(category);
      rows.hidden = state.collapsedGroups.has(category);
      toggle.setAttribute("aria-expanded", String(!rows.hidden));
      group.classList.toggle("is-collapsed", rows.hidden);
    });

    groupChannels.forEach((channel, index) => {
      const row = document.createElement("div");
      row.className = `epg-channel${state.currentChannelId === channel.id ? " is-playing" : ""}`;
      const playButton = document.createElement("button");
      playButton.className = "epg-channel-main";
      playButton.type = "button";
      playButton.setAttribute("aria-label", `Play channel ${channel.number || index + 1}, ${channel.name}`);
      playButton.setAttribute("aria-current", String(state.currentChannelId === channel.id));

      const number = document.createElement("span");
      number.className = "channel-number";
      number.textContent = channel.number || String(index + 1).padStart(2, "0");

      const logo = document.createElement("span");
      logo.className = "guide-channel-logo";
      const fallback = document.createElement("span");
      fallback.className = "guide-logo-fallback";
      fallback.textContent = channel.symbol || channel.name.slice(0, 2).toUpperCase();
      logo.append(fallback);
      if (channel.logo) {
        const image = document.createElement("img");
        image.src = channel.logo;
        image.alt = "";
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        image.addEventListener("error", () => image.remove());
        logo.append(image);
      }

      const copy = document.createElement("span");
      copy.className = "epg-channel-copy";
      const name = document.createElement("strong");
      name.textContent = channel.name;
      const detail = document.createElement("small");
      const schedule = state.epgSchedule.get(channel.id);
      const program = schedule?.program || channel.program || channel.nowPlaying || "Live channel";
      detail.textContent = channel.sourceName ? `${channel.sourceName} · ${program}` : program;
      copy.append(name, detail);

      playButton.append(number, logo, copy);
      playButton.addEventListener("click", () => {
        if (channel.mediaType === "series") {
          void openSeriesDetails(channel);
          return;
        }
        if (!channel.url) {
          showToast(`${channel.name} is a demo channel. Add a playlist to watch live.`);
          return;
        }
        openPlayer(channel);
      });
      const favorite = document.createElement("button");
      favorite.className = `epg-favorite${state.favorites.has(channel.id) ? " is-favorite" : ""}`;
      favorite.type = "button";
      favorite.setAttribute("aria-label", `${state.favorites.has(channel.id) ? "Remove" : "Add"} ${channel.name} ${state.favorites.has(channel.id) ? "from" : "to"} favorites`);
      favorite.setAttribute("aria-pressed", String(state.favorites.has(channel.id)));
      favorite.textContent = state.favorites.has(channel.id) ? "♥" : "♡";
      favorite.addEventListener("click", () => {
        const wasFavorite = state.favorites.has(channel.id);
        if (state.favorites.has(channel.id)) state.favorites.delete(channel.id);
        else state.favorites.add(channel.id);
        try {
          localStorage.setItem("zion-favorites", JSON.stringify([...state.favorites]));
        } catch (error) {
          if (wasFavorite) state.favorites.add(channel.id);
          else state.favorites.delete(channel.id);
          showToast(`Couldn't save favorites: ${error.message}`);
          return;
        }
        updatePlayerQuickControls();
        renderChannels();
      });
      row.append(playButton, favorite);
      rows.append(row);
    });

    group.append(toggle, rows);
    channelList.append(group);
  }
}

function openPlayer(channel) {
  if (!state.remoteConfig.appEnabled || state.remoteConfig.maintenanceMode) return;
  if (channel.mediaType === "movie" && state.remoteConfig.features.movies === false) return;
  if (isChannelProtected(channel)) {
    showToast("Unlock this channel group in the guide before playing it.");
    return;
  }
  if (document.pictureInPictureElement === mainVideo) {
    void document.exitPictureInPicture().catch((error) => {
      showToast(`Could not exit native PiP before switching channels (${describePictureInPictureError(error)}).`, 6000);
    });
    void openInlineMiniPlayer("Switching channels from native PiP");
  }
  setView("live");
  const previousChannelId = state.currentChannelId;
  const preservePreviousFrame = Boolean(previousChannelId && mainVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA);
  cancelVideoTransition();
  const targetVideo = preservePreviousFrame ? standbyVideo : mainVideo;
  const switchToken = state.videoSwitchToken;
  targetVideo.classList.remove("is-active", "is-ready", "is-fading");
  targetVideo.classList.add(preservePreviousFrame ? "is-staging" : "is-active");
  targetVideo.playbackRate = 1;
  [...targetVideo.textTracks].forEach((track) => { track.mode = "disabled"; });
  state.playerRate = 1;
  document.querySelector("#stage-empty").hidden = preservePreviousFrame;
  targetVideo.addEventListener("loadeddata", () => {
    if (switchToken !== state.videoSwitchToken) return;
    if (!preservePreviousFrame) {
      document.querySelector("#stage-empty").hidden = true;
      return;
    }
    targetVideo.classList.remove("is-staging");
    targetVideo.classList.add("is-ready");
    mainVideo.classList.remove("is-active");
    mainVideo.classList.add("is-fading");
    state.videoSwitchTimer = setTimeout(() => {
      if (switchToken !== state.videoSwitchToken) return;
      const previousVideo = mainVideo;
      mainVideo = targetVideo;
      standbyVideo = previousVideo;
      mainVideo.classList.remove("is-ready");
      mainVideo.classList.add("is-active");
      standbyVideo.classList.remove("is-active", "is-ready", "is-fading");
      standbyVideo.classList.add("is-staging");
      state.videoSwitchTimer = null;
      stopStream(standbyVideo);
      updatePlayButton();
      updatePlaybackProgress();
      updatePlayerQuickControls();
    }, 240);
  }, { once: true });
  state.currentChannelId = channel.id;
  state.currentMedia = channel;
  state.lastChannelId = channel.id;
  try {
    localStorage.setItem("zion-last-channel", channel.id);
  } catch (error) {
    showToast(`Couldn't remember the last channel: ${error.message}`);
  }
  document.querySelector("#live-channel-number").textContent = channel.number || channel.category || "LIVE TV";
  document.querySelector("#live-channel-name").textContent = channel.name;
  document.querySelector("#mini-pip-channel-title").textContent = channel.name;
  document.querySelector("#playback-type-label").textContent = channel.seriesId
    ? "EPISODE" : channel.mediaType === "movie" ? "MOVIE" : "LIVE";
  document.querySelector("#transport-channel-title").textContent = `${channel.name} · Zion Streams`;
  updateCurrentProgramGuide(channel);
  const logo = document.querySelector("#live-channel-logo");
  const fallback = document.querySelector("#live-channel-fallback");
  if (channel.logo) {
    logo.src = channel.logo;
    logo.hidden = false;
    fallback.hidden = true;
    logo.onerror = () => {
      logo.hidden = true;
      fallback.hidden = false;
    };
  } else {
    logo.removeAttribute("src");
    logo.hidden = true;
    fallback.hidden = false;
    fallback.textContent = channel.symbol || channel.name.slice(0, 1).toUpperCase();
  }
  setStalkerCookieForChannel(channel);
  loadStream(targetVideo, channel.url, playerStatus, channel.userAgent || state.settings.userAgent, channel.mediaType !== "movie");
  applySettings();
  updatePlayerQuickControls();
  showPlayerOverlayForChannel();
  renderChannels();
}

function cancelVideoTransition() {
  clearTimeout(state.videoSwitchTimer);
  state.videoSwitchTimer = null;
  state.videoSwitchToken += 1;
  mainVideo.classList.remove("is-fading", "is-ready");
  mainVideo.classList.add("is-active");
  standbyVideo.classList.remove("is-active", "is-ready", "is-fading");
  standbyVideo.classList.add("is-staging");
}

function resetLivePlayer() {
  if (state.inlinePipOpen) clearInlinePipSurface();
  cancelVideoTransition();
  playerVideos.forEach(stopStream);
  mainVideo = primaryVideo;
  standbyVideo = secondaryVideo;
  primaryVideo.classList.remove("is-ready", "is-fading", "is-staging");
  primaryVideo.classList.add("is-active");
  secondaryVideo.classList.remove("is-active", "is-ready", "is-fading");
  secondaryVideo.classList.add("is-staging");
  state.currentChannelId = null;
  state.currentMedia = null;
  clearTimeout(state.playerOverlayTimer);
  state.playerOverlayTimer = null;
  updatePlayerProgramOverlay(null, null);
  setPlayerOverlayVisible(false);
  document.querySelector("#live-channel-number").textContent = "ZION STREAMS";
  document.querySelector("#live-channel-name").textContent = "Choose a channel";
  document.querySelector("#playback-type-label").textContent = "LIVE";
  document.querySelector("#transport-channel-title").textContent = "Zion Streams · Live TV";
  document.querySelector("#current-program").textContent = "Select a channel";
  document.querySelector("#current-program-channel").textContent = "Choose a channel";
  document.querySelector("#next-program").textContent = "Schedule unavailable";
  document.querySelector("#current-program-description").textContent = "";
  document.querySelector("#next-program-description").textContent = "Guide data was not included with this playlist";
  document.querySelector("#current-program-progress").hidden = true;
  document.querySelector("#current-program-progress").value = 0;
  document.querySelector("#stage-empty").hidden = false;
  document.querySelector("#live-channel-logo").removeAttribute("src");
  document.querySelector("#live-channel-logo").hidden = true;
  document.querySelector("#live-channel-fallback").hidden = false;
  updatePlayButton();
  updatePlaybackProgress();
  updatePlayerQuickControls();
  renderChannels();
}

function setGuideVisible(visible) {
  epgPanel.hidden = !visible;
  livePlayerLayout.classList.toggle("guide-hidden", !visible);
  document.querySelector("#toggle-guide").setAttribute("aria-expanded", String(visible));
  document.querySelector("#show-guide").hidden = visible;
}

function playAdjacentChannel(direction) {
  const playable = visibleChannels().filter((channel) => channel.url);
  if (!playable.length) {
    showToast("Add a playlist before switching channels.");
    return;
  }
  const currentIndex = playable.findIndex((channel) => channel.id === state.currentChannelId);
  const nextIndex = currentIndex < 0
    ? 0
    : (currentIndex + direction + playable.length) % playable.length;
  openPlayer(playable[nextIndex]);
}

function updatePlayButton() {
  const button = document.querySelector("#toggle-play");
  button.textContent = mainVideo.paused ? "▶" : "Ⅱ";
  button.setAttribute("aria-label", mainVideo.paused ? "Play" : "Pause");
}

function updatePlaybackProgress() {
  const seek = document.querySelector("#playback-seek");
  const duration = mainVideo.duration;
  if (!Number.isFinite(duration) || duration <= 0) {
    seek.disabled = true;
    document.querySelector("#playback-time").textContent = "LIVE";
    document.querySelector("#playback-duration").textContent = "LIVE";
    return;
  }
  seek.disabled = false;
  seek.value = String(Math.round((mainVideo.currentTime / duration) * 1000));
  document.querySelector("#playback-time").textContent = formatPlayerTime(mainVideo.currentTime);
  document.querySelector("#playback-duration").textContent = formatPlayerTime(duration);
}

function formatPlayerTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

function updatePlayerQuickControls() {
  const channel = state.currentMedia || state.channels.find((item) => item.id === state.currentChannelId);
  const favorite = Boolean(channel && state.favorites.has(channel.id));
  const favoriteButton = document.querySelector("#player-favorite");
  favoriteButton.textContent = favorite ? "♥" : "♡";
  favoriteButton.disabled = !channel;
  favoriteButton.setAttribute("aria-pressed", String(favorite));
  favoriteButton.setAttribute("aria-label", favorite ? "Remove channel from favorites" : "Add channel to favorites");

  const speedButton = document.querySelector("#playback-speed");
  const canChangeSpeed = channel?.mediaType === "movie"
    && Number.isFinite(mainVideo.duration)
    && mainVideo.duration > 0;
  speedButton.disabled = !canChangeSpeed;
  speedButton.textContent = `${state.playerRate}×`;
  speedButton.setAttribute("aria-label", canChangeSpeed
    ? `Playback speed ${state.playerRate} times`
    : "Playback speed is available for on-demand video");

  const tracks = [...mainVideo.textTracks].filter((track) => ["captions", "subtitles"].includes(track.kind));
  const selected = tracks.findIndex((track) => track.mode === "showing");
  const captionsButton = document.querySelector("#captions-button");
  captionsButton.disabled = tracks.length === 0;
  captionsButton.setAttribute("aria-pressed", String(selected >= 0));
  captionsButton.setAttribute("aria-label", selected >= 0
    ? `Captions on: ${tracks[selected].label || "track"}`
    : tracks.length ? "Turn captions on" : "Captions unavailable for this stream");
  captionsButton.classList.toggle("is-selected", selected >= 0);
}

function toggleCurrentFavorite() {
  const channel = state.currentMedia || state.channels.find((item) => item.id === state.currentChannelId);
  if (!channel) return;
  const wasFavorite = state.favorites.has(channel.id);
  if (state.favorites.has(channel.id)) state.favorites.delete(channel.id);
  else state.favorites.add(channel.id);
  try {
    localStorage.setItem("zion-favorites", JSON.stringify([...state.favorites]));
  } catch (error) {
    if (wasFavorite) state.favorites.add(channel.id);
    else state.favorites.delete(channel.id);
    showToast(`Couldn't save favorites: ${error.message}`);
    return;
  }
  updatePlayerQuickControls();
  renderChannels();
}

function cyclePlaybackSpeed() {
  const speeds = [1, 1.25, 1.5, 2];
  const currentIndex = speeds.indexOf(state.playerRate);
  state.playerRate = speeds[(currentIndex + 1) % speeds.length];
  mainVideo.playbackRate = state.playerRate;
  updatePlayerQuickControls();
}

function cycleCaptions() {
  const tracks = [...mainVideo.textTracks].filter((track) => ["captions", "subtitles"].includes(track.kind));
  if (!tracks.length) {
    showToast("This stream does not provide selectable subtitle or caption tracks.");
    return;
  }
  const activeIndex = tracks.findIndex((track) => track.mode === "showing");
  tracks.forEach((track) => { track.mode = "disabled"; });
  if (activeIndex < 0) tracks[0].mode = "showing";
  else if (activeIndex < tracks.length - 1) tracks[activeIndex + 1].mode = "showing";
  updatePlayerQuickControls();
}

function showTVPlaybackChrome() {
  clearTimeout(state.tvChromeTimer);
  livePlayerLayout.classList.remove("tv-chrome-hidden");
  if (!document.fullscreenElement || !document.body.classList.contains("tv-navigation")) return;
  state.tvChromeTimer = setTimeout(() => {
    if (livePlayerLayout.classList.contains("tv-nav-open")) return;
    livePlayerLayout.classList.add("tv-chrome-hidden");
    if (livePlayerLayout.contains(document.activeElement)
        && document.activeElement.matches(".stage-topline button, .transport-bar button, .transport-bar input")) {
      mainVideo.focus();
    }
  }, 5000);
}

function openTVNavigation() {
  if (document.fullscreenElement !== livePlayerLayout) return;
  clearTimeout(state.tvChromeTimer);
  clearTimeout(state.tvNavTimer);
  livePlayerLayout.classList.remove("tv-chrome-hidden");
  livePlayerLayout.classList.add("tv-nav-open");
  document.querySelector("#player-nav-rail").hidden = false;
  document.querySelector("#player-nav-rail button:not(:disabled)")?.focus();
  state.tvNavTimer = setTimeout(() => closeTVNavigation(), 12000);
}

function closeTVNavigation(returnToVideo = true) {
  clearTimeout(state.tvNavTimer);
  state.tvNavTimer = null;
  livePlayerLayout.classList.remove("tv-nav-open");
  document.querySelector("#player-nav-rail").hidden = true;
  if (returnToVideo) mainVideo.focus();
  showTVPlaybackChrome();
}

async function navigateFromTVRail(destination) {
  closeTVNavigation(false);
  if (document.fullscreenElement === livePlayerLayout) {
    try {
      await document.exitFullscreen();
    } catch (error) {
      showToast(`Could not leave full screen: ${describePictureInPictureError(error)}`);
      return;
    }
  }
  if (destination === "continue") {
    const channel = state.channels.find((item) => item.id === state.lastChannelId && !isChannelHidden(item));
    if (!channel) {
      showToast("No saved channel is available to continue watching.");
      return;
    }
    if (channel.mediaType === "series") {
      setContentMode("series");
      setView("live");
      void openSeriesDetails(channel);
      return;
    }
    if (!channel.url) {
      showToast("The saved item does not have a playable stream.");
      return;
    }
    setContentMode(channel.mediaType === "movie" ? "movie" : "live");
    openPlayer(channel);
    document.querySelector("#toggle-guide").focus();
    return;
  }
  if (destination === "movies") {
    setContentMode("movie");
    setView("live");
    document.querySelector("#toggle-guide").focus();
    return;
  }
  if (destination === "series") {
    setContentMode("series");
    setView("live");
    document.querySelector("#toggle-guide").focus();
    return;
  }
  if (destination === "live") {
    setContentMode("live");
    setView("live");
    document.querySelector("#toggle-guide").focus();
    return;
  }
  if (destination === "sports-hub") {
    document.querySelector("#open-sports-hub").focus();
    openSportsHub();
    return;
  }
  if (destination === "multiview") {
    setView("sports");
    document.querySelector('[data-layout="1"]').focus();
    return;
  }
  if (destination === "playlists") {
    setView("portal");
    document.querySelector("#xtream-tab").focus();
    return;
  }
  setView(destination);
  const focusTargets = {
    favorites: "#toggle-guide",
    settings: '[data-settings-tab="appearance"]',
  };
  document.querySelector(focusTargets[destination])?.focus();
}

document.querySelector("#toggle-guide").addEventListener("click", () => setGuideVisible(epgPanel.hidden));
document.querySelector("#collapse-guide").addEventListener("click", () => setGuideVisible(false));
document.querySelector("#show-guide").addEventListener("click", () => setGuideVisible(true));
document.querySelector("#toggle-player-info").addEventListener("click", () => {
  clearTimeout(state.playerOverlayTimer);
  state.playerOverlayTimer = null;
  setPlayerOverlayVisible(!state.playerOverlayVisible);
});
document.querySelector("#previous-channel").addEventListener("click", () => playAdjacentChannel(-1));
document.querySelector("#next-channel").addEventListener("click", () => playAdjacentChannel(1));
document.querySelector("#playback-speed").addEventListener("click", cyclePlaybackSpeed);
document.querySelector("#captions-button").addEventListener("click", cycleCaptions);
document.querySelector("#player-favorite").addEventListener("click", toggleCurrentFavorite);
document.querySelector("#player-multiview").addEventListener("click", () => setView("sports"));
document.querySelectorAll("[data-player-nav]").forEach((button) => {
  button.addEventListener("click", () => { void navigateFromTVRail(button.dataset.playerNav); });
});
document.querySelector("#series-dialog-close").addEventListener("click", () => {
  document.querySelector("#series-dialog").close();
});
document.querySelector("#series-dialog").addEventListener("close", () => {
  state.seriesLoadToken += 1;
  state.seriesRequestController?.abort();
  state.seriesRequestController = null;
});
document.querySelector("#toggle-play").addEventListener("click", async () => {
  if (mainVideo.paused) {
    try {
      await mainVideo.play();
    } catch {
      playerStatus.textContent = "Playback could not start. Check the stream URL and press play again.";
    }
  } else {
    mainVideo.pause();
  }
  updatePlayButton();
});
document.querySelector("#mute-button").addEventListener("click", (event) => {
  mainVideo.muted = !mainVideo.muted;
  event.currentTarget.setAttribute("aria-label", mainVideo.muted ? "Unmute" : "Mute");
  event.currentTarget.textContent = mainVideo.muted ? "◖̸" : "◖";
});
function describePictureInPictureError(error) {
  const name = typeof error?.name === "string" && error.name ? error.name : "UnknownError";
  const message = typeof error?.message === "string" ? error.message.trim() : "";
  return message ? `${name}: ${message}` : name;
}

function clearInlinePipSurface() {
  state.inlinePipOpen = false;
  livePlayerLayout.classList.remove("inline-pip-open");
  liveView.classList.remove("inline-pip-host");
  document.body.classList.remove("inline-pip-active");
  livePlayerLayout.style.removeProperty("left");
  livePlayerLayout.style.removeProperty("top");
  livePlayerLayout.style.removeProperty("right");
  livePlayerLayout.style.removeProperty("bottom");
  document.querySelector("#mini-pip-toolbar").hidden = true;
  liveView.hidden = ["sports", "portal", "settings"].includes(state.view);
}

async function openInlineMiniPlayer(reason) {
  if (state.inlinePipOpen) return;
  let fullscreenNote = "";
  if (document.fullscreenElement === livePlayerLayout) {
    try {
      await document.exitFullscreen();
    } catch (error) {
      fullscreenNote = ` Fullscreen exit also failed (${describePictureInPictureError(error)}).`;
    }
  }
  state.inlinePipGuideWasVisible = !epgPanel.hidden;
  state.inlinePipOpen = true;
  livePlayerLayout.classList.add("inline-pip-open");
  document.body.classList.add("inline-pip-active");
  document.querySelector("#mini-pip-toolbar").hidden = false;
  document.querySelector("#mini-pip-channel-title").textContent = document.querySelector("#live-channel-name").textContent;
  setView(state.view);
  showToast(`${reason} Opening Zion's movable mini player.${fullscreenNote}`, 7000);
}

function closeInlineMiniPlayer({ restore = false, stopPlayback = false } = {}) {
  clearInlinePipSurface();
  if (stopPlayback) resetLivePlayer();
  if (restore) {
    setView("live");
    setGuideVisible(state.inlinePipGuideWasVisible);
  } else {
    setView(state.view);
  }
}

document.querySelector("#pip-button").addEventListener("click", async () => {
  if (state.remoteConfig.features.pip === false) return;
  if (state.inlinePipOpen) {
    closeInlineMiniPlayer({ restore: true });
    return;
  }
  if (!state.currentChannelId) {
    showToast("Start a channel before opening picture in picture.");
    return;
  }

  const video = mainVideo;
  if (!video.isConnected || !(video instanceof HTMLVideoElement)) {
    await openInlineMiniPlayer("Native PiP unavailable: the active video element is not connected to the page.");
    return;
  }
  if (typeof video.requestPictureInPicture !== "function") {
    await openInlineMiniPlayer("Native PiP unsupported by this browser or device.");
    return;
  }

  try {
    if (document.pictureInPictureElement === video) {
      await document.exitPictureInPicture();
      return;
    }
    if (document.pictureInPictureElement) await document.exitPictureInPicture();
    await video.requestPictureInPicture();
    if (document.pictureInPictureElement !== video) {
      throw new Error("The browser did not activate PiP for the selected video element.");
    }
  } catch (error) {
    await openInlineMiniPlayer(`Native PiP failed (${describePictureInPictureError(error)}).`);
  }
});

document.querySelector("#mini-pip-restore").addEventListener("click", () => {
  closeInlineMiniPlayer({ restore: true });
});
document.querySelector("#mini-pip-close").addEventListener("click", () => {
  closeInlineMiniPlayer({ stopPlayback: true });
});

const miniPipDragHandle = document.querySelector("#mini-pip-drag-handle");
miniPipDragHandle.addEventListener("pointerdown", (event) => {
  if (!state.inlinePipOpen || event.target.closest("button")) return;
  event.preventDefault();
  const rect = livePlayerLayout.getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const offsetY = event.clientY - rect.top;
  miniPipDragHandle.setPointerCapture(event.pointerId);
  const move = (moveEvent) => {
    const left = Math.max(0, Math.min(window.innerWidth - rect.width, moveEvent.clientX - offsetX));
    const top = Math.max(0, Math.min(window.innerHeight - rect.height, moveEvent.clientY - offsetY));
    livePlayerLayout.style.left = `${left}px`;
    livePlayerLayout.style.top = `${top}px`;
    livePlayerLayout.style.right = "auto";
    livePlayerLayout.style.bottom = "auto";
  };
  const finish = () => {
    miniPipDragHandle.removeEventListener("pointermove", move);
    miniPipDragHandle.removeEventListener("pointerup", finish);
    miniPipDragHandle.removeEventListener("pointercancel", finish);
  };
  miniPipDragHandle.addEventListener("pointermove", move);
  miniPipDragHandle.addEventListener("pointerup", finish);
  miniPipDragHandle.addEventListener("pointercancel", finish);
});
window.addEventListener("resize", () => {
  if (!state.inlinePipOpen || !livePlayerLayout.style.left) return;
  const rect = livePlayerLayout.getBoundingClientRect();
  const left = Math.max(0, Math.min(window.innerWidth - rect.width, rect.left));
  const top = Math.max(0, Math.min(window.innerHeight - rect.height, rect.top));
  livePlayerLayout.style.left = `${left}px`;
  livePlayerLayout.style.top = `${top}px`;
});

playerVideos.forEach((video) => {
  video.addEventListener("enterpictureinpicture", () => {
    if (video === mainVideo) {
      document.querySelector("#pip-button").setAttribute("aria-label", "Exit picture in picture");
      document.querySelector("#pip-button").setAttribute("aria-pressed", "true");
    }
  });
  video.addEventListener("leavepictureinpicture", () => {
    document.querySelector("#pip-button").setAttribute("aria-label", "Picture in picture");
    document.querySelector("#pip-button").setAttribute("aria-pressed", "false");
  });
});
document.querySelector("#player-fullscreen").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement === livePlayerLayout) await document.exitFullscreen();
    else await livePlayerLayout.requestFullscreen();
  } catch {
    showToast("Could not change full-screen mode. Check browser permissions.");
  }
});
document.querySelector("#playback-seek").addEventListener("input", (event) => {
  if (!Number.isFinite(mainVideo.duration) || mainVideo.duration <= 0) return;
  mainVideo.currentTime = (Number(event.target.value) / 1000) * mainVideo.duration;
});
playerVideos.forEach((video) => {
  video.addEventListener("play", updatePlayButton);
  video.addEventListener("pause", () => {
    updatePlayButton();
    if (state.appUpdatePending && (!state.currentChannelId || mainVideo.paused)) window.location.reload();
  });
  video.addEventListener("timeupdate", updatePlaybackProgress);
  video.addEventListener("durationchange", () => {
    updatePlaybackProgress();
    if (video === mainVideo) updatePlayerQuickControls();
  });
  video.addEventListener("loadedmetadata", () => {
    updatePlaybackProgress();
    if (video === mainVideo) updatePlayerQuickControls();
  });
  video.textTracks?.addEventListener("addtrack", () => {
    if (video === mainVideo) updatePlayerQuickControls();
  });
});

function setView(view) {
  if (!state.remoteConfig.appEnabled || state.remoteConfig.maintenanceMode) return;
  const featureByView = { sports: "sports", portal: "portals", favorites: "favorites" };
  if (featureByView[view] && state.remoteConfig.features[featureByView[view]] === false) {
    showToast("This feature is temporarily unavailable.");
    view = "live";
  }
  if (state.sportsHubOpen) closeSportsHub(false);
  state.view = view;
  const isSports = view === "sports";
  const isPortal = view === "portal";
  const isSettings = view === "settings";
  liveView.hidden = (isSports || isPortal || isSettings) && !state.inlinePipOpen;
  liveView.classList.toggle("inline-pip-host", state.inlinePipOpen);
  sportsView.hidden = !isSports;
  portalView.hidden = !isPortal;
  settingsView.hidden = !isSettings;
  pageTitle.textContent = isPortal ? "Portal login" : isSettings ? "Settings"
    : view === "favorites" ? "Favorites"
      : isSports ? "Multi-screen"
        : state.contentMode === "movie" ? "Movies" : state.contentMode === "series" ? "TV Shows" : "Live TV";
  if ((isSports || isPortal) && !state.inlinePipOpen) mainVideo.pause();
  if (isSettings) {
    updateSettingsControls();
    setSettingsTab("appearance");
  }
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view || (view === "favorites" && button.dataset.view === "favorites"));
  });

  if (!isSports && !isPortal && !isSettings) {
    if (view === "live" || view === "favorites") state.filter = "All";
    document.querySelector("#channel-heading").textContent = view === "favorites"
      ? `Favorite ${state.contentMode === "movie" ? "movies" : state.contentMode === "series" ? "TV shows" : "channels"}`
      : state.contentMode === "movie" ? "Movies" : state.contentMode === "series" ? "TV shows" : "Live channels";
    renderChannels();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setContentMode(mode) {
  if (["movie", "series"].includes(mode) && state.remoteConfig.features.movies === false) return;
  if (!["live", "movie", "series"].includes(mode) || mode === state.contentMode) return;
  state.contentMode = mode;
  try {
    localStorage.setItem("zion-content-mode", mode);
  } catch (error) {
    showToast(`Couldn't save the selected content view: ${error.message}`);
  }
  if (state.view === "live") pageTitle.textContent = mode === "movie" ? "Movies" : mode === "series" ? "TV Shows" : "Live TV";
  state.filter = "All";
  document.querySelectorAll("[data-content-mode]").forEach((item) => {
    const selected = item.dataset.contentMode === mode;
    item.classList.toggle("selected", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
  const currentChannel = state.channels.find((channel) => channel.id === state.currentChannelId);
  if (currentChannel && (currentChannel.mediaType || "live") !== mode) resetLivePlayer();
  renderChannels();
  updateSportsChannels();
}

function parseM3U(text) {
  const lines = text.split(/\r?\n/);
  const parsed = [];
  let pending = null;
  let skippedEntries = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("#EXTINF:")) {
      if (pending) skippedEntries += 1;
      const name = line.match(/,(.+)$/)?.[1]?.trim();
      const group = line.match(/group-title="([^"]+)"/i)?.[1]?.trim();
      const logo = line.match(/tvg-logo="([^"]+)"/i)?.[1]?.trim();
      const id = line.match(/tvg-id="([^"]+)"/i)?.[1]?.trim();
      const guideName = line.match(/tvg-name="([^"]+)"/i)?.[1]?.trim();
      const sourceType = line.match(/tvg-type="([^"]+)"/i)?.[1]?.trim() || "";
      const mediaType = /movie|film|vod/i.test(sourceType)
        || /(?:^|[\s/|_-])(?:movie|movies|film|films|vod|video\s+on\s+demand)(?:$|[\s/|_-])/i.test(group || "")
        ? "movie"
        : "live";
      pending = {
        name: name || guideName || id || "Untitled channel",
        category: group || "Other",
        mediaType,
        logo,
        tvgId: id || "",
        tvgName: guideName || "",
        id: `playlist-${parsed.length}-${name || guideName || id || "channel"}`,
      };
      continue;
    }

    if (pending && line && !line.startsWith("#")) {
      try {
        const url = new URL(line);
        if (url.protocol === "http:" || url.protocol === "https:") {
          parsed.push({
            ...pending,
            url: url.href,
            number: String(parsed.length + 1).padStart(2, "0"),
            symbol: pending.name.slice(0, 2).toUpperCase(),
            color: "linear-gradient(135deg,#694a93,#211b2e)",
            label: pending.category.toUpperCase(),
          });
        } else skippedEntries += 1;
      } catch {
        skippedEntries += 1;
      }
      pending = null;
    }
  }
  if (pending) skippedEntries += 1;
  return { channels: parsed, skippedEntries };
}

function reportSkippedM3uEntries(count) {
  if (!count) return "";
  const message = `Skipped ${count} malformed or unsupported M3U entr${count === 1 ? "y" : "ies"}.`;
  console.warn(`[Zion Streams] ${message}`);
  return message;
}

function normalizePortalUrl(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid portal server URL, including http:// or https://.");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Portal URLs must use HTTP or HTTPS.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Enter the server address only. Use the separate username and password fields.");
  }
  url.pathname = url.pathname.replace(/\/player_api\.php\/?$/i, "").replace(/\/+$/, "") + "/";
  return url;
}

async function requestPortalApi(baseUrl, username, password, action, signal, userAgent = "", extraParams = {}) {
  const endpoint = new URL("player_api.php", baseUrl);
  const params = new URLSearchParams({ username, password });
  if (action) params.set("action", action);
  Object.entries(extraParams).forEach(([key, value]) => params.set(key, String(value)));
  endpoint.search = params.toString();
  let response;
  try {
    response = await fetch(endpoint, {
      headers: { Accept: "application/json", ...(userAgent ? { "X-User-Agent": userAgent } : {}) },
      redirect: "error",
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The portal request timed out. Check the server address and try again.");
    throw new Error("Could not reach the portal. Check the URL and network. If the provider blocks browser CORS, it must allow this app or use a trusted same-origin proxy.");
  }
  if (!response.ok) throw new Error(`The portal returned HTTP ${response.status}.`);
  try {
    return await response.json();
  } catch {
    throw new Error("The portal returned an invalid response. Check that the server URL is an Xtream Codes portal.");
  }
}

function makePortalChannels(streams, categories, baseUrl, username, password, userAgent = "") {
  const categoryNames = new Map(categories.filter((category) => category && typeof category === "object").map((category) => [
    String(category.category_id),
    category.category_name || "Other",
  ]));
  const basePath = baseUrl.pathname.replace(/\/+$/, "");
  return streams.flatMap((stream) => {
    if (!stream || typeof stream !== "object") return [];
    const streamId = String(stream.stream_id ?? "");
    if (!/^\d+$/.test(streamId)) return [];
    const extension = /^[a-z0-9]+$/i.test(stream.container_extension || "")
      ? stream.container_extension
      : "ts";
    const streamUrl = new URL(baseUrl);
    streamUrl.pathname = `${basePath}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${extension}`;
    streamUrl.search = "";
    const category = categoryNames.get(String(stream.category_id)) || "Other";
    return [{
      id: `xtream-${baseUrl.host}-${streamId}`,
      name: stream.name || `Channel ${streamId}`,
      category,
      label: category.toUpperCase(),
      symbol: (stream.name || "TV").slice(0, 2).toUpperCase(),
      color: "linear-gradient(135deg,#694a93,#211b2e)",
      number: stream.num == null ? streamId : String(stream.num),
      logo: stream.stream_icon || "",
      tvgId: stream.epg_channel_id || stream.tvg_id || "",
      userAgent,
      url: streamUrl.href,
    }];
  });
}

function makePortalMovieChannels(streams, categories, baseUrl, username, password, userAgent = "") {
  const categoryNames = new Map(categories.filter((category) => category && typeof category === "object").map((category) => [
    String(category.category_id),
    category.category_name || "Movies",
  ]));
  const basePath = baseUrl.pathname.replace(/\/+$/, "");
  return streams.flatMap((stream) => {
    if (!stream || typeof stream !== "object") return [];
    const streamId = String(stream.stream_id ?? "");
    if (!/^\d+$/.test(streamId)) return [];
    const extension = /^[a-z0-9]+$/i.test(stream.container_extension || "")
      ? stream.container_extension
      : "mp4";
    const streamUrl = new URL(baseUrl);
    streamUrl.pathname = `${basePath}/movie/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${extension}`;
    streamUrl.search = "";
    const category = categoryNames.get(String(stream.category_id)) || "Movies";
    return [{
      id: `xtream-vod-${baseUrl.host}-${streamId}`,
      name: stream.name || `Movie ${streamId}`,
      category,
      mediaType: "movie",
      label: category.toUpperCase(),
      symbol: (stream.name || "MOVIE").slice(0, 2).toUpperCase(),
      color: "linear-gradient(135deg,#694a93,#211b2e)",
      number: stream.num == null ? streamId : String(stream.num),
      logo: stream.stream_icon || "",
      userAgent,
      url: streamUrl.href,
    }];
  });
}

async function loadXtreamMovieChannels(baseUrl, username, password, signal, userAgent) {
  const [categoriesResult, streamsResult] = await Promise.allSettled([
    requestPortalApi(baseUrl, username, password, "get_vod_categories", signal, userAgent),
    requestPortalApi(baseUrl, username, password, "get_vod_streams", signal, userAgent),
  ]);
  if (streamsResult.status !== "fulfilled") {
    return { channels: [], warning: "Xtream VOD streams could not be loaded." };
  }
  if (!Array.isArray(streamsResult.value)) return { channels: [], warning: "The provider returned an unsupported Xtream VOD stream response." };
  const categories = categoriesResult.status === "fulfilled" && Array.isArray(categoriesResult.value)
    ? categoriesResult.value
    : [];
  const channels = makePortalMovieChannels(streamsResult.value, categories, baseUrl, username, password, userAgent);
  const skippedCount = streamsResult.value.length - channels.length;
  return {
    channels,
    warning: [
      categories.length || !streamsResult.value.length ? "" : "Xtream VOD categories are unavailable; uncategorized movies will still load.",
      skippedCount ? `Skipped ${skippedCount} malformed Xtream VOD entries.` : "",
    ].filter(Boolean).join(" "),
  };
}

function makePortalSeriesChannels(seriesList, categories, baseUrl, username, password, userAgent = "") {
  const categoryNames = new Map(categories.filter((category) => category && typeof category === "object").map((category) => [
    String(category.category_id),
    category.category_name || "TV Shows",
  ]));
  return seriesList.flatMap((series) => {
    if (!series || typeof series !== "object") return [];
    const seriesId = String(series.series_id ?? series.id ?? "");
    if (!/^\d+$/.test(seriesId)) return [];
    const category = categoryNames.get(String(series.category_id)) || "TV Shows";
    return [{
      id: `xtream-series-${baseUrl.host}-${seriesId}`,
      name: series.name || `TV show ${seriesId}`,
      category,
      mediaType: "series",
      seriesId,
      seriesServer: baseUrl.href,
      seriesUsername: username,
      seriesPassword: password,
      label: category.toUpperCase(),
      symbol: (series.name || "TV").slice(0, 2).toUpperCase(),
      color: "linear-gradient(135deg,#694a93,#211b2e)",
      logo: series.cover || series.stream_icon || "",
      plot: series.plot || "",
      userAgent,
    }];
  });
}

async function loadXtreamSeriesChannels(baseUrl, username, password, signal, userAgent) {
  const [categoriesResult, seriesResult] = await Promise.allSettled([
    requestPortalApi(baseUrl, username, password, "get_series_categories", signal, userAgent),
    requestPortalApi(baseUrl, username, password, "get_series", signal, userAgent),
  ]);
  if (seriesResult.status !== "fulfilled") return { channels: [], warning: "Xtream TV shows could not be loaded." };
  if (!Array.isArray(seriesResult.value)) return { channels: [], warning: "The provider returned an unsupported TV show response." };
  const categories = categoriesResult.status === "fulfilled" && Array.isArray(categoriesResult.value)
    ? categoriesResult.value
    : [];
  const channels = makePortalSeriesChannels(seriesResult.value, categories, baseUrl, username, password, userAgent);
  const skippedCount = seriesResult.value.length - channels.length;
  return {
    channels,
    warning: [
      categories.length || !seriesResult.value.length ? "" : "Xtream TV show categories are unavailable; uncategorized shows will still load.",
      skippedCount ? `Skipped ${skippedCount} malformed Xtream TV show entries.` : "",
    ].filter(Boolean).join(" "),
  };
}

async function loadXtreamPortalChannels(baseUrl, username, password, signal, userAgent) {
  const [liveCategories, liveStreams, movies, series] = await Promise.allSettled([
    requestPortalApi(baseUrl, username, password, "get_live_categories", signal, userAgent),
    requestPortalApi(baseUrl, username, password, "get_live_streams", signal, userAgent),
    loadXtreamMovieChannels(baseUrl, username, password, signal, userAgent),
    loadXtreamSeriesChannels(baseUrl, username, password, signal, userAgent),
  ]);
  const channels = [];
  const warnings = [];
  if (liveStreams.status === "fulfilled" && Array.isArray(liveStreams.value)) {
    const categories = liveCategories.status === "fulfilled" && Array.isArray(liveCategories.value)
      ? liveCategories.value
      : [];
    const liveChannels = makePortalChannels(liveStreams.value, categories, baseUrl, username, password, userAgent);
    channels.push(...liveChannels);
    if (liveCategories.status !== "fulfilled" || !Array.isArray(liveCategories.value)) {
      warnings.push("Xtream live TV categories could not be loaded; channels will use default groups.");
    }
    if (liveStreams.value.length > liveChannels.length) {
      warnings.push(`Skipped ${liveStreams.value.length - liveChannels.length} malformed Xtream live TV entries.`);
    }
  } else {
    warnings.push("Xtream live TV streams could not be loaded.");
  }
  if (movies.status === "fulfilled") {
    channels.push(...movies.value.channels);
    if (movies.value.warning) warnings.push(movies.value.warning);
  } else {
    warnings.push("Xtream VOD movies could not be loaded.");
  }
  if (series.status === "fulfilled") {
    channels.push(...series.value.channels);
    if (series.value.warning) warnings.push(series.value.warning);
  } else {
    warnings.push("Xtream TV shows could not be loaded.");
  }
  return { channels, warnings };
}

async function openSeriesDetails(series) {
  if (!series.seriesId || !series.seriesServer || !series.seriesUsername || !series.seriesPassword) {
    showToast("This TV show is missing its Xtream source details.");
    return;
  }
  const dialog = document.querySelector("#series-dialog");
  const seasonSelect = document.querySelector("#series-season-select");
  const episodeList = document.querySelector("#series-episode-list");
  const status = document.querySelector("#series-dialog-status");
  const token = ++state.seriesLoadToken;
  state.seriesRequestController?.abort();
  document.querySelector("#series-dialog-title").textContent = series.name;
  document.querySelector("#series-dialog-description").textContent = series.plot || "Choose a season and episode to watch.";
  seasonSelect.replaceChildren();
  seasonSelect.disabled = true;
  episodeList.replaceChildren();
  status.textContent = "Loading seasons and episodes…";
  if (!dialog.open) dialog.showModal();
  const controller = new AbortController();
  state.seriesRequestController = controller;
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const baseUrl = normalizePortalUrl(series.seriesServer);
    const result = await requestPortalApi(
      baseUrl,
      series.seriesUsername,
      series.seriesPassword,
      "get_series_info",
      controller.signal,
      series.userAgent || state.settings.userAgent,
      { series_id: series.seriesId },
    );
    if (token !== state.seriesLoadToken || !dialog.open) return;
    const seasons = result?.episodes;
    if (!seasons || typeof seasons !== "object" || Array.isArray(seasons)) {
      throw new Error("The provider returned no episode list for this show.");
    }
    const entries = Object.entries(seasons).filter(([, episodes]) => Array.isArray(episodes));
    if (!entries.length) throw new Error("The provider returned no playable episodes for this show.");
    entries.forEach(([season]) => seasonSelect.add(new Option(`Season ${season}`, season)));
    seasonSelect.disabled = false;
    const renderEpisodes = () => {
      episodeList.replaceChildren();
      const selectedEpisodes = entries.find(([season]) => season === seasonSelect.value)?.[1] || [];
      selectedEpisodes.forEach((episode) => {
        const episodeId = String(episode.id ?? episode.stream_id ?? "");
        if (!/^\d+$/.test(episodeId)) return;
        const number = episode.episode_num == null ? "" : `Episode ${episode.episode_num}`;
        const title = episode.title || episode.name || number || `Episode ${episodeId}`;
        const button = createSportsElement("button", "series-episode-button");
        button.type = "button";
        const heading = createSportsElement("strong", "", [number, title].filter(Boolean).join(" · "));
        const info = createSportsElement("small", "", episode.info?.plot || episode.plot || "");
        button.append(heading, info);
        button.addEventListener("click", () => {
          const extension = /^[a-z0-9]+$/i.test(episode.container_extension || "")
            ? episode.container_extension
            : "mp4";
          const episodeUrl = new URL(baseUrl);
          const basePath = baseUrl.pathname.replace(/\/+$/, "");
          episodeUrl.pathname = `${basePath}/series/${encodeURIComponent(series.seriesUsername)}/${encodeURIComponent(series.seriesPassword)}/${episodeId}.${extension}`;
          episodeUrl.search = "";
          const episodeNumber = episode.episode_num == null ? "" : ` · S${seasonSelect.value} E${episode.episode_num}`;
          const playableEpisode = {
            ...series,
            name: `${series.name}${episodeNumber} · ${title}`,
            mediaType: "movie",
            url: episodeUrl.href,
          };
          dialog.close();
          openPlayer(playableEpisode);
        });
        episodeList.append(button);
      });
    };
    seasonSelect.onchange = renderEpisodes;
    renderEpisodes();
    status.textContent = "";
  } catch (error) {
    if (token === state.seriesLoadToken && dialog.open) {
      status.textContent = error.message;
    }
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeStalkerPortalUrl(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid Stalker portal URL, including http:// or https://.");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Portal URLs must use HTTP or HTTPS.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Enter the portal address only; do not include credentials or query parameters.");
  }
  if (!/\/portal\.php$/i.test(url.pathname)) {
    url.pathname = `${url.pathname.replace(/\/+$/, "")}/portal.php`;
  }
  return url;
}

async function requestStalkerApi(portalUrl, action, token, signal, userAgent = "") {
  const endpoint = new URL(portalUrl);
  endpoint.search = new URLSearchParams({
    type: action === "handshake" ? "stb" : "itv",
    action,
    JsHttpRequest: "1-xml",
  }).toString();
  try {
    const response = await fetch(endpoint, {
      credentials: "include",
      headers: {
        Accept: "application/json",
        "X-User-Agent": userAgent || "Model: MAG254; Link: Ethernet",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      redirect: "error",
      signal,
    });
    if (!response.ok) throw new Error(`The portal returned HTTP ${response.status}.`);
    try {
      return await response.json();
    } catch {
      throw new Error("The Stalker portal returned an invalid response.");
    }
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The Stalker portal request timed out.");
    if (error.message.startsWith("The portal returned") || error.message.startsWith("The Stalker portal returned")) throw error;
    throw new Error("The Stalker portal request failed. Check the URL and server. Cross-origin portals need a trusted same-origin proxy; browsers cannot bypass CORS or send another site's MAC cookie.");
  }
}

function makeStalkerChannels(streams, genres, portalUrl, userAgent = "") {
  const genreNames = new Map(genres.map((genre) => [String(genre.id), genre.title || genre.name || "Other"]));
  return streams.flatMap((stream) => {
    const rawUrl = String(stream.cmd || "").replace(/^ffmpeg\s+/i, "").trim();
    let url;
    try {
      url = new URL(rawUrl);
    } catch {
      return [];
    }
    const streamId = String(stream.id ?? "");
    if (!["http:", "https:"].includes(url.protocol) || !streamId) return [];
    const category = stream.tv_genre_name || stream.genre_name || genreNames.get(String(stream.tv_genre_id)) || "Other";
    return [{
      id: `stalker-${portalUrl.host}-${streamId}`,
      name: stream.name || `Channel ${streamId}`,
      category,
      label: category.toUpperCase(),
      symbol: (stream.name || "TV").slice(0, 2).toUpperCase(),
      color: "linear-gradient(135deg,#694a93,#211b2e)",
      number: stream.number == null ? streamId : String(stream.number),
      logo: stream.logo || stream.icon || "",
      tvgId: stream.xmltv_id || stream.epg_id || "",
      userAgent,
      url: url.href,
    }];
  });
}

async function loadProfileChannels(profile) {
  const userAgent = String(profile.userAgent || state.settings.userAgent || "").trim();
  if (profile.type === "m3u-local") {
    return { channels: profile.channels.map((channel) => ({ ...channel, userAgent })), warnings: [] };
  }
  if (profile.type === "m3u") {
    const url = validatePlaylistUrl(profile.url);
    const text = await fetchPlaylistUrl(url, userAgent);
    if (!text.trimStart().startsWith("#EXTM3U")) throw new Error("The source did not return a valid M3U playlist.");
    const parsed = parseM3U(text);
    const channels = parsed.channels;
    const warning = reportSkippedM3uEntries(parsed.skippedEntries);
    if (!channels.length) throw new Error("No playable HTTP or HTTPS channels were found in this M3U playlist.");
    return {
      channels: channels.map((channel) => ({ ...channel, userAgent })),
      warnings: warning ? [warning] : [],
    };
  }
  if (profile.type === "xtream") {
    const baseUrl = normalizePortalUrl(profile.server);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const login = await requestPortalApi(baseUrl, profile.username, profile.password, "", controller.signal, userAgent);
      if (Number(login?.user_info?.auth) !== 1) throw new Error("The saved Xtream credentials were not accepted.");
      const result = await loadXtreamPortalChannels(baseUrl, profile.username, profile.password, controller.signal, userAgent);
      if (!result.channels.length) {
        throw new Error(result.warnings.join(" ") || "The Xtream source returned no channels.");
      }
      return result;
    } finally {
      clearTimeout(timeout);
    }
  }
  if (profile.type === "stalker") {
    const portalUrl = normalizeStalkerPortalUrl(profile.server);
    if (portalUrl.origin !== window.location.origin) {
      throw new Error("This Stalker portal is cross-origin. Browser cookies require a same-origin portal or trusted proxy.");
    }
    const mac = String(profile.mac || "").toUpperCase();
    if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(mac)) throw new Error("The saved Stalker MAC address is invalid.");
    document.cookie = `mac=${mac}; Path=/; SameSite=Lax${portalUrl.protocol === "https:" ? "; Secure" : ""}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const handshake = await requestStalkerApi(portalUrl, "handshake", "", controller.signal, userAgent);
      const token = handshake?.js?.token || handshake?.token;
      if (!token) throw new Error("The Stalker portal did not return a session token.");
      const [channelResponse, genreResponse] = await Promise.all([
        requestStalkerApi(portalUrl, "get_all_channels", token, controller.signal, userAgent),
        requestStalkerApi(portalUrl, "get_genres", token, controller.signal, userAgent),
      ]);
      const streams = channelResponse?.js?.data || channelResponse?.js || channelResponse?.data || [];
      const genres = genreResponse?.js?.data || genreResponse?.js || genreResponse?.data || [];
      if (!Array.isArray(streams) || !Array.isArray(genres)) throw new Error("The Stalker source returned invalid channel data.");
      return {
        channels: makeStalkerChannels(streams, genres, portalUrl, userAgent)
          .map((channel) => ({ ...channel, stalkerMac: mac, stalkerOrigin: portalUrl.origin })),
        warnings: [],
      };
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error("This saved source type cannot be loaded.");
}

function scopeChannelsToProfile(profile, channels) {
  const sourceId = getProfileId(profile);
  const sourceName = profile.label || getProfileLabel(profile);
  const userAgentOverride = String(profile.userAgent || "").trim();
  const userAgent = userAgentOverride || state.settings.userAgent;
  return channels.map((channel, index) => ({
    ...channel,
    id: `${sourceId}::${channel.id || index}`,
    sourceId,
    sourceName,
    userAgentOverride,
    userAgent,
    ...(profile.type === "stalker" ? {
      stalkerMac: String(profile.mac || "").toUpperCase(),
      stalkerOrigin: new URL(profile.server).origin,
    } : {}),
  }));
}

function setStalkerCookieForChannel(channel) {
  if (!channel.stalkerMac || channel.stalkerOrigin !== window.location.origin) return;
  document.cookie = `mac=${channel.stalkerMac}; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

async function loadPlaylistView(view, quiet = false) {
  if (view === "demo") {
    stopSportVideos();
    resetLivePlayer();
    if (state.channels.some((channel) => channel.stalkerMac)) clearStalkerCookie();
    state.channels = [...demoChannels];
    state.portalType = null;
    state.sourceProfile = null;
    state.playlistName = "Zion Demo Guide";
    state.epgSchedule = new Map();
    state.activePlaylistView = "demo";
    state.filter = "All";
    searchInput.value = "";
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
    setActivePlaylistView("demo");
    updatePlaylistSummary();
    updateSportsChannels();
    renderChannels();
    setView("live");
    return;
  }

  const enabledProfiles = state.savedProfiles.filter((profile) => profile.enabled !== false);
  const isCombined = view === "all";
  const profiles = isCombined
    ? enabledProfiles
    : enabledProfiles.filter((profile) => getProfileId(profile) === view);
  if (!isCombined && !profiles.length && state.sourceProfile
    && getProfileId(state.sourceProfile) === view && state.sourceProfile.enabled !== false) {
    profiles.push(state.sourceProfile);
  }
  if (!profiles.length) throw new Error(isCombined ? "Enable at least one saved playlist to combine sources." : "That playlist is missing or disabled.");

  const button = document.querySelector("#combine-enabled-playlists");
  button.disabled = true;
  const status = document.querySelector("#playlist-manager-status");
  status.textContent = isCombined ? `Loading ${profiles.length} enabled sources…` : `Loading ${profiles[0].label || getProfileLabel(profiles[0])}…`;
  const loaded = [];
  const errors = [];
  const warnings = [];
  try {
    for (const profile of profiles) {
      try {
        const result = await loadProfileChannels(profile);
        loaded.push(...scopeChannelsToProfile(profile, result.channels));
        warnings.push(...result.warnings.map((warning) => `${profile.label || getProfileLabel(profile)}: ${warning}`));
        result.warnings.forEach((warning) => console.warn(`[Zion Streams] ${warning}`));
      } catch (error) {
        errors.push(`${profile.label || getProfileLabel(profile)}: ${error.message}`);
        console.warn(`[Zion Streams] Playlist source failed; continuing with the remaining sources (${error.message}).`);
      }
    }
    if (!loaded.length) throw new Error(errors.join(" · ") || "No channels were returned by the enabled sources.");

    stopSportVideos();
    resetLivePlayer();
    if (state.channels.some((channel) => channel.stalkerMac) && !profiles.some((profile) => profile.type === "stalker")) {
      clearStalkerCookie();
    }
    state.channels = loaded;
    state.portalType = isCombined ? null : profiles[0].type === "m3u-local" ? null : profiles[0].type;
    state.sourceProfile = isCombined ? null : profiles[0];
    state.playlistName = isCombined ? "All playlists" : profiles[0].label || getProfileLabel(profiles[0]);
    state.epgSchedule = new Map();
    state.filter = "All";
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
    setActivePlaylistView(isCombined ? "all" : getProfileId(profiles[0]));
    updatePlaylistSummary();
    updateSportsChannels();
    renderChannels();
    setView("live");
    status.textContent = errors.length || warnings.length
      ? `Loaded ${loaded.length} channels with ${errors.length} source error${errors.length === 1 ? "" : "s"} and ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.`
      : `Loaded ${loaded.length} channels from ${profiles.length} source${profiles.length === 1 ? "" : "s"}.`;
    if (!quiet) {
      if (errors.length || warnings.length) showToast(`Loaded ${loaded.length} channels with ${errors.length} source error${errors.length === 1 ? "" : "s"} and ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.`);
      else showToast(`Loaded ${loaded.length} channels.`);
    }
  } catch (error) {
    status.textContent = error.message;
    throw error;
  } finally {
    button.disabled = false;
  }
}

async function connectPortal(form, { quiet = false } = {}) {
  const formData = new FormData(form);
  const baseUrl = normalizePortalUrl(formData.get("server"));
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const userAgent = String(formData.get("userAgent") || "").trim().slice(0, 512);
  const requestUserAgent = userAgent || state.settings.userAgent;
  if (!username || !password) throw new Error("Enter both your provider username and password.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const login = await requestPortalApi(baseUrl, username, password, "", controller.signal, requestUserAgent);
    if (Number(login?.user_info?.auth) !== 1) {
      throw new Error("The portal did not accept these credentials. Check the server, username, and password.");
    }

    const portalData = await loadXtreamPortalChannels(baseUrl, username, password, controller.signal, requestUserAgent);
    if (!portalData.channels.length) {
      throw new Error(portalData.warnings.join(" ") || "The portal returned no playable channels.");
    }
    const profile = {
      type: "xtream",
      server: baseUrl.href,
      username,
      password,
      label: String(formData.get("label") || "").trim(),
      userAgent,
      epgUrl: String(formData.get("epgUrl") || "").trim().slice(0, 2048),
      expiresAt: String(login?.user_info?.exp_date || ""),
    };
    const liveChannels = portalData.channels.filter((channel) => !channel.mediaType || channel.mediaType === "live");
    const channels = scopeChannelsToProfile(profile, portalData.channels);
    stopSportVideos();
    resetLivePlayer();
    state.portalType = "xtream";
    state.channels = channels;
    state.epgSchedule = new Map();
    state.playlistName = profile.label || getProfileLabel(profile);
    state.sourceProfile = profile;
    saveLoginProfile(profile, formData.get("remember") === "on", quiet);
    state.playlistName = profile.label || getProfileLabel(profile);
    channels.forEach((channel) => { channel.sourceName = state.playlistName; });
    setActivePlaylistView(getProfileId(profile));
    updatePlaylistSummary();
    updateSportsChannels();
    const expires = formatXtreamExpiration(profile.expiresAt);
    document.querySelector("#portal-connected-address").textContent = `${new URL(baseUrl).host}${expires ? ` · ${expires}` : ""}`;
    document.querySelector("#connected-title").textContent = "Xtream portal connected";
    document.querySelector("#portal-connected").hidden = false;
    portalForm.hidden = true;
    portalMessage.textContent = "";
    portalForm.reset();
    setView("live");
    portalData.warnings.forEach((warning) => console.warn(`[Zion Streams] ${warning}`));
    if (!quiet) {
      const note = portalData.warnings.join(" ");
      showToast(`Portal connected. ${liveChannels.length} TV channels, ${portalData.channels.filter((channel) => channel.mediaType === "movie").length} movies, and ${portalData.channels.filter((channel) => channel.mediaType === "series").length} TV shows loaded.${note ? ` ${note}` : ""}`);
    }
  } finally {
    clearTimeout(timeout);
  }
}

function formatXtreamExpiration(value) {
  const timestamp = Number(value);
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "";
  const date = new Date(timestamp * 1000);
  if (Number.isNaN(date.getTime())) return "";
  return `Expires ${date.toLocaleDateString()}`;
}

async function connectStalker(form, { quiet = false } = {}) {
  const formData = new FormData(form);
  const portalUrl = normalizeStalkerPortalUrl(formData.get("server"));
  const mac = String(formData.get("mac") || "").trim().toUpperCase();
  const userAgent = String(formData.get("userAgent") || "").trim().slice(0, 512);
  const requestUserAgent = userAgent || state.settings.userAgent;
  if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(mac)) {
    throw new Error("Enter a MAC address in the format 00:1A:79:00:00:00.");
  }
  if (portalUrl.origin !== window.location.origin) {
    throw new Error("This Stalker portal is cross-origin. Browsers cannot set its MAC cookie for another site. Host Zion Streams at the portal's origin or use a trusted same-origin server proxy; CORS cannot be bypassed in the browser.");
  }

  document.cookie = `mac=${mac}; Path=/; SameSite=Lax${portalUrl.protocol === "https:" ? "; Secure" : ""}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let connected = false;
  try {
    const handshake = await requestStalkerApi(portalUrl, "handshake", "", controller.signal, requestUserAgent);
    const token = handshake?.js?.token || handshake?.token;
    if (!token) throw new Error("The portal did not return a MAG session token. Check the portal URL and MAC authorization.");

    const [channelResponse, genreResponse] = await Promise.all([
      requestStalkerApi(portalUrl, "get_all_channels", token, controller.signal, requestUserAgent),
      requestStalkerApi(portalUrl, "get_genres", token, controller.signal, requestUserAgent),
    ]);
    const streamList = channelResponse?.js?.data || channelResponse?.js || channelResponse?.data || [];
    const genres = genreResponse?.js?.data || genreResponse?.js || genreResponse?.data || [];
    if (!Array.isArray(streamList)) throw new Error("The Stalker portal returned an invalid channel list.");
    if (!Array.isArray(genres)) throw new Error("The Stalker portal returned invalid channel categories.");
    const profile = {
      type: "stalker",
      server: portalUrl.href,
      mac,
      label: String(formData.get("label") || "").trim(),
      userAgent,
      epgUrl: String(formData.get("epgUrl") || "").trim().slice(0, 2048),
    };
    const channels = scopeChannelsToProfile(profile, makeStalkerChannels(streamList, genres, portalUrl, requestUserAgent));
    if (streamList.length && !channels.length) {
      throw new Error("The portal returned channels but no playable stream URLs. Your provider may require a server-side proxy or create-link API.");
    }

    stopSportVideos();
    resetLivePlayer();
    state.portalType = "stalker";
    state.channels = channels;
    state.epgSchedule = new Map();
    state.playlistName = profile.label || getProfileLabel(profile);
    state.sourceProfile = profile;
    saveLoginProfile(profile, formData.get("remember") === "on", quiet);
    state.playlistName = profile.label || getProfileLabel(profile);
    channels.forEach((channel) => { channel.sourceName = state.playlistName; });
    setActivePlaylistView(getProfileId(profile));
    updatePlaylistSummary();
    updateSportsChannels();
    document.querySelector("#portal-connected-address").textContent = portalUrl.host;
    document.querySelector("#connected-title").textContent = "Stalker / MAG connected";
    document.querySelector("#portal-connected").hidden = false;
    document.querySelector("#stalker-form").hidden = true;
    document.querySelector("#stalker-message").textContent = "";
    form.reset();
    connected = true;
    setView("live");
    if (!quiet) showToast(`Stalker portal connected. ${channels.length} live channels loaded.`);
  } finally {
    clearTimeout(timeout);
    if (!connected) clearStalkerCookie();
  }
}

function clearStalkerCookie() {
  document.cookie = `mac=; Max-Age=0; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

function updatePlaylistSummary() {
  document.querySelector("#playlist-name").textContent = state.playlistName;
  document.querySelector("#playlist-count").textContent = `${state.channels.length} channels`;
  renderChannelManager();
}

function validatePlaylistUrl(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid M3U playlist URL, including http:// or https://.");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Playlist URLs must use HTTP or HTTPS.");
  }
  return url;
}

async function readPlaylistResponse(response, maxBytes = 10 * 1024 * 1024, resourceName = "Playlist") {
  const sizeError = `${resourceName} is too large. Choose a URL that returns less than ${Math.floor(maxBytes / (1024 * 1024))} MB.`;
  const contentLength = Number(response.headers.get("content-length"));
  if (contentLength > maxBytes) throw new Error(sizeError);

  if (!response.body?.getReader) {
    const text = await response.text();
    if (new TextEncoder().encode(text).byteLength > maxBytes) throw new Error(sizeError);
    return text;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new Error(sizeError);
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

async function fetchPlaylistUrl(url, userAgent = "", maxBytes = 10 * 1024 * 1024, resourceName = "Playlist", timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: "application/vnd.apple.mpegurl, application/x-mpegURL, text/plain, */*",
          ...(userAgent ? { "X-User-Agent": userAgent } : {}),
        },
        redirect: "error",
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === "AbortError") throw new Error(`${resourceName} request timed out.`);
      throw new Error(`The ${resourceName.toLowerCase()} URL could not be fetched. Check the URL, redirects, network, and provider CORS settings; a trusted proxy may be required.`);
    }
    if (!response.ok) throw new Error(`The playlist server returned HTTP ${response.status}.`);
    try {
      return await readPlaylistResponse(response, maxBytes, resourceName);
    } catch (error) {
      if (error.name === "AbortError") throw new Error(`${resourceName} request timed out.`);
      throw error;
    }
  } finally {
    clearTimeout(timeout);
  }
}

async function refreshPlaylist(background = false) {
  if (state.playlistRefreshBusy) return;
  if (state.activePlaylistView !== "demo") {
    const profile = state.savedProfiles.find((item) => getProfileId(item) === state.activePlaylistView)
      || (state.sourceProfile && getProfileId(state.sourceProfile) === state.activePlaylistView ? state.sourceProfile : null);
    if (profile?.type === "m3u-local") {
      throw new Error("Imported local playlists can be reopened from browser storage, but cannot be refreshed from their original file.");
    }
    state.playlistRefreshBusy = true;
    const previousView = state.view;
    const previousTab = document.querySelector("[data-settings-tab][aria-selected='true']")?.dataset.settingsTab || "appearance";
    const playingId = state.currentChannelId;
    try {
      await loadPlaylistView(state.activePlaylistView, true);
      if (playingId) {
        const channel = state.channels.find((item) => item.id === playingId && item.url && !isChannelProtected(item));
        if (channel) openPlayer(channel);
      }
      if (previousView !== "live") {
        setView(previousView);
        if (previousView === "settings") setSettingsTab(previousTab);
      }
      updateSettingsSource();
      if (!background) showToast(`Playlist view refreshed. ${state.channels.length} channels loaded.`);
    } finally {
      state.playlistRefreshBusy = false;
    }
    return;
  }
  const profile = state.sourceProfile || state.savedProfiles.find((item) => getProfileId(item) === state.activeProfileId);
  if (!profile) {
    throw new Error("This playlist is local or session-only. Reconnect with a remote URL to refresh it.");
  }
  state.playlistRefreshBusy = true;
  const previousView = state.view;
  const previousTab = document.querySelector("[data-settings-tab][aria-selected='true']")?.dataset.settingsTab || "appearance";
  const playingId = state.currentChannelId;
  const remember = state.activeProfileId === getProfileId(profile);
  try {
    if (profile.type === "xtream") {
      portalForm.elements.server.value = profile.server;
      portalForm.elements.username.value = profile.username;
      portalForm.elements.password.value = profile.password;
      portalForm.elements.label.value = profile.label || "";
      portalForm.elements.userAgent.value = profile.userAgent || "";
      portalForm.elements.epgUrl.value = profile.epgUrl || "";
      portalForm.elements.remember.checked = remember;
      await connectPortal(portalForm, { quiet: true });
    } else if (profile.type === "stalker") {
      stalkerForm.elements.server.value = profile.server;
      stalkerForm.elements.mac.value = profile.mac;
      stalkerForm.elements.label.value = profile.label || "";
      stalkerForm.elements.userAgent.value = profile.userAgent || "";
      stalkerForm.elements.epgUrl.value = profile.epgUrl || "";
      stalkerForm.elements.remember.checked = remember;
      await connectStalker(stalkerForm, { quiet: true });
    } else if (profile.type === "m3u") {
      m3uForm.elements.url.value = profile.url;
      m3uForm.elements.label.value = profile.label || "";
      m3uForm.elements.userAgent.value = profile.userAgent || "";
      m3uForm.elements.epgUrl.value = profile.epgUrl || "";
      m3uForm.elements.remember.checked = remember;
      await connectM3uUrl(m3uForm, { quiet: true });
    } else {
      throw new Error("The current source cannot be refreshed automatically.");
    }

    if (playingId) {
      const channel = state.channels.find((item) => item.id === playingId && item.url && !isChannelProtected(item));
      if (channel) openPlayer(channel);
    }
    if (previousView !== "live") {
      setView(previousView);
      if (previousView === "settings") setSettingsTab(previousTab);
    }
    updateSettingsSource();
    if (!background) showToast(`Playlist refreshed. ${state.channels.length} channels loaded.`);
  } finally {
    state.playlistRefreshBusy = false;
  }
}

function parseXmltvDate(value) {
  const match = String(value).match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-])(\d{2})(\d{2}))?$/);
  if (!match) return NaN;
  const [, year, month, day, hour, minute, second, sign, offsetHour, offsetMinute] = match;
  const offset = sign ? `${sign}${offsetHour}:${offsetMinute}` : "Z";
  return Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}${offset}`);
}

function getEpgFeedLabel(feed) {
  if (feed.profileId) {
    const profile = state.savedProfiles.find((item) => getProfileId(item) === feed.profileId);
    return profile?.label || "Playlist EPG";
  }
  try {
    return new URL(feed.url).host;
  } catch {
    return "Additional EPG";
  }
}

async function refreshEpg(background = false) {
  if (state.epgRefreshBusy) return;
  const feeds = getActiveEpgFeeds();
  if (!feeds.length) throw new Error("Add an XMLTV URL in Settings or to a playlist profile before refreshing the guide.");
  if (!globalThis.DOMParser) throw new Error("XMLTV parsing is not available in this browser.");

  state.epgRefreshBusy = true;
  const status = document.querySelector("#epg-refresh-status");
  status.textContent = `Loading ${feeds.length} XMLTV feed${feeds.length === 1 ? "" : "s"}…`;
  try {
    const schedules = new Map();
    const errors = [];
    for (const feed of feeds) {
      try {
        let url;
        try {
          url = new URL(feed.url);
        } catch {
          throw new Error("Enter a valid HTTP or HTTPS XMLTV URL.");
        }
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("XMLTV URLs must use HTTP or HTTPS.");
        const text = await fetchPlaylistUrl(url, feed.userAgent, 50 * 1024 * 1024, "XMLTV guide", 60000);
        const xml = new DOMParser().parseFromString(text, "application/xml");
        if (xml.querySelector("parsererror") || xml.documentElement?.tagName !== "tv") {
          throw new Error("The URL did not return valid XMLTV guide data.");
        }

        const eligibleChannels = state.channels.filter((channel) => !feed.profileId || channel.sourceId === feed.profileId);
        const byGuideId = new Map();
        const byName = new Map();
        const addToMap = (map, key, channel) => {
          const normalized = normalizeEpgMatchKey(key);
          if (!normalized) return;
          if (!map.has(normalized)) map.set(normalized, []);
          if (!map.get(normalized).includes(channel)) map.get(normalized).push(channel);
        };
        eligibleChannels.forEach((channel) => {
          addToMap(byGuideId, channel.tvgId, channel);
          addToMap(byName, channel.name, channel);
          addToMap(byName, channel.tvgName, channel);
        });

        const xmlChannelTargets = new Map();
        xml.querySelectorAll("channel").forEach((xmlChannel) => {
          const id = xmlChannel.getAttribute("id") || "";
          const targets = new Set(byGuideId.get(normalizeEpgMatchKey(id)) || []);
          xmlChannel.querySelectorAll("display-name").forEach((displayName) => {
            (byName.get(normalizeEpgMatchKey(displayName.textContent)) || []).forEach((channel) => targets.add(channel));
            (byGuideId.get(normalizeEpgMatchKey(displayName.textContent)) || []).forEach((channel) => targets.add(channel));
          });
          if (!targets.size) {
            (byName.get(normalizeEpgMatchKey(id)) || []).forEach((channel) => targets.add(channel));
          }
          if (targets.size) xmlChannelTargets.set(normalizeEpgMatchKey(id), [...targets]);
        });

        xml.querySelectorAll("programme").forEach((programme) => {
          const guideId = normalizeEpgMatchKey(programme.getAttribute("channel"));
          const matches = xmlChannelTargets.get(guideId) || byGuideId.get(guideId) || byName.get(guideId) || [];
          const start = parseXmltvDate(programme.getAttribute("start"));
          const stop = parseXmltvDate(programme.getAttribute("stop"));
          const title = programme.querySelector("title")?.textContent?.trim();
          if (!matches.length || !Number.isFinite(start) || !Number.isFinite(stop) || stop <= start || !title) return;
          const description = programme.querySelector("desc")?.textContent?.trim() || "";
          const now = Date.now();
          matches.forEach((channel) => {
            const schedule = schedules.get(channel.id) || {};
            const priority = feed.profileId ? 1 : 0;
            if (start <= now && now < stop
              && (priority > (schedule.currentPriority ?? -1)
                || (priority === schedule.currentPriority && start >= (schedule.start || 0)))) {
              schedule.program = title;
              schedule.description = description;
              schedule.start = start;
              schedule.stop = stop;
              schedule.currentPriority = priority;
            } else if (start > now
              && (priority > (schedule.nextPriority ?? -1)
                || (priority === schedule.nextPriority && start < (schedule.nextStart || Infinity)))) {
              schedule.nextProgram = title;
              schedule.nextDescription = description;
              schedule.nextStart = start;
              schedule.nextStop = stop;
              schedule.nextPriority = priority;
            }
            schedules.set(channel.id, schedule);
          });
        });
      } catch (error) {
        errors.push(`${getEpgFeedLabel(feed)}: ${error.message}`);
        console.warn(`[Zion Streams] XMLTV feed failed; continuing with the remaining feeds (${error.message}).`);
      }
    }

    if (!schedules.size && errors.length === feeds.length) {
      throw new Error(errors.join(" · "));
    }
    schedules.forEach((schedule, channelId) => {
      delete schedule.currentPriority;
      delete schedule.nextPriority;
      const channel = state.channels.find((item) => item.id === channelId);
      if (channel) {
        channel.program = schedule.program || "Schedule unavailable";
        channel.programDescription = schedule.description || "";
        channel.nextProgram = schedule.nextProgram || "Schedule unavailable";
        channel.nextProgramDescription = schedule.nextDescription || "";
      }
    });
    state.epgSchedule = schedules;
    const currentChannel = state.channels.find((channel) => channel.id === state.currentChannelId);
    updateCurrentProgramGuide(currentChannel);
    renderChannels();
    const result = `${schedules.size} channels matched · ${new Date().toLocaleTimeString()}`;
    status.textContent = errors.length ? `${result} · ${errors.join(" · ")}` : result;
    if (!background) {
      if (errors.length) showToast(`EPG updated with ${errors.length} feed error${errors.length === 1 ? "" : "s"}.`);
      else showToast(`EPG refreshed. ${schedules.size} channels matched.`);
    }
  } catch (error) {
    status.textContent = `EPG refresh failed: ${error.message}`;
    throw error;
  } finally {
    state.epgRefreshBusy = false;
  }
}

function normalizeEpgMatchKey(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function updateCurrentProgramGuide(channel) {
  const schedule = channel && state.epgSchedule.get(channel.id);
  document.querySelector("#current-program").textContent = schedule?.program || channel?.program || "Schedule unavailable";
  document.querySelector("#current-program-channel").textContent = channel?.name || "Choose a channel";
  document.querySelector("#current-program-description").textContent = schedule?.description || channel?.programDescription || "";
  document.querySelector("#next-program").textContent = schedule?.nextProgram || channel?.nextProgram || "Schedule unavailable";
  document.querySelector("#next-program-description").textContent = schedule?.nextDescription
    || channel?.nextProgramDescription
    || "Guide data was not included with this playlist";
  const progress = document.querySelector("#current-program-progress");
  progress.hidden = !schedule?.start || !schedule?.stop;
  updatePlayerProgramOverlay(channel, schedule);
  updateProgramProgress();
}

function updatePlayerOverlayVisibility() {
  const visible = state.playerOverlayVisible && Boolean(state.currentChannelId);
  document.querySelector("#player-program-overlay").hidden = !visible;
  const button = document.querySelector("#toggle-player-info");
  button.setAttribute("aria-pressed", String(visible));
  button.setAttribute("aria-label", visible ? "Hide program information" : "Show program information");
}

function setPlayerOverlayVisible(visible) {
  state.playerOverlayVisible = Boolean(visible);
  updatePlayerOverlayVisibility();
}

function showPlayerOverlayForChannel() {
  clearTimeout(state.playerOverlayTimer);
  setPlayerOverlayVisible(true);
  if (!state.settings.showProgramOverlay) {
    state.playerOverlayTimer = setTimeout(() => setPlayerOverlayVisible(false), 4000);
  }
}

function updatePlayerProgramOverlay(channel, schedule = channel && state.epgSchedule.get(channel.id)) {
  document.querySelector("#player-overlay-number").textContent = channel?.number || channel?.category || "LIVE TV";
  document.querySelector("#player-overlay-channel").textContent = channel?.name || "Choose a channel";
  document.querySelector("#player-overlay-program").textContent = schedule?.program || channel?.program || "Schedule unavailable";
  document.querySelector("#player-overlay-description").textContent = schedule?.description || channel?.programDescription || "";
  document.querySelector("#player-overlay-next").textContent = schedule?.nextProgram || channel?.nextProgram || "Schedule unavailable";
  const progress = document.querySelector("#player-overlay-progress");
  progress.hidden = !schedule?.start || !schedule?.stop;
  updatePlayerOverlayVisibility();
}

function updateProgramProgress() {
  const progress = document.querySelector("#current-program-progress");
  if (!progress) return;
  const channel = state.channels.find((item) => item.id === state.currentChannelId);
  const schedule = channel && state.epgSchedule.get(channel.id);
  const overlayProgress = document.querySelector("#player-overlay-progress");
  if (!schedule?.start || !schedule?.stop) {
    progress.hidden = true;
    progress.value = 0;
    overlayProgress.hidden = true;
    overlayProgress.value = 0;
    return;
  }
  const percent = Math.max(0, Math.min(100, ((Date.now() - schedule.start) / (schedule.stop - schedule.start)) * 100));
  progress.hidden = false;
  progress.value = percent;
  overlayProgress.hidden = false;
  overlayProgress.value = percent;
}

async function connectM3uUrl(form, { quiet = false } = {}) {
  const formData = new FormData(form);
  const url = validatePlaylistUrl(formData.get("url"));
  const userAgent = String(formData.get("userAgent") || "").trim().slice(0, 512);
  const requestUserAgent = userAgent || state.settings.userAgent;
  const text = await fetchPlaylistUrl(url, requestUserAgent);
  if (!text.trimStart().startsWith("#EXTM3U")) throw new Error("That URL did not return a valid M3U playlist.");
  const parsed = parseM3U(text);
  const channels = parsed.channels;
  const warning = reportSkippedM3uEntries(parsed.skippedEntries);
  if (channels.length === 0) throw new Error("No playable HTTP or HTTPS channels were found in that playlist.");

  stopSportVideos();
  resetLivePlayer();
  if (state.channels.some((channel) => channel.stalkerMac)) clearStalkerCookie();
  state.portalType = "m3u";
  const profile = {
    type: "m3u",
    url: url.href,
    label: String(formData.get("label") || "").trim(),
    userAgent,
    epgUrl: String(formData.get("epgUrl") || "").trim().slice(0, 2048),
  };
  state.channels = scopeChannelsToProfile(profile, channels.map((channel) => ({ ...channel, userAgent })));
  state.epgSchedule = new Map();
  state.playlistName = profile.label || getProfileLabel(profile);
  state.sourceProfile = profile;
  saveLoginProfile(profile, formData.get("remember") === "on", quiet);
  state.playlistName = profile.label || getProfileLabel(profile);
  state.channels.forEach((channel) => { channel.sourceName = state.playlistName; });
  setActivePlaylistView(getProfileId(profile));
  updatePlaylistSummary();
  updateSportsChannels();
  document.querySelector("#portal-connected-address").textContent = url.host;
  document.querySelector("#connected-title").textContent = "M3U playlist connected";
  document.querySelector("#portal-connected").hidden = false;
  document.querySelector("#m3u-form").hidden = true;
  document.querySelector("#m3u-message").textContent = "";
  form.reset();
  state.filter = "All";
  document.querySelectorAll(".filter-chip").forEach((button) => button.classList.toggle("selected", button.dataset.filter === "All"));
  setView("live");
  if (!quiet) showToast(`Playlist connected. ${channels.length} channels loaded.${warning ? ` ${warning}` : ""}`);
}

function stopSportVideos() {
  document.querySelectorAll(".sport-tile").forEach((tile) => {
    const video = tile.querySelector(".sports-video");
    stopStream(video);
    video.hidden = true;
    tile.querySelector(".sports-channel-select").value = "";
    tile.querySelector(".tile-info strong").textContent = tile.dataset.title;
    tile.querySelector(".tile-info small").textContent = "Choose a channel to watch";
  });
}

async function importPlaylist(file) {
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    showToast("Playlist is too large. Choose a file smaller than 10 MB.");
    return;
  }
  const text = await file.text();
  if (!text.trimStart().startsWith("#EXTM3U")) {
    showToast("That file isn't a valid M3U playlist.");
    return;
  }
  const parsed = parseM3U(text);
  const warning = reportSkippedM3uEntries(parsed.skippedEntries);
  if (parsed.channels.length === 0) {
    showToast("No playable HTTP or HTTPS channels were found in that playlist.");
    return;
  }

  stopSportVideos();
  resetLivePlayer();
  if (state.channels.some((channel) => channel.stalkerMac)) clearStalkerCookie();
  state.portalType = null;
  state.sourceProfile = null;
  clearActiveProfile();
  document.querySelector("#portal-connected").hidden = true;
  portalForm.hidden = false;
  stalkerForm.hidden = true;
  document.querySelector("#m3u-form").hidden = true;
  portalMessage.textContent = "";
  stalkerMessage.textContent = "";
  document.querySelector("#m3u-message").textContent = "";
  portalForm.reset();
  stalkerForm.reset();
  document.querySelector("#m3u-form").reset();
  setPortalMode("xtream");
  const profile = {
    id: `m3u-local|${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    type: "m3u-local",
    label: file.name.replace(/\.(m3u8?|txt)$/i, "").trim() || "My Playlist",
    enabled: true,
    userAgent: "",
    channels: parsed.channels,
  };
  const saved = persistManagedProfiles([...state.savedProfiles, profile]);
  state.sourceProfile = profile;
  state.channels = scopeChannelsToProfile(profile, parsed.channels);
  state.portalType = null;
  state.epgSchedule = new Map();
  state.playlistName = profile.label;
  updatePlaylistSummary();
  if (saved) setActivePlaylistView(profile.id);
  else {
    state.activePlaylistView = profile.id;
    updatePlaylistViewOptions();
    updateSettingsSource();
  }
  updateSportsChannels();
  state.filter = "All";
  document.querySelectorAll(".filter-chip").forEach((button) => button.classList.toggle("selected", button.dataset.filter === "All"));
  setView("live");
  showToast(`Imported ${parsed.channels.length} channels from ${state.playlistName}.${warning ? ` ${warning}` : ""}`);
}

const fileInput = document.querySelector("#playlist-file");
function choosePlaylist() {
  fileInput.click();
}

document.querySelectorAll("#import-button, #add-playlist-top, #sports-import").forEach((button) => button.addEventListener("click", choosePlaylist));
fileInput.addEventListener("change", async (event) => {
  try {
    await importPlaylist(event.target.files[0]);
  } catch (error) {
    showToast(`Couldn't read that playlist: ${error.message}`);
  } finally {
    event.target.value = "";
  }
});

portalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = document.querySelector("#portal-submit");
  submitButton.disabled = true;
  portalMessage.textContent = "Connecting to your provider…";
  try {
    await connectPortal(portalForm);
  } catch (error) {
    portalMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

const stalkerForm = document.querySelector("#stalker-form");
const stalkerMessage = document.querySelector("#stalker-message");
stalkerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = document.querySelector("#stalker-submit");
  submitButton.disabled = true;
  stalkerMessage.textContent = "Connecting to your Stalker portal…";
  try {
    await connectStalker(stalkerForm);
  } catch (error) {
    stalkerMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

const m3uForm = document.querySelector("#m3u-form");
const m3uMessage = document.querySelector("#m3u-message");
m3uForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = document.querySelector("#m3u-submit");
  submitButton.disabled = true;
  m3uMessage.textContent = "Loading your playlist…";
  try {
    await connectM3uUrl(m3uForm);
  } catch (error) {
    m3uMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

async function connectSavedProfile(profile) {
  if (profile.type === "m3u-local") {
    await loadPlaylistView(getProfileId(profile));
    return;
  }
  if (state.portalType) {
    showToast("Disconnect the current playlist before connecting another sign-in.");
    return;
  }
  setView("portal");
  setPortalMode(profile.type);
  if (profile.type === "xtream") {
    portalForm.elements.server.value = profile.server;
    portalForm.elements.username.value = profile.username;
    portalForm.elements.password.value = profile.password;
    portalForm.elements.label.value = profile.label || "";
    portalForm.elements.userAgent.value = profile.userAgent || "";
    portalForm.elements.epgUrl.value = profile.epgUrl || "";
    portalForm.elements.remember.checked = true;
    await connectPortal(portalForm);
  } else if (profile.type === "stalker") {
    stalkerForm.elements.server.value = profile.server;
    stalkerForm.elements.mac.value = profile.mac;
    stalkerForm.elements.label.value = profile.label || "";
    stalkerForm.elements.userAgent.value = profile.userAgent || "";
    stalkerForm.elements.epgUrl.value = profile.epgUrl || "";
    stalkerForm.elements.remember.checked = true;
    await connectStalker(stalkerForm);
  } else {
    m3uForm.elements.url.value = profile.url;
    m3uForm.elements.label.value = profile.label || "";
    m3uForm.elements.userAgent.value = profile.userAgent || "";
    m3uForm.elements.epgUrl.value = profile.epgUrl || "";
    m3uForm.elements.remember.checked = true;
    await connectM3uUrl(m3uForm);
  }
}

document.querySelector("#saved-profile-select").addEventListener("change", (event) => {
  const selected = Boolean(event.target.value);
  document.querySelector("#connect-saved-profile").disabled = !selected;
  document.querySelector("#forget-saved-profile").disabled = !selected;
});

document.querySelector("#connect-saved-profile").addEventListener("click", async () => {
  const profile = state.savedProfiles.find((item) => getProfileId(item) === document.querySelector("#saved-profile-select").value);
  if (!profile) return;
  const button = document.querySelector("#connect-saved-profile");
  button.disabled = true;
  try {
    await connectSavedProfile(profile);
    resumeLastChannel();
  } catch (error) {
    setView("portal");
    setPortalMode(profile.type);
    const message = profile.type === "xtream" ? portalMessage : profile.type === "stalker" ? stalkerMessage : m3uMessage;
    message.textContent = error.message;
  } finally {
    button.disabled = !document.querySelector("#saved-profile-select").value;
  }
});

document.querySelector("#forget-saved-profile").addEventListener("click", () => {
  const profile = state.savedProfiles.find((item) => getProfileId(item) === document.querySelector("#saved-profile-select").value);
  if (profile) forgetSavedProfile(profile);
});

function setPortalMode(mode) {
  if (state.portalType) {
    showToast("Disconnect the current portal before changing login types.");
    return;
  }
  const isStalker = mode === "stalker";
  const isM3u = mode === "m3u";
  portalForm.hidden = isStalker || isM3u;
  stalkerForm.hidden = !isStalker;
  m3uForm.hidden = !isM3u;
  document.querySelector("#xtream-tab").classList.toggle("selected", mode === "xtream");
  document.querySelector("#xtream-tab").setAttribute("aria-selected", String(mode === "xtream"));
  document.querySelector("#stalker-tab").classList.toggle("selected", isStalker);
  document.querySelector("#stalker-tab").setAttribute("aria-selected", String(isStalker));
  document.querySelector("#m3u-tab").classList.toggle("selected", isM3u);
  document.querySelector("#m3u-tab").setAttribute("aria-selected", String(isM3u));
  document.querySelector("#portal-heading").textContent = isStalker
    ? "Connect with Stalker / MAG"
    : isM3u ? "Connect with an M3U playlist URL" : "Connect with Xtream Codes";
  document.querySelector("#portal-subheading").textContent = isStalker
    ? "Enter the portal URL and MAC address authorized by your provider."
    : isM3u ? "Load a playlist URL directly. Your provider must allow browser access (CORS)."
      : "Enter the server details provided by your IPTV service.";
  portalMessage.textContent = "";
  stalkerMessage.textContent = "";
  m3uMessage.textContent = "";
}

async function restoreActiveProfile() {
  if (state.activePlaylistView !== "demo") {
    try {
      await loadPlaylistView(state.activePlaylistView, true);
      resumeLastChannel();
      return;
    } catch (error) {
      setActivePlaylistView("demo");
      showToast(`Couldn't restore the selected playlist view: ${error.message}`);
    }
  }
  const profile = state.savedProfiles.find((item) => getProfileId(item) === state.activeProfileId);
  if (!profile || profile.enabled === false) {
    if (state.activeProfileId) clearActiveProfile();
    return;
  }
  setView("portal");
  setPortalMode(profile.type);
  showToast(`Reconnecting to ${profile.label || getProfileLabel(profile)}…`);
  try {
    await connectSavedProfile(profile);
    resumeLastChannel();
  } catch (error) {
    setView("portal");
    setPortalMode(profile.type);
    const message = profile.type === "xtream" ? portalMessage : profile.type === "stalker" ? stalkerMessage : m3uMessage;
    message.textContent = error.message;
    showToast(`Couldn't reconnect to the saved sign-in: ${error.message}`);
  }
}

function resumeLastChannel() {
  if (!state.settings.autoPlayLastChannel || !state.lastChannelId) return;
  const channel = state.channels.find((item) => item.id === state.lastChannelId);
  if (channel?.mediaType === "series") {
    setContentMode("series");
    setView("live");
    void openSeriesDetails(channel);
    return;
  }
  if (!channel?.url) {
    showToast("Your last channel isn't available in the reconnected playlist.");
    return;
  }
  if (isChannelProtected(channel)) {
    showToast("Your last channel is protected. Unlock its group from the TV guide.");
    return;
  }
  openPlayer(channel);
}

document.querySelectorAll(".portal-mode-tab").forEach((button) => {
  button.addEventListener("click", () => setPortalMode(button.dataset.portalMode));
});

document.querySelector("#portal-disconnect").addEventListener("click", () => {
  stopSportVideos();
  resetLivePlayer();
  if (state.channels.some((channel) => channel.stalkerMac)) clearStalkerCookie();
  state.portalType = null;
  state.sourceProfile = null;
  state.epgSchedule = new Map();
  clearActiveProfile();
  state.channels = [...demoChannels];
  state.playlistName = "Zion Demo Guide";
  setActivePlaylistView("demo");
  updatePlaylistSummary();
  updateSportsChannels();
  document.querySelector("#portal-connected").hidden = true;
  stalkerForm.hidden = true;
  m3uForm.hidden = true;
  setPortalMode("xtream");
  portalMessage.textContent = "";
  stalkerMessage.textContent = "";
  m3uMessage.textContent = "";
  portalForm.reset();
  stalkerForm.reset();
  m3uForm.reset();
  setView("live");
  showToast("Disconnected. Saved sign-ins remain available on this device.");
});

document.querySelectorAll(".nav-link[data-view]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  setView("live");
});
document.querySelectorAll(".text-button[data-view]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
document.querySelectorAll("[data-settings-tab]").forEach((tab, index, tabs) => {
  tab.addEventListener("click", () => setSettingsTab(tab.dataset.settingsTab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    setSettingsTab(tabs[nextIndex].dataset.settingsTab, true);
  });
});

const accentInput = document.querySelector("#setting-accent-color");
accentInput.addEventListener("input", () => {
  state.settings.accentColor = accentInput.value;
  document.querySelector("#accent-color-value").textContent = accentInput.value.toUpperCase();
  applySettings();
});
accentInput.addEventListener("change", saveSettings);
const guideOpacityInput = document.querySelector("#setting-guide-opacity");
guideOpacityInput.addEventListener("input", () => {
  state.settings.guideOpacity = Number(guideOpacityInput.value);
  document.querySelector("#setting-guide-opacity-value").textContent = `${guideOpacityInput.value}%`;
  applySettings();
});
guideOpacityInput.addEventListener("change", saveSettings);
const textScaleInput = document.querySelector("#setting-text-scale");
textScaleInput.addEventListener("input", () => {
  state.settings.textScale = Number(textScaleInput.value);
  document.querySelector("#setting-text-scale-value").textContent = `${textScaleInput.value}%`;
  applySettings();
});
textScaleInput.addEventListener("change", saveSettings);
document.querySelector("#setting-show-logos").addEventListener("change", (event) => {
  state.settings.showChannelLogos = event.target.checked;
  saveSettings();
});
document.querySelector("#setting-autoplay-last").addEventListener("change", (event) => {
  state.settings.autoPlayLastChannel = event.target.checked;
  saveSettings();
});
document.querySelector("#setting-buffer-mode").addEventListener("change", (event) => {
  state.settings.bufferMode = event.target.value;
  saveSettings();
});
document.querySelector("#setting-stream-format").addEventListener("change", (event) => {
  state.settings.streamFormat = event.target.value;
  saveSettings();
});
document.querySelector("#setting-show-program-overlay").addEventListener("change", (event) => {
  state.settings.showProgramOverlay = event.target.checked;
  saveSettings();
});
document.querySelector("#setting-radio-mode").addEventListener("change", (event) => {
  state.settings.radioMode = event.target.checked;
  saveSettings();
});
document.querySelector("#setting-video-fit").addEventListener("change", (event) => {
  state.settings.videoFit = event.target.value;
  saveSettings();
});
const videoZoomInput = document.querySelector("#setting-video-zoom");
videoZoomInput.addEventListener("input", () => {
  state.settings.videoZoom = Number(videoZoomInput.value);
  document.querySelector("#setting-video-zoom-value").textContent = `${videoZoomInput.value}%`;
  applySettings();
});
videoZoomInput.addEventListener("change", saveSettings);
document.querySelector("#setting-playlist-refresh").addEventListener("change", (event) => {
  state.settings.playlistRefreshMinutes = Number(event.target.value);
  saveSettings();
});
document.querySelector("#setting-epg-url").addEventListener("change", (event) => {
  state.settings.epgUrl = event.target.value.trim();
  document.querySelector("#epg-refresh-status").textContent = getActiveEpgFeeds().length
    ? "Refresh XMLTV schedule data"
    : "Add a feed in Settings or to a playlist";
  saveSettings();
});
document.querySelector("#setting-epg-refresh").addEventListener("change", (event) => {
  state.settings.epgRefreshMinutes = Number(event.target.value);
  saveSettings();
});
document.querySelector("#setting-user-agent").addEventListener("change", (event) => {
  state.settings.userAgent = event.target.value.trim().slice(0, 512);
  event.target.value = state.settings.userAgent;
  state.channels.forEach((channel) => {
    if (!channel.userAgentOverride) channel.userAgent = state.settings.userAgent;
  });
  saveSettings();
});
document.querySelectorAll("[data-user-agent-presets]").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("[data-user-agent-preset]");
    if (!button) return;
    const value = userAgentPresets[button.dataset.userAgentPreset];
    if (value === undefined) return;
    const form = group.closest("form");
    const input = form?.querySelector('[name="userAgent"]') || document.querySelector("#setting-user-agent");
    input.value = value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
});
document.querySelector("#refresh-playlist").addEventListener("click", async () => {
  const button = document.querySelector("#refresh-playlist");
  button.disabled = true;
  try {
    await refreshPlaylist();
  } catch (error) {
    showToast(`Couldn't refresh playlist: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#refresh-epg").addEventListener("click", async () => {
  try {
    await refreshEpg();
  } catch (error) {
    showToast(`Couldn't refresh EPG: ${error.message}`);
  }
});
document.querySelector("#settings-open-portal").addEventListener("click", () => setView("portal"));
document.querySelector("#open-sports-hub").addEventListener("click", openSportsHub);
document.querySelector("#close-sports-hub").addEventListener("click", () => closeSportsHub());
document.querySelector("#sports-hub-scrim").addEventListener("click", () => closeSportsHub());
document.querySelector("#refresh-sports-hub").addEventListener("click", () => { void refreshSportsHub(); });
document.querySelectorAll("[data-sports-league]").forEach((tab) => {
  tab.tabIndex = tab.dataset.sportsLeague === state.activeSportsLeague ? 0 : -1;
  tab.addEventListener("click", () => {
    state.activeSportsLeague = tab.dataset.sportsLeague;
    document.querySelectorAll("[data-sports-league]").forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    renderSportsHub();
  });
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = [...document.querySelectorAll("[data-sports-league]")];
    const index = tabs.indexOf(tab);
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });
});
document.querySelector("#open-parental-settings").addEventListener("click", () => {
  setView("settings");
  setSettingsTab("parental", true);
});
document.querySelector("#adult-unlock").addEventListener("click", async () => {
  const pin = document.querySelector("#adult-pin-input").value;
  const message = document.querySelector("#adult-lock-message");
  try {
    if (!/^\d{4,8}$/.test(pin)) {
      message.textContent = "Enter your 4–8 digit PIN.";
      return;
    }
    if (!await verifyPin(pin)) {
      message.textContent = "That PIN didn't match.";
      return;
    }
    state.adultUnlocked = true;
    document.querySelector("#adult-pin-input").value = "";
    updateAdultLockUi();
    renderChannels();
    updateSportsChannels();
  } catch (error) {
    message.textContent = error.message;
  }
});
document.querySelector("#adult-lock-now").addEventListener("click", () => {
  state.adultUnlocked = false;
  const current = state.channels.find((channel) => channel.id === state.currentChannelId);
  if (current && isChannelProtected(current)) resetLivePlayer();
  updateAdultLockUi();
  renderChannels();
  updateSportsChannels();
});
document.querySelector("#adult-pin-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter") document.querySelector("#adult-unlock").click();
});
document.querySelector("#pin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#pin-status");
  const currentPin = document.querySelector("#current-pin").value;
  const newPin = document.querySelector("#new-pin").value;
  const confirmPin = document.querySelector("#confirm-pin").value;
  try {
    if (state.settings.pinHash && !await verifyPin(currentPin)) {
      status.textContent = "Enter the current PIN to make changes.";
      return;
    }
    if (!/^\d{4,8}$/.test(newPin)) {
      status.textContent = "Choose a PIN with 4–8 digits.";
      return;
    }
    if (newPin !== confirmPin) {
      status.textContent = "The new PINs don't match.";
      return;
    }
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const salt = bytesToHex(saltBytes);
    state.settings.pinSalt = salt;
    state.settings.pinHash = await hashPin(newPin, salt);
    state.adultUnlocked = false;
    if (saveSettings()) {
      document.querySelector("#pin-form").reset();
      status.textContent = "PIN saved. Select the groups to lock below.";
    }
  } catch (error) {
    status.textContent = error.message;
  }
});
document.querySelector("#remove-pin").addEventListener("click", async () => {
  const status = document.querySelector("#pin-status");
  try {
    if (!state.settings.pinHash) {
      status.textContent = "No PIN is currently set.";
      return;
    }
    const currentPin = document.querySelector("#current-pin").value;
    if (!await verifyPin(currentPin)) {
      status.textContent = "Enter the current PIN to remove it.";
      return;
    }
    state.settings.pinSalt = "";
    state.settings.pinHash = "";
    state.settings.adultCategories = [];
    state.adultUnlocked = false;
    if (saveSettings()) {
      document.querySelector("#pin-form").reset();
      status.textContent = "PIN removed.";
    }
  } catch (error) {
    status.textContent = error.message;
  }
});
document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
    renderChannels();
  });
});
document.querySelectorAll("[data-content-mode]").forEach((button) => {
  button.addEventListener("click", () => setContentMode(button.dataset.contentMode));
});
document.querySelectorAll(".category-card").forEach((button) => {
  button.addEventListener("click", () => {
    setView("live");
    state.filter = button.dataset.category;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === state.filter));
    renderChannels();
  });
});
searchInput.addEventListener("input", renderChannels);
document.querySelector("#clear-cache").addEventListener("click", () => {
  try {
    sessionStorage.clear();
    showToast("App cache cleared. Your playlist and favorites are still here.");
  } catch (error) {
    showToast(`Couldn't clear the app cache: ${error.message}`);
  }
});
function updateSportsChannels() {
  const liveChannels = state.channels.filter((channel) => !isChannelProtected(channel)
    && (channel.mediaType || "live") === "live"
    && channel.url);
  document.querySelectorAll(".sports-channel-select").forEach((select) => {
    const currentValue = select.value;
    const tile = select.closest(".sport-tile");
    select.replaceChildren(new Option("Choose a live TV channel", ""));
    const groups = new Map();
    liveChannels.forEach((channel) => {
      const category = channel.category || "Other";
      if (!groups.has(category)) {
        const group = document.createElement("optgroup");
        group.label = category;
        groups.set(category, group);
        select.append(group);
      }
      groups.get(category).append(new Option(channel.name, channel.id));
    });
    if (liveChannels.some((channel) => channel.id === currentValue)) select.value = currentValue;
    else if (currentValue) {
      stopStream(tile.querySelector(".sports-video"));
      tile.querySelector(".sports-video").hidden = true;
      tile.querySelector(".tile-info strong").textContent = tile.dataset.title;
      tile.querySelector(".tile-info small").textContent = "Choose a channel to watch";
    }
  });
}

function setMultiviewLayout(layout) {
  sportsGrid.dataset.layout = layout;
  document.querySelector("#screen-count").textContent = `${layout} screen${layout === "1" ? "" : "s"}`;
  try {
    localStorage.setItem("zion-layout", layout);
  } catch (error) {
    showToast(`Couldn't save the screen layout: ${error.message}`);
  }
  document.querySelectorAll(".sports-channel-select").forEach((select, index) => {
    const tile = select.closest(".sport-tile");
    tile.hidden = index >= Number(layout);
    if (tile.hidden) {
      stopStream(tile.querySelector(".sports-video"));
      tile.querySelector(".sports-video").hidden = true;
      select.value = "";
      tile.querySelector(".tile-info strong").textContent = tile.dataset.title;
      tile.querySelector(".tile-info small").textContent = "Choose a channel to watch";
    }
  });
  document.querySelectorAll(".layout-button").forEach((button) => {
    const selected = button.dataset.layout === String(layout);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

document.querySelectorAll(".layout-button").forEach((button) => {
  button.addEventListener("click", () => setMultiviewLayout(button.dataset.layout));
});

document.querySelector("#fullscreen-button").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (sportsGrid.requestFullscreen) await sportsGrid.requestFullscreen();
    else showToast("Full screen is not available in this browser.");
  } catch {
    showToast("Could not enter full screen. Check your browser permissions.");
  }
});
document.querySelector("#fullscreen-exit").addEventListener("click", async () => {
  try {
    await document.exitFullscreen();
  } catch {
    showToast("Could not exit full screen. Press Escape to return.");
  }
});

document.addEventListener("fullscreenchange", () => {
  const fullscreen = document.fullscreenElement === sportsGrid;
  document.querySelector("#fullscreen-button").innerHTML = fullscreen
    ? '<span aria-hidden="true">×</span> Exit full screen'
    : '<span aria-hidden="true">⛶</span> Full screen';
  const liveFullscreen = document.fullscreenElement === livePlayerLayout;
  document.querySelector("#player-fullscreen").setAttribute("aria-label", liveFullscreen ? "Exit full screen" : "Enter full screen");
  document.querySelector("#player-fullscreen").textContent = liveFullscreen ? "×" : "⛶";
});

document.querySelectorAll(".sports-channel-select").forEach((select) => {
  select.addEventListener("change", () => {
    const channel = state.channels.find((item) => item.id === select.value);
    const tile = select.closest(".sport-tile");
    const video = tile.querySelector(".sports-video");
    if (!channel) {
      stopStream(video);
      video.hidden = true;
      tile.querySelector(".tile-info strong").textContent = tile.dataset.title;
      tile.querySelector(".tile-info small").textContent = "Choose a channel to watch";
      return;
    }
    if (!channel.url) {
      showToast(`${channel.name} is a demo channel. Add a playlist to watch live.`);
      select.value = "";
      return;
    }
    video.hidden = false;
    tile.querySelector(".tile-info strong").textContent = channel.name;
    setStalkerCookieForChannel(channel);
    loadStream(video, channel.url, tile.querySelector(".tile-info small"), channel.userAgent || state.settings.userAgent);
  });
});

function moveFocusByDpad(key) {
  const active = document.activeElement;
  if (active.matches("input, textarea, select, video, [contenteditable='true']")) return false;
  const focusable = [...document.querySelectorAll(
    'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'
  )].filter((element) => !element.closest("[hidden]")
    && (!state.sportsHubOpen || sportsHubPanel.contains(element))
    && element.getClientRects().length);

  if (active === document.body || !focusable.includes(active)) {
    (focusable.find((element) => element.matches('[data-view="live"]')) || focusable[0])?.focus();
    return true;
  }

  const origin = active.getBoundingClientRect();
  const originX = origin.left + origin.width / 2;
  const originY = origin.top + origin.height / 2;
  const candidates = focusable.flatMap((element) => {
    if (element === active) return [];
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const dx = x - originX;
    const dy = y - originY;
    const primary = key === "ArrowRight" ? dx : key === "ArrowLeft" ? -dx : key === "ArrowDown" ? dy : -dy;
    if (primary <= 0) return [];
    const cross = key === "ArrowLeft" || key === "ArrowRight" ? Math.abs(dy) : Math.abs(dx);
    return [{ element, score: primary + cross * 1.5 }];
  });
  candidates.sort((a, b) => a.score - b.score);
  candidates[0]?.element.focus();
  return true;
}

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented) return;
  const activeElement = document.activeElement;
  const isEditing = activeElement.matches("input, textarea, select, [contenteditable='true']");
  const isTVRemoteKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "].includes(event.key);
  if (isTVRemoteKey) document.body.classList.add("tv-navigation");
  if (document.fullscreenElement === livePlayerLayout && isTVRemoteKey) showTVPlaybackChrome();

  if (document.fullscreenElement === livePlayerLayout && livePlayerLayout.classList.contains("tv-nav-open")) {
    clearTimeout(state.tvNavTimer);
    state.tvNavTimer = setTimeout(() => closeTVNavigation(), 12000);
    if (event.key === "Escape" || event.key === "Backspace") {
      event.preventDefault();
      closeTVNavigation();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      closeTVNavigation();
      return;
    }
  }
  if (document.fullscreenElement === livePlayerLayout && !isEditing && event.key === "ArrowLeft"
      && !epgPanel.contains(activeElement) && !sportsHubPanel.contains(activeElement)) {
    event.preventDefault();
    openTVNavigation();
    return;
  }
  if (document.fullscreenElement === livePlayerLayout && !isEditing && event.key === "ArrowDown"
      && (activeElement === document.body || activeElement === mainVideo || activeElement === livePlayerLayout)) {
    event.preventDefault();
    showTVPlaybackChrome();
    document.querySelector("#toggle-play").focus();
    return;
  }
  if (document.fullscreenElement === livePlayerLayout && (event.key === "Enter" || event.key === " ")) {
    if (activeElement === mainVideo || activeElement === livePlayerLayout) {
      event.preventDefault();
      document.querySelector("#toggle-play").click();
      return;
    }
  }
  let channelDirection = 0;
  if (event.key === "ChannelUp" || event.keyCode === 427 || event.keyCode === 166
      || event.key === "PageDown" || event.key === "MediaTrackNext") {
    channelDirection = 1;
  } else if (event.key === "ChannelDown" || event.keyCode === 428 || event.keyCode === 167
      || event.key === "PageUp" || event.key === "MediaTrackPrevious") {
    channelDirection = -1;
  }
  if (!isEditing && channelDirection
      && (state.view === "live" || state.inlinePipOpen || document.fullscreenElement === livePlayerLayout)) {
    event.preventDefault();
    playAdjacentChannel(channelDirection);
    return;
  }
  if (!isEditing && state.view === "live" && (event.key === "Info" || event.key.toLowerCase() === "i") && state.currentChannelId) {
    event.preventDefault();
    clearTimeout(state.playerOverlayTimer);
    state.playerOverlayTimer = null;
    setPlayerOverlayVisible(!state.playerOverlayVisible);
    return;
  }
  if (event.key === "Guide" && state.view === "live") {
    event.preventDefault();
    setGuideVisible(epgPanel.hidden);
    return;
  }
  if (state.sportsHubOpen && event.key === "Escape") {
    event.preventDefault();
    closeSportsHub();
    return;
  }
  if (state.sportsHubOpen && event.key === "Tab") {
    const focusable = [...sportsHubPanel.querySelectorAll('button:not(:disabled), select, [tabindex="0"]')]
      .filter((element) => element.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if (event.key === "/" && document.activeElement !== searchInput && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    const channelZapByArrows = ["ArrowUp", "ArrowDown"].includes(event.key)
      && (state.view === "live" || state.inlinePipOpen)
      && !isEditing
      && !activeElement.closest(".transport-bar, .stage-topline, .player-nav-rail")
      && !sportsHubPanel.contains(activeElement)
      && !epgPanel.contains(activeElement)
      && (document.fullscreenElement === livePlayerLayout || epgPanel.hidden);
    if (channelZapByArrows) {
      event.preventDefault();
      playAdjacentChannel(event.key === "ArrowUp" ? 1 : -1);
      return;
    }
    if (moveFocusByDpad(event.key)) event.preventDefault();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) searchInput.blur();
});

document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement === livePlayerLayout) return;
  clearTimeout(state.tvChromeTimer);
  state.tvChromeTimer = null;
  clearTimeout(state.tvNavTimer);
  state.tvNavTimer = null;
  livePlayerLayout.classList.remove("tv-nav-open", "tv-chrome-hidden");
  document.querySelector("#player-nav-rail").hidden = true;
});

const date = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });
document.querySelector("#guide-date").textContent = date.format(new Date());
document.querySelector("#app-version").textContent = APP_VERSION;
document.querySelectorAll(".sport-tile").forEach((tile) => {
  tile.dataset.title = tile.querySelector(".tile-info strong").textContent;
});
document.querySelector("#portal-connected").hidden = true;
stalkerForm.hidden = true;
refreshSavedProfiles();
setMultiviewLayout(getPreferredLayout());
renderChannelManager();
document.querySelectorAll("[data-content-mode]").forEach((button) => {
  const selected = button.dataset.contentMode === state.contentMode;
  button.classList.toggle("selected", selected);
  button.setAttribute("aria-pressed", String(selected));
});
updateSettingsControls();
applySettings();
updateAdultLockUi();
configureRefreshTimers();
updateSportsChannels();
renderChannels();
setView("live");
setGuideVisible(true);
updatePlayButton();
updatePlaybackProgress();
setTimeout(() => document.querySelector("#boot-splash").classList.add("is-dismissed"), 850);
void refreshRemoteConfig().then(() => {
  if (state.remoteConfig.appEnabled && !state.remoteConfig.maintenanceMode) {
    return restoreActiveProfile();
  }
});
setInterval(() => void refreshRemoteConfig(), 60000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void refreshRemoteConfig();
});

if ("serviceWorker" in navigator && window.isSecureContext) {
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    if (state.currentChannelId && !mainVideo.paused) {
      state.appUpdatePending = true;
      showToast("An app update is ready and will apply after playback stops.");
      return;
    }
    window.location.reload();
  });
  navigator.serviceWorker.register("./service-worker.js")
    .then((registration) => {
      setInterval(() => {
        registration.update().catch((error) => console.error("Service worker update check failed:", error));
      }, 5 * 60 * 1000);
    })
    .catch((error) => console.error("Service worker registration failed:", error));
}
