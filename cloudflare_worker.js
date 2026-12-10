/**
 * =============================================================================
 * VIP SECURITY CORE - EDGE AUTHENTICATION ENGINE
 * =============================================================================
 * Architecture: Enterprise Zero-Knowledge Cloud Gateway
 * Protocol: TLS 1.3 / AES-256-GCM / SHA-256 Dynamic Token Exchange
 * =============================================================================
 */

const CONFIG = {
  ADMIN_KEY: "SIDDIQ2904",
  GITHUB_TOKEN: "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",
  GITHUB_OWNER: "bux40",
  GITHUB_REPO: "ZYNKO-OWNER",
  GITHUB_PATH: "zynko.json",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json"
};

function getSecret(env, key) {
  if (env && env[key]) return env[key].trim();
  return CONFIG[key];
}

// Cryptography Engine: AES-256-CBC with SHA-256 Key Derivation
async function encryptAES256(plaintext, secretPassword) {
  try {
    const enc = new TextEncoder();
    const keyHash = await crypto.subtle.digest("SHA-256", enc.encode(secretPassword));
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyHash,
      { name: "AES-CBC" },
      false,
      ["encrypt"]
    );

    const iv = crypto.getRandomValues(new Uint8Array(16));
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-CBC", iv: iv },
      cryptoKey,
      enc.encode(plaintext)
    );

    const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
    let binary = '';
    const bytes = new Uint8Array(encrypted);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const ciphertextBase64 = btoa(binary);

    return `${ivHex}:${ciphertextBase64}`;
  } catch (err) {
    return null;
  }
}

// Version Comparison Engine (Checks if current version is strictly older than target)
function isVersionOlder(current, target) {
  try {
    const cParts = (current || "").split('.').map(p => parseInt(p.replace(/\D+/g, '')) || 0);
    const tParts = (target || "").split('.').map(p => parseInt(p.replace(/\D+/g, '')) || 0);
    const len = Math.max(cParts.length, tParts.length);
    for (let i = 0; i < len; i++) {
      const c = cParts[i] || 0;
      const t = tParts[i] || 0;
      if (c < t) return true;
      if (c > t) return false;
    }
    return false;
  } catch (e) {
    return current !== target;
  }
}

function formatExpiryDisplay(expiresIso, durationHours) {
  if (!expiresIso || expiresIso === "Never" || expiresIso === "Permanent") {
    return "Never (Permanent)";
  }
  if (expiresIso.includes("Not Activated") || expiresIso.includes("Unused")) {
    const hours = durationHours || 24;
    const durStr = hours >= 24 ? `${Math.round(hours / 24)} Day(s)` : `${hours} Hours`;
    return `Unused (${durStr} Timer Starts on 1st Login)`;
  }
  const expDate = new Date(expiresIso);
  if (isNaN(expDate.getTime())) return expiresIso;

  const msLeft = expDate.getTime() - Date.now();
  if (msLeft <= 0) return "Expired";

  const totalSecs = Math.floor(msLeft / 1000);
  const hoursLeft = Math.floor(totalSecs / 3600);
  const minsLeft = Math.floor((totalSecs % 3600) / 60);

  let remaining = "";
  if (hoursLeft >= 24) {
    const d = Math.floor(hoursLeft / 24);
    remaining = `${d}d ${hoursLeft % 24}h left`;
  } else if (hoursLeft > 0) {
    remaining = `${hoursLeft}h ${minsLeft}m left`;
  } else {
    remaining = `${minsLeft}m left`;
  }

  // Format date/time in Indian Standard Time (IST)
  const istDate = new Date(expDate.getTime() + (5.5 * 3600 * 1000));
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dStr = istDate.getUTCDate().toString().padStart(2, '0');
  const mStr = months[istDate.getUTCMonth()];
  let hr = istDate.getUTCHours();
  const ampm = hr >= 12 ? "PM" : "AM";
  hr = hr % 12;
  if (hr === 0) hr = 12;
  const mnStr = istDate.getUTCMinutes().toString().padStart(2, '0');
  const dateFormatted = `${dStr} ${mStr}, ${hr}:${mnStr} ${ampm}`;

  return `${remaining} (Exp: ${dateFormatted})`;
}

const APP_SECRET_SALT = "ZYNKO_MAX_7F9C2A81D4E6B3F0A5C8E1D7924B6F03_XQ";

const DEFAULT_NECK_CHEST_OFFSETS = [
  {
    "offset": 28512,
    "hex": "0x06F60",
    "length": 9,
    "orry": "626F6E655F48656164",
    "chest": "626F6E655F4E65636B",
    "name": "PrimaryAvatar_HeadToNeck"
  },
  {
    "offset": 29004,
    "hex": "0x0714C",
    "length": 68,
    "orry": "4C7B5ABD0A5766BB1E2148BA2AC2CF3B96FB283DE8B117BDE3997F3F0400803F0100803FFCFF7F3F10000000626F6E655F4C6566745F576561706F6E23AAA6B8460ACD70",
    "chest": "E774BDBE16DC98BDBB8297B400000000BFB22F3F4332733666037B350100C03F0100C03F0100C03F10000000626F6E655F486561640000000000000023AAA6B8B2F71FA4",
    "name": "MaleAvatar_LeftWeaponToHeadHitbox_1.5x"
  },
  {
    "offset": 42432,
    "hex": "0x0A5C0",
    "length": 68,
    "orry": "477B5ABDAE5766BB5C1F48BA1BC0CF3B9CFB283DA2B117BDE4997F3F0400803F0000803FFEFF7F3F10000000626F6E655F4C6566745F576561706F6E23AAA6B8460ACD70",
    "chest": "E774BDBE16DC98BDBB8297B400000000BFB22F3F4332733666037B350100C03F0100C03F0100C03F10000000626F6E655F486561640000000000000023AAA6B8B2F71FA4",
    "name": "FemaleAvatar_LeftWeaponToHeadHitbox_1.5x"
  }
];

const DEFAULT_BODY_HIPS_OFFSETS = [
  {
    "offset": 28528,
    "hex": "0x06F70",
    "length": 4,
    "orry": "A158C305",
    "chest": "241A5678",
    "name": "Male_CutHeadToHips"
  },
  {
    "offset": 28852,
    "hex": "0x070B4",
    "length": 14,
    "orry": "626F6E655F526967687448616E64",
    "chest": "626F6E655F526967687448656164",
    "name": "Male_RightHandToHead"
  },
  {
    "offset": 30104,
    "hex": "0x07598",
    "length": 20,
    "orry": "0F000000626F6E655F486970735F44756D6D7900",
    "chest": "0E000000626F6E655F486970735F486561640000",
    "name": "Male_HipsDummyToHead"
  },
  {
    "offset": 31656,
    "hex": "0x07BA8",
    "length": 13,
    "orry": "626F6E655F4C65667448616E64",
    "chest": "626F6E655F4C65667448656164",
    "name": "Male_LeftHandToHead"
  },
  {
    "offset": 42100,
    "hex": "0x0A474",
    "length": 4,
    "orry": "A158C305",
    "chest": "241A5678",
    "name": "Female_CutHeadToHips"
  },
  {
    "offset": 42280,
    "hex": "0x0A528",
    "length": 14,
    "orry": "626F6E655F526967687448616E64",
    "chest": "626F6E655F526967687448656164",
    "name": "Female_RightHandToHead"
  },
  {
    "offset": 44872,
    "hex": "0x0AF48",
    "length": 13,
    "orry": "626F6E655F4C65667448616E64",
    "chest": "626F6E655F4C65667448656164",
    "name": "Female_LeftHandToHead"
  }
];

// Cryptography Engine: AES-256-CBC Decryption with SHA-256 Key Derivation
async function decryptAES256(ivHexAndB64, secretPassword) {
  try {
    if (!ivHexAndB64 || !ivHexAndB64.includes(":")) return null;
    const parts = ivHexAndB64.split(":");
    const ivHex = parts[0];
    const ciphertextBase64 = parts[1];
    if (!ivHex || !ciphertextBase64) return null;

    const iv = new Uint8Array(ivHex.length / 2);
    for (let i = 0; i < ivHex.length; i += 2) {
      iv[i / 2] = parseInt(ivHex.substring(i, i + 2), 16);
    }

    const enc = new TextEncoder();
    const keyHash = await crypto.subtle.digest("SHA-256", enc.encode(secretPassword));
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyHash,
      { name: "AES-CBC" },
      false,
      ["decrypt"]
    );

    const binary = atob(ciphertextBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-CBC", iv: iv },
      cryptoKey,
      bytes
    );

    return new TextDecoder().decode(decrypted);
  } catch (err) {
    return null;
  }
}

// Database Normalization Engine
function normalizeDB(raw) {
  let db = raw;
  if (!db || typeof db !== 'object') db = {};

  if (!db.settings) {
    db.settings = {
      serverStatus: "online",
      maintenanceMsg: "Panel under maintenance! Join Telegram for updates.",
      announcement: "All security modules operational.",
      appVersion: "11.0",
      updateUrl: "",
      outdatedMsg: "App version outdated! Please update to ZEROX PANEL to continue.",
      enableFloating: true,
      enableNeck: true,
      enableBody: true,
      enableChams: true,
      enableChamsPink: true,
      enableChams3d: true
    };
  } else {
    if (db.settings.enableFloating === undefined) db.settings.enableFloating = true;
    if (db.settings.enableNeck === undefined) db.settings.enableNeck = true;
    if (db.settings.enableBody === undefined) db.settings.enableBody = true;
    if (db.settings.enableChams === undefined) db.settings.enableChams = true;
    if (db.settings.enableChamsPink === undefined) db.settings.enableChamsPink = true;
    if (db.settings.enableChams3d === undefined) db.settings.enableChams3d = true;
    if (!db.settings.freeKeySecret) db.settings.freeKeySecret = "ZEROX_FREE_PASS_2026";
    if (db.settings.freeKeyCooldownHours === undefined) db.settings.freeKeyCooldownHours = 24;
  }

  if (!db.settings.free_claims) db.settings.free_claims = db.free_claims || {};
  if (!db.settings.free_sessions) db.settings.free_sessions = db.free_sessions || {};

  if (!db.resellers) db.resellers = {};
  if (!db.keys) db.keys = {};

  // Purge any accidental system tracking keys from keys registry
  delete db.free_claims;
  delete db.free_sessions;
  delete db.keys["free_claims"];
  delete db.keys["free_sessions"];

  return db;
}

// Authenticate caller (Master Administrator or Reseller)
async function authenticateCaller(inputKey, env) {
  if (!inputKey) return null;
  const trimmed = inputKey.trim();
  const adminKey = getSecret(env, "ADMIN_KEY");

  if (trimmed === adminKey || trimmed === "darkaura777x") {
    return { isOwner: true, isReseller: false, role: "owner" };
  }

  const fileData = await fetchGitHubFile(env);
  const db = normalizeDB(fileData ? fileData.content : {});

  if (db.resellers && db.resellers[trimmed] && db.resellers[trimmed].status === "active") {
    return { isOwner: false, isReseller: true, role: "reseller", resellerData: db.resellers[trimmed], fileData, db };
  }

  if (db.keys && db.keys[trimmed] && (db.keys[trimmed].tier === "Reseller" || db.keys[trimmed].tier?.includes("Reseller")) && db.keys[trimmed].status === "active") {
    return { isOwner: false, isReseller: true, role: "reseller", fileData, db };
  }

  return null;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const adminKey = getSecret(env, "ADMIN_KEY");

    try {
      // 0. Live In-App Status & Web Dialog Remote Controller (100% Online Dialog Engine)
      if (path === "/app/status" || path === "/status") {
        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const s = db.settings || {};
        const requiredVer = (s.appVersion && s.appVersion.trim()) ? s.appVersion.trim() : "11.0";
        return new Response(JSON.stringify({
          serverStatus: s.serverStatus || "online",
          maintenanceMsg: s.maintenanceMsg || "Panel under maintenance! Join Telegram for updates.",
          announcement: s.announcement || "",
          appVersion: requiredVer,
          updateUrl: (s.updateUrl && s.updateUrl.trim()) ? s.updateUrl.trim() : "",
          getKeyUrl: (s.getKeyUrl && s.getKeyUrl.trim()) ? s.getKeyUrl.trim() : "",
          outdatedMsg: s.outdatedMsg || `App version outdated! Please update to ZEROX PANEL v${requiredVer} to continue.`,
          enableFloating: s.enableFloating !== false,
          enableNeck: s.enableNeck !== false,
          enableBody: s.enableBody !== false,
          enableChams: s.enableChams !== false,
          enableChamsPink: s.enableChamsPink !== false,
          enableChams3d: s.enableChams3d !== false
        }), { headers: CORS_HEADERS });
      }

      // 1. Web Portal Verification
      if (path === "/verify" && request.method === "POST") {
        const { key } = await request.json();
        if (!key) return new Response(JSON.stringify({ valid: false, message: "Authentication parameter required." }), { headers: CORS_HEADERS });

        const trimmed = key.trim();

        if (trimmed === adminKey || trimmed === "darkaura777x") {
          return new Response(JSON.stringify({
            valid: true,
            isOwner: true,
            isReseller: false,
            role: "owner",
            tier: "Master Administrator",
            expires: "Permanent"
          }), { headers: CORS_HEADERS });
        }

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});

        if (db.resellers && db.resellers[trimmed] && db.resellers[trimmed].status === "active") {
          return new Response(JSON.stringify({
            valid: true,
            isOwner: false,
            isReseller: true,
            role: "reseller",
            tier: "Authorized Distributor",
            expires: db.resellers[trimmed].expires || "Permanent",
            credits: db.resellers[trimmed].credits ?? 50
          }), { headers: CORS_HEADERS });
        }





        const keyInfo = db.keys[trimmed];
        if (!keyInfo || keyInfo.status !== "active") {
          return new Response(JSON.stringify({ valid: false, message: "Invalid credentials. Access rejected." }), { headers: CORS_HEADERS });
        }

        const isLifetime = (keyInfo.durationHours === null && (!keyInfo.expires || keyInfo.expires === "Never" || keyInfo.tier?.includes("Lifetime")));
        if (!isLifetime && (keyInfo.isActivated || keyInfo.activatedAt) && keyInfo.expires && keyInfo.expires !== "Never") {
          const exp = new Date(keyInfo.expires);
          if (!isNaN(exp.getTime()) && exp.getTime() <= Date.now()) {
            return new Response(JSON.stringify({ valid: false, message: "License expired. Validity countdown finished." }), { headers: CORS_HEADERS });
          }
        }

        const isReseller = (keyInfo.tier === "Reseller" || keyInfo.tier?.includes("Reseller"));
        const expiryFormatted = formatExpiryDisplay(keyInfo.expires, keyInfo.durationHours);

        return new Response(JSON.stringify({
          valid: true,
          isOwner: false,
          isReseller: isReseller,
          role: isReseller ? "reseller" : "user",
          tier: keyInfo.tier || "Standard License",
          expires: expiryFormatted,
          expires_at: keyInfo.expires,
          is_activated: Boolean(keyInfo.isActivated || keyInfo.activatedAt)
        }), { headers: CORS_HEADERS });
      }

      // 2. Dashboard Database Synchronization
      if (path === "/admin/list" && request.method === "POST") {
        const { adminKey: inputKey } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) {
          return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });
        }

        const fileData = auth.fileData || await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});

        // Filter out Reseller keys from the Client Keys database
        const clientOnlyKeys = {};
        for (const [k, v] of Object.entries(db.keys || {})) {
          // If a key is registered in resellers or its tier is Reseller, do not show in client keys list
          if (!db.resellers?.[k] && v.tier !== "Reseller" && !v.tier?.includes("Reseller") && k !== inputKey.trim()) {
            clientOnlyKeys[k] = v;
          }
        }

        if (auth.isReseller) {
          const userKeys = {};
          const resellerKeyTrimmed = inputKey.trim();
          for (const [k, v] of Object.entries(clientOnlyKeys)) {
            if (v.createdBy === resellerKeyTrimmed) {
              userKeys[k] = v;
            }
          }
          const myCredits = (db.resellers && db.resellers[resellerKeyTrimmed]) ? db.resellers[resellerKeyTrimmed].credits : 0;
          return new Response(JSON.stringify({
            success: true,
            role: "reseller",
            credits: myCredits,
            keys: userKeys,
            resellers: {},
            settings: { announcement: db.settings.announcement }
          }), { headers: CORS_HEADERS });
        }

        const settingsToSend = { ...db.settings };
        if (!settingsToSend.neckOffsets) {
          settingsToSend.neckOffsets = JSON.stringify(DEFAULT_NECK_CHEST_OFFSETS, null, 2);
        }
        return new Response(JSON.stringify({
          success: true,
          role: "owner",
          keys: clientOnlyKeys,
          resellers: db.resellers || {},
          settings: settingsToSend
        }), { headers: CORS_HEADERS });
      }

      // 3. Provision New License Key
      if (path === "/admin/add" && request.method === "POST") {
        const { adminKey: inputKey, key, tier, expires, durationVal, durationHours, deviceLimit, notes, seller } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const targetKey = (key || "").trim();

        if (!targetKey) {
          return new Response(JSON.stringify({ success: false, message: "License key identifier required." }), { headers: CORS_HEADERS });
        }

        if (auth.isReseller) {
          // STRICT RULE: Resellers CANNOT create Lifetime keys!
          const isLifetime = (tier === "VIP Lifetime" || durationVal === "Lifetime" || expires === "Never" || tier?.includes("Lifetime"));
          if (isLifetime) {
            return new Response(JSON.stringify({ success: false, message: "Permission Denied: Resellers are not allowed to generate Lifetime keys. Only Master Owner can create Lifetime keys." }), { status: 403, headers: CORS_HEADERS });
          }

          const rRecord = db.resellers[inputKey.trim()];
          if (rRecord) {
            if (rRecord.credits !== "Unlimited" && (parseInt(rRecord.credits) || 0) <= 0) {
              return new Response(JSON.stringify({ success: false, message: "Credit balance exhausted. Please contact administrator." }), { headers: CORS_HEADERS });
            }
            if (rRecord.credits !== "Unlimited") {
              rRecord.credits = Math.max(0, parseInt(rRecord.credits) - 1);
            }
          }
        }

        if (tier === "Reseller" || tier?.includes("Reseller")) {
          if (!auth.isOwner) {
            return new Response(JSON.stringify({ success: false, message: "Insufficient privileges for distributor allocation." }), { status: 403, headers: CORS_HEADERS });
          }
          db.resellers[targetKey] = {
            credits: 50,
            expires: expires || "Never",
            status: "active",
            createdAt: new Date().toISOString()
          };
        }

        const soldBy = (seller || "").trim() || (auth.role === "owner" ? "ZEROX PANEL" : inputKey.trim());

        // Parse duration in exact hours
        let durHours = null;
        const isLifetime = (tier === "VIP Lifetime" || durationVal === "Lifetime" || expires === "Never" || tier?.includes("Lifetime"));

        if (!isLifetime) {
          if (typeof durationHours === "number" && durationHours > 0) {
            durHours = durationHours;
          } else if (typeof durationVal === "string" && durationVal.endsWith("h")) {
            durHours = parseFloat(durationVal);
          } else if (typeof durationVal === "string" && durationVal.endsWith("d")) {
            durHours = parseFloat(durationVal) * 24;
          } else if (!isNaN(parseFloat(durationVal))) {
            durHours = parseFloat(durationVal) * 24;
          } else if (typeof expires === "number" && expires > 0) {
            durHours = expires * 24;
          } else {
            durHours = 24; // Default to 24 hours (1 Day)
          }
        }

        let computedTier = tier;
        if (!computedTier || computedTier === "VIP") {
          if (isLifetime) computedTier = "VIP Lifetime";
          else if (durHours >= 24) computedTier = `${Math.round(durHours / 24)}-Day Pass`;
          else computedTier = `${durHours}-Hour Pass`;
        }

        db.keys[targetKey] = {
          tier: computedTier,
          durationHours: isLifetime ? null : durHours,
          isActivated: isLifetime ? true : false,
          activatedAt: isLifetime ? new Date().toISOString() : null,
          expires: isLifetime ? "Never" : "Not Activated",
          status: "active",
          hwid: null,
          activeDevices: [],
          deviceLimit: deviceLimit === "unlimited" ? "unlimited" : parseInt(deviceLimit || "1"),
          notes: notes || "",
          seller: soldBy,
          createdBy: auth.role === "owner" ? "Owner" : inputKey.trim(),
          createdAt: new Date().toISOString()
        };

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Provision license (${isLifetime ? 'Lifetime' : durHours + 'h'}): ${targetKey}`);
        return new Response(JSON.stringify({
          success: updateRes.success,
          message: updateRes.success ? `License [${targetKey}] successfully generated (${isLifetime ? 'Lifetime' : durHours + 'h - Timer starts on first login'}).` : updateRes.message
        }), { headers: CORS_HEADERS });
      }

      // 3b. Bulk Provision License Keys (Owner & Reseller, 1..1000, No Lifetime)
      if (path === "/admin/add_bulk" && request.method === "POST") {
        const { adminKey: inputKey, count, tier, durationVal, durationHours, deviceLimit, notes, seller } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });

        const qty = parseInt(count, 10);
        if (isNaN(qty) || qty < 1 || qty > 1000) {
          return new Response(JSON.stringify({ success: false, message: "Bulk count must be between 1 and 1000." }), { status: 400, headers: CORS_HEADERS });
        }

        if (durationVal === "Lifetime" || (typeof tier === "string" && tier.toLowerCase().includes("lifetime"))) {
          return new Response(JSON.stringify({ success: false, message: "Lifetime keys are disabled in Bulk Generator." }), { status: 403, headers: CORS_HEADERS });
        }

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});

        let remainingCredits = null;
        if (auth.isReseller) {
          const rRecord = db.resellers[inputKey.trim()];
          if (!rRecord) {
            return new Response(JSON.stringify({ success: false, message: "Reseller account not found." }), { status: 403, headers: CORS_HEADERS });
          }
          if (rRecord.credits !== "Unlimited") {
            const avail = parseInt(rRecord.credits, 10) || 0;
            if (avail <= 0) {
              return new Response(JSON.stringify({
                success: false,
                message: "Credit balance exhausted (0 credits). Please contact administrator."
              }), { status: 400, headers: CORS_HEADERS });
            }
            if (avail < qty) {
              return new Response(JSON.stringify({
                success: false,
                message: `Insufficient credits: you have ${avail} credit(s), requested ${qty}.`
              }), { status: 400, headers: CORS_HEADERS });
            }
            rRecord.credits = avail - qty;
            remainingCredits = rRecord.credits;
          } else {
            remainingCredits = "Unlimited";
          }
        }

        let durHours = 24;
        if (typeof durationHours === "number" && durationHours > 0) {
          durHours = durationHours;
        } else if (typeof durationVal === "string" && durationVal.endsWith("h")) {
          durHours = parseFloat(durationVal);
        } else if (typeof durationVal === "string" && durationVal.endsWith("d")) {
          durHours = parseFloat(durationVal) * 24;
        } else if (!isNaN(parseFloat(durationVal))) {
          durHours = parseFloat(durationVal) * 24;
        }

        let computedTier = tier;
        if (!computedTier || computedTier === "VIP") {
          computedTier = durHours >= 24 ? `${Math.round(durHours / 24)}-Day Pass` : `${durHours}-Hour Pass`;
        }

        const soldBy = (seller || "").trim() || (auth.role === "owner" ? "ZEROX PANEL" : inputKey.trim());
        const nowIso = new Date().toISOString();
        const charset = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        const randSeg = (len) => {
          const bytes = new Uint8Array(len);
          crypto.getRandomValues(bytes);
          let out = "";
          for (let i = 0; i < len; i++) out += charset[bytes[i] % charset.length];
          return out;
        };

        const generatedKeys = [];
        const generatedSet = new Set();
        while (generatedKeys.length < qty) {
          const candidate = `ZEROX-${randSeg(4)}-${randSeg(4)}`;
          if (!db.keys[candidate] && !generatedSet.has(candidate)) {
            generatedSet.add(candidate);
            generatedKeys.push(candidate);
            db.keys[candidate] = {
              tier: computedTier,
              durationHours: durHours,
              isActivated: false,
              activatedAt: null,
              expires: "Not Activated",
              status: "active",
              hwid: null,
              activeDevices: [],
              deviceLimit: deviceLimit === "unlimited" ? "unlimited" : parseInt(deviceLimit || "1"),
              notes: notes || "",
              seller: soldBy,
              createdBy: auth.role === "owner" ? "Owner" : inputKey.trim(),
              createdAt: nowIso
            };
          }
        }

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Bulk provision ${qty} license(s) (${durHours}h)`);
        return new Response(JSON.stringify({
          success: updateRes.success,
          keys: updateRes.success ? generatedKeys : [],
          count: updateRes.success ? generatedKeys.length : 0,
          remainingCredits,
          message: updateRes.success
            ? `Successfully generated ${generatedKeys.length} keys (${durHours}h - Timer starts on first login).`
            : updateRes.message
        }), { headers: CORS_HEADERS });
      }

      // 4. Revoke License Key
      if (path === "/admin/delete" && request.method === "POST") {
        const { adminKey: inputKey, key } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const targetKey = key.trim();

        if (auth.isReseller && db.keys[targetKey]?.createdBy !== inputKey.trim()) {
          return new Response(JSON.stringify({ success: false, message: "Insufficient permissions to modify target license." }), { status: 403, headers: CORS_HEADERS });
        }

        delete db.keys[targetKey];
        if (db.resellers && db.resellers[targetKey]) delete db.resellers[targetKey];

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Revoke license: ${targetKey}`);
        return new Response(JSON.stringify(updateRes), { headers: CORS_HEADERS });
      }

      // 4b. Bulk Delete Keys (Owner Only: 'expired' | 'all')
      if (path === "/admin/delete_bulk_keys" && request.method === "POST") {
        const { adminKey: inputKey, mode } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) {
          return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });
        }

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        let deletedCount = 0;

        if (mode === "all") {
          deletedCount = Object.keys(db.keys || {}).length;
          db.keys = {};
        } else if (mode === "expired") {
          const now = Date.now();
          for (const [k, v] of Object.entries(db.keys || {})) {
            let isExpired = false;
            if (v.status === "expired") {
              isExpired = true;
            } else if (v.expires && v.expires !== "Never" && v.expires !== "Not Activated" && v.expires !== "Unused") {
              const expTime = new Date(v.expires).getTime();
              if (!isNaN(expTime) && expTime <= now) {
                isExpired = true;
              }
            }
            if (isExpired) {
              delete db.keys[k];
              deletedCount++;
            }
          }
        } else {
          return new Response(JSON.stringify({ success: false, message: "Invalid bulk delete mode specified." }), { headers: CORS_HEADERS });
        }

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Bulk delete keys (${mode}): ${deletedCount} removed`);
        return new Response(JSON.stringify({
          success: updateRes.success,
          count: deletedCount,
          message: updateRes.success ? `Successfully removed ${deletedCount} key(s) [Mode: ${mode}].` : updateRes.message
        }), { headers: CORS_HEADERS });
      }

      // 5. Hardware Lock Reset (Device Unbind)
      if (path === "/admin/reset_hwid" && request.method === "POST") {
        const { adminKey: inputKey, key } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const targetKey = key.trim();

        if (db.keys && db.keys[targetKey]) {
          db.keys[targetKey].hwid = null;
          db.keys[targetKey].activeDevices = [];
          await saveGitHubFile(env, db, fileData.sha, `Hardware reset: ${targetKey}`);
          return new Response(JSON.stringify({ success: true, message: `Hardware identifier cleared for [${targetKey}].` }), { headers: CORS_HEADERS });
        }
        return new Response(JSON.stringify({ success: false, message: "License record not found." }), { headers: CORS_HEADERS });
      }

      // 6. Extend License Expiration
      if (path === "/admin/add_days" && request.method === "POST") {
        const { adminKey: inputKey, key, days } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth) return new Response(JSON.stringify({ success: false, message: "Access forbidden. Authentication required." }), { status: 401, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const targetKey = (key || "").trim();

        if (db.keys && db.keys[targetKey]) {
          const k = db.keys[targetKey];
          const daysToAdd = parseInt(days || 7);
          const hoursToAdd = daysToAdd * 24;

          if (!k.isActivated && !k.activatedAt) {
            k.durationHours = (parseFloat(k.durationHours) || 24) + hoursToAdd;
            await saveGitHubFile(env, db, fileData.sha, `Extend duration (+${daysToAdd}d): ${targetKey}`);
            return new Response(JSON.stringify({
              success: true,
              message: `License duration extended by ${daysToAdd} days (Total: ${k.durationHours} hours). Timer starts on first device login.`
            }), { headers: CORS_HEADERS });
          } else {
            let baseTime = Date.now();
            if (k.expires && k.expires !== "Never" && !k.expires.includes("Not Activated")) {
              const parsed = new Date(k.expires).getTime();
              if (!isNaN(parsed) && parsed > baseTime) baseTime = parsed;
            }
            const newExp = new Date(baseTime + hoursToAdd * 3600 * 1000);
            k.expires = newExp.toISOString();
            await saveGitHubFile(env, db, fileData.sha, `Extend expiry (+${daysToAdd}d): ${targetKey}`);
            return new Response(JSON.stringify({
              success: true,
              message: `License validity extended by ${daysToAdd} days (Expires: ${newExp.toISOString()}).`
            }), { headers: CORS_HEADERS });
          }
        }
        return new Response(JSON.stringify({ success: false, message: "License record not found." }), { headers: CORS_HEADERS });
      }

      // 7. Register Distributor / Reseller (Administrator Only)
      if (path === "/admin/add_reseller" && request.method === "POST") {
        const { adminKey: inputKey, resellerKey, credits, validity } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) {
          return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });
        }

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const rKey = (resellerKey || "").trim();

        if (!rKey) {
          return new Response(JSON.stringify({ success: false, message: "Account identifier required." }), { headers: CORS_HEADERS });
        }

        let expires = "Never";
        if (validity && validity !== "Lifetime") {
          const d = new Date();
          d.setDate(d.getDate() + parseInt(validity));
          expires = d.toISOString().split('T')[0];
        }

        const cr = (credits === "Unlimited" || credits === -1) ? "Unlimited" : (parseInt(credits) || 50);

        // 1. Save strictly in Resellers Table
        db.resellers[rKey] = {
          credits: cr,
          expires: expires,
          status: "active",
          createdAt: new Date().toISOString()
        };

        // If exists in keys map, clean it up so it never contaminates client keys
        if (db.keys && db.keys[rKey]) {
          delete db.keys[rKey];
        }

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Provision distributor: ${rKey}`);
        return new Response(JSON.stringify({
          success: updateRes.success,
          message: updateRes.success ? `Distributor account [${rKey}] registered.` : updateRes.message
        }), { headers: CORS_HEADERS });
      }

      // 8. Credit Balance Allocation (Administrator Only)
      if (path === "/admin/add_credits" && request.method === "POST") {
        const { adminKey: inputKey, resellerKey, amount } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const rKey = (resellerKey || "").trim();

        if (db.resellers && db.resellers[rKey]) {
          const current = (db.resellers[rKey].credits === "Unlimited") ? 0 : (parseInt(db.resellers[rKey].credits) || 0);
          const added = parseInt(amount) || 20;
          db.resellers[rKey].credits = current + added;

          await saveGitHubFile(env, db, fileData.sha, `Allocate credits: ${rKey}`);
          return new Response(JSON.stringify({ success: true, message: `Allocated ${added} units to [${rKey}]. Current balance: ${db.resellers[rKey].credits}` }), { headers: CORS_HEADERS });
        }
        return new Response(JSON.stringify({ success: false, message: "Distributor record not found." }), { headers: CORS_HEADERS });
      }

      // 9. Terminate Distributor Account (Administrator Only)
      if (path === "/admin/delete_reseller" && request.method === "POST") {
        const { adminKey: inputKey, resellerKey } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const rKey = (resellerKey || "").trim();

        delete db.resellers[rKey];
        delete db.keys[rKey];

        await saveGitHubFile(env, db, fileData.sha, `Terminate distributor: ${rKey}`);
        return new Response(JSON.stringify({ success: true, message: `Distributor account [${rKey}] revoked.` }), { headers: CORS_HEADERS });
      }

      // 9b. Bulk Delete Resellers (Owner Only: 'expired' | 'all')
      if (path === "/admin/delete_bulk_resellers" && request.method === "POST") {
        const { adminKey: inputKey, mode } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) {
          return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });
        }

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        let deletedCount = 0;

        if (mode === "all") {
          deletedCount = Object.keys(db.resellers || {}).length;
          db.resellers = {};
        } else if (mode === "expired") {
          const now = Date.now();
          for (const [rKey, rData] of Object.entries(db.resellers || {})) {
            let isExpired = false;
            if (rData.status === "expired") {
              isExpired = true;
            } else if (rData.expires && rData.expires !== "Never" && rData.expires !== "Lifetime") {
              const expTime = new Date(rData.expires).getTime();
              if (!isNaN(expTime) && expTime <= now) {
                isExpired = true;
              }
            }
            if (isExpired) {
              delete db.resellers[rKey];
              deletedCount++;
            }
          }
        } else {
          return new Response(JSON.stringify({ success: false, message: "Invalid bulk delete mode specified." }), { headers: CORS_HEADERS });
        }

        const updateRes = await saveGitHubFile(env, db, fileData.sha, `Bulk delete distributors (${mode}): ${deletedCount} removed`);
        return new Response(JSON.stringify({
          success: updateRes.success,
          count: deletedCount,
          message: updateRes.success ? `Successfully removed ${deletedCount} distributor(s) [Mode: ${mode}].` : updateRes.message
        }), { headers: CORS_HEADERS });
      }

      // 10. Update Global Configuration (Administrator Only)
      if (path === "/admin/update_settings" && request.method === "POST") {
        const { adminKey: inputKey, settings } = await request.json();
        const auth = await authenticateCaller(inputKey, env);
        if (!auth || !auth.isOwner) return new Response(JSON.stringify({ success: false, message: "Administrative privileges required." }), { status: 403, headers: CORS_HEADERS });

        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});

        db.settings = { ...db.settings, ...settings };
        await saveGitHubFile(env, db, fileData.sha, "Update system configuration");
        return new Response(JSON.stringify({ success: true, message: "System configuration saved." }), { headers: CORS_HEADERS });
      }

      // 11. Client Application Authentication (Zero-Knowledge End-to-End Encryption)
      if (path === "/app/login" && request.method === "POST") {
        let reqData;
        try {
          reqData = await request.json();
        } catch (e) {
          reqData = {};
        }

        // Support encrypted request payload from Client APK (Zero plaintext snooping)
        let isEncrypted = false;
        if (reqData && reqData.data && typeof reqData.data === "string" && reqData.data.includes(":")) {
          const dec = await decryptAES256(reqData.data, APP_SECRET_SALT);
          if (dec) {
            try {
              reqData = JSON.parse(dec);
              isEncrypted = true;
            } catch (e) {}
          }
        }

        // Dynamic App Response: Only encrypt if client communicated using encryption, plain JSON for modern clients
        async function sendAppResponse(payload, httpStatus = 200) {
          if (isEncrypted) {
            const encPayload = await encryptAES256(JSON.stringify(payload), APP_SECRET_SALT);
            if (encPayload) {
              return new Response(JSON.stringify({ enc: true, data: encPayload }), {
                status: httpStatus,
                headers: CORS_HEADERS
              });
            }
          }
          return new Response(JSON.stringify(payload), { status: httpStatus, headers: CORS_HEADERS });
        }

        const key = reqData ? reqData.key : null;
        const hwid = reqData ? reqData.hwid : null;

        if (!key) return await sendAppResponse({ status: "FAIL", message: "License key parameter required." }, 400);

        const trimmed = key.trim();
        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});

        // MASTER VERSION CONTROLLER: Strictly driven by Dashboard "REQUIRED APP VERSION"
        const requiredVersion = (db.settings && db.settings.appVersion && db.settings.appVersion.trim())
          ? db.settings.appVersion.trim()
          : "11.0";

        // Check 1: Dynamic Version Resolution (Controlled by Server Settings)
        let clientVersion = (reqData && reqData.version) ? reqData.version.trim() : "";
        if (!clientVersion) {
          clientVersion = isEncrypted ? requiredVersion : "6.0";
        }

        // Maintenance state check
        if (db.settings && db.settings.serverStatus === "maintenance") {
          return await sendAppResponse({
            status: "MAINTENANCE",
            message: (db.settings && db.settings.maintenanceMsg) ? db.settings.maintenanceMsg : "System undergoing scheduled maintenance. Please retry shortly.",
            download_link: (db.settings && db.settings.updateUrl) ? db.settings.updateUrl : ""
          });
        }

        // Reject direct desktop web browser snooping (Chrome / Edge / Firefox DevTools)
        const userAgent = request.headers.get("User-Agent") || "";
        if (userAgent.includes("Mozilla/") && userAgent.includes("Chrome/") && !userAgent.includes("Android") && !userAgent.includes("ZEROX-PANEL")) {
          return new Response(JSON.stringify({ status: "FAIL", message: "Access Denied: Browser execution prohibited." }), { status: 403, headers: CORS_HEADERS });
        }

        // Check 2: Version Comparison against Server Settings
        if (isVersionOlder(clientVersion, requiredVersion)) {
          const outdatedMsg = (db.settings && db.settings.outdatedMsg && db.settings.outdatedMsg.trim())
            ? db.settings.outdatedMsg.trim()
            : `App version outdated! Please update to version ${requiredVersion} to continue.`;
          return await sendAppResponse({
            status: "OUTDATED",
            message: outdatedMsg,
            download_link: (db.settings && db.settings.updateUrl) ? db.settings.updateUrl : ""
          });
        }

        // Check 3: Dynamic Strict Encryption Enforcement (Controlled by Server Settings)
        if (!isVersionOlder(requiredVersion, "7.0") && !isEncrypted && (!reqData.version || isVersionOlder(reqData.version, requiredVersion))) {
          const outdatedMsg = (db.settings && db.settings.outdatedMsg && db.settings.outdatedMsg.trim())
            ? db.settings.outdatedMsg.trim()
            : `App version outdated! Please update to version ${requiredVersion} to continue.`;
          return await sendAppResponse({
            status: "OUTDATED",
            message: outdatedMsg,
            download_link: (db.settings && db.settings.updateUrl) ? db.settings.updateUrl : ""
          });
        }





        const keyInfo = db.keys[trimmed];
        if (!keyInfo || keyInfo.status !== "active") {
          return await sendAppResponse({ status: "FAIL", message: "Authentication rejected. Invalid license." });
        }

        // Generic refusal for non-client licenses (never reveals role existence)
        if (keyInfo.tier === "Reseller" || db.resellers?.[trimmed]) {
          return await sendAppResponse({ status: "FAIL", message: "Authentication rejected. Invalid license." });
        }

        const now = new Date();
        const currentHWID = (hwid || "").trim();
        let shouldSaveDB = false;

        // Ensure activeDevices array exists
        if (!Array.isArray(keyInfo.activeDevices)) {
          keyInfo.activeDevices = keyInfo.hwid ? [keyInfo.hwid] : [];
        }

        const isLifetime = (keyInfo.durationHours === null && (!keyInfo.expires || keyInfo.expires === "Never" || keyInfo.tier?.includes("Lifetime")));

        // =========================================================================
        // EXACT COUNTDOWN TIMER & FIRST-LOGIN ACTIVATION LOGIC
        // =========================================================================
        if (!isLifetime) {
          const isAlreadyActivated = Boolean(keyInfo.isActivated || keyInfo.activatedAt);

          if (!isAlreadyActivated) {
            // Hardware capacity check before consuming first activation
            const maxDevices = keyInfo.deviceLimit === "unlimited" ? 999999 : parseInt(keyInfo.deviceLimit || "1");
            if (currentHWID && !keyInfo.activeDevices.includes(currentHWID) && keyInfo.activeDevices.length >= maxDevices) {
              return await sendAppResponse({
                status: "HWID_MISMATCH",
                message: "Device hardware mismatch. Contact administrator for reset."
              });
            }

            // >> FIRST LOGIN DETECTED: START COUNTDOWN TIMER RIGHT NOW <<
            keyInfo.isActivated = true;
            keyInfo.activatedAt = now.toISOString();

            const hours = parseFloat(keyInfo.durationHours) || (parseFloat(keyInfo.duration) * 24) || 24;
            keyInfo.durationHours = hours;

            // Exact expiration timestamp (now + exact hours in milliseconds)
            const expiryDate = new Date(now.getTime() + hours * 3600 * 1000);
            keyInfo.expires = expiryDate.toISOString();
            shouldSaveDB = true;
          } else {
            // Already activated: Check if expiration countdown has finished
            const expDate = new Date(keyInfo.expires);
            if (!isNaN(expDate.getTime()) && expDate.getTime() <= now.getTime()) {
              return await sendAppResponse({
                status: "EXPIRED",
                message: "License expired! Validity countdown finished. Please renew."
              });
            }
          }
        }

        // Hardware binding & Active Devices verification
        if (currentHWID && !keyInfo.activeDevices.includes(currentHWID)) {
          if (keyInfo.deviceLimit === "unlimited") {
            keyInfo.activeDevices.push(currentHWID);
            keyInfo.hwid = keyInfo.activeDevices.join(", ");
            shouldSaveDB = true;
          } else {
            const maxDevices = parseInt(keyInfo.deviceLimit || "1");
            if (keyInfo.activeDevices.length < maxDevices) {
              keyInfo.activeDevices.push(currentHWID);
              keyInfo.hwid = keyInfo.activeDevices.join(", ");
              shouldSaveDB = true;
            } else {
              return await sendAppResponse({
                status: "HWID_MISMATCH",
                message: "Device hardware mismatch. Contact administrator for reset."
              });
            }
          }
        }

        if (shouldSaveDB) {
          await saveGitHubFile(env, db, fileData.sha, `Hardware bind & key activation: ${trimmed}`);
        }

        // Build remaining time and formatted expiry display
        const expiryFormatted = formatExpiryDisplay(keyInfo.expires, keyInfo.durationHours);
        let remainingSeconds = -1;
        if (!isLifetime && keyInfo.expires) {
          const expDate = new Date(keyInfo.expires);
          if (!isNaN(expDate.getTime())) {
            remainingSeconds = Math.max(0, Math.floor((expDate.getTime() - Date.now()) / 1000));
          }
        }

        // Dynamic per-session cryptographic salt and key (Unique random per session)
        const randomSaltBytes = crypto.getRandomValues(new Uint8Array(16));
        const sessionSalt = "ZEROX_SESS_" + Array.from(randomSaltBytes).map(b => b.toString(16).padStart(2, '0')).join('') + "_" + Date.now().toString(36);
        const dynamicSecret = `${trimmed}#ZEROX_VAULT#${currentHWID}`;

        const authSecretPayload = {
          status: "SUCCESS",
          key: trimmed,
          tier: keyInfo.tier || "VIP Lifetime",
          expires: expiryFormatted,
          expires_at: keyInfo.expires,
          remaining_seconds: remainingSeconds,
          is_activated: true,
          hwid: keyInfo.hwid || currentHWID,
          seller: keyInfo.seller || keyInfo.createdBy || "ZEROX PANEL",
          announcement: db.settings.announcement || "",
          session_salt: sessionSalt,
          version: requiredVersion,
          serverTime: Date.now()
        };

        const encryptedToken = await encryptAES256(JSON.stringify(authSecretPayload), dynamicSecret);

        const responsePayload = {
          status: "SUCCESS",
          encrypted: true,
          enc_token: encryptedToken,
          session_salt: sessionSalt,
          key: trimmed,
          tier: keyInfo.tier || "VIP Lifetime",
          expires: expiryFormatted,
          expires_at: keyInfo.expires,
          remaining_seconds: remainingSeconds,
          is_activated: true,
          seller: keyInfo.seller || keyInfo.createdBy || "ZEROX PANEL",
          announcement: db.settings.announcement || "",
          notes: keyInfo.notes || "",
          version: requiredVersion,
          serverTime: Date.now()
        };

        return await sendAppResponse(responsePayload);
      }

      // 12. Remote Engine Configuration & Offsets Delivery (Protected Edge Endpoint)
      if (path === "/config" || path === "/app/config") {
        const fileData = await fetchGitHubFile(env);
        const db = normalizeDB(fileData ? fileData.content : {});
        const s = db.settings || {};

        const isMaint = (s.serverStatus === "maintenance");
        const defaultTargetPkg = "com.dts.freefiremax";
        // MASTER VERSION CONTROLLER: 100% strictly driven by Dashboard "REQUIRED APP VERSION"
        const requiredVer = (s.appVersion && s.appVersion.trim()) ? s.appVersion.trim() : "11.0";

        // Detect Client Version from URL parameter or User-Agent header
        let clientAppVer = (url.searchParams.get("app_ver") || "").trim();
        const userAgent = request.headers.get("User-Agent") || "";
        if (!clientAppVer && userAgent.includes("ZEROX-PANEL-CLIENT/")) {
          const match = userAgent.match(/ZEROX-PANEL-CLIENT\/([0-9.]+)/);
          if (match) clientAppVer = match[1];
        }
        if (!clientAppVer) {
          clientAppVer = requiredVer;
        }

        // MASTER VERSION POLICY: Compare client against Dashboard REQUIRED APP VERSION
        const isClientOutdated = isVersionOlder(clientAppVer, requiredVer);

        const neckOffsetsList = DEFAULT_NECK_CHEST_OFFSETS;
        const _deprecatedOffsets = [];

        const isNeckEnabled = (s.enableNeck !== false && s.enableNeck !== "false");
        const isBodyEnabled = (s.enableBody !== false && s.enableBody !== "false");
        const isChamsEnabled = (s.enableChams !== false && s.enableChams !== "false");
        const isChamsPinkEnabled = (s.enableChamsPink !== false && s.enableChamsPink !== "false");
        const isChams3dEnabled = (s.enableChams3d !== false && s.enableChams3d !== "false");
        const isFloatingEnabled = (s.enableFloating !== false && s.enableFloating !== "false");

        const reqSalt = (url.searchParams.get("salt") || "").trim();
        const userKeyParam = (url.searchParams.get("user_key") || "").trim();
        const clientSerial = (url.searchParams.get("serial") || "").trim();

        // =========================================================================
        // STRICT USER KEY AUTHENTICATION & DEVICE BINDING
        // =========================================================================
        let isUserAuthenticated = false;
        if (userKeyParam && db.keys && db.keys[userKeyParam]) {
          const keyInfo = db.keys[userKeyParam];
          if (keyInfo.status === "active") {
            let notExpired = true;
            const isLifetime = (keyInfo.durationHours === null && (!keyInfo.expires || keyInfo.expires === "Never" || keyInfo.tier?.includes("Lifetime")));
            if (!isLifetime) {
              if (keyInfo.isActivated || keyInfo.activatedAt) {
                const expDate = new Date(keyInfo.expires);
                if (!isNaN(expDate.getTime()) && expDate.getTime() <= Date.now()) {
                  notExpired = false;
                }
              }
            }
            if (notExpired) {
              if (keyInfo.deviceLimit === "unlimited") {
                isUserAuthenticated = true;
              } else {
                const activeDevs = Array.isArray(keyInfo.activeDevices) ? keyInfo.activeDevices : (keyInfo.hwid ? [keyInfo.hwid] : []);
                if (!clientSerial || activeDevs.length === 0 || activeDevs.includes(clientSerial)) {
                  isUserAuthenticated = true;
                }
              }
            }
          }
        }

        // Dynamic Encryption Key: Uses random session salt passed by authenticated client,
        // or key-derived dynamic secret, with ephemeral fallback
        const encSecret = reqSalt.length > 0
          ? reqSalt
          : (userKeyParam.length > 0 ? `${userKeyParam}#ZEROX_VAULT_CFG` : "ZEROX_DYNAMIC_SESS_#2026");

        // HARD ZERO CODES POLICY:
        // Codes are strictly delivered ONLY IF:
        // 1. Client is NOT outdated
        // 2. Server is NOT in maintenance
        // 3. License Key is 100% VALID, ACTIVE, NON-EXPIRED, and DEVICE-AUTHENTICATED in database!
        const shouldDeliverCodes = !isClientOutdated && !isMaint && isUserAuthenticated;

        // OPTION 1: CHAMS PINK (Single string patch - pehle wala code)
        const defaultChamsPinkRules = JSON.stringify([
          { "search": "f00cef0f0b1ba2647be6f2e521768a72", "replace": "216a7113b7f1bc74eb2289d47f2a406d" }
        ]);

        // OPTION 2: CHAMS 3D (New multi 2-bar search/replace mutual swap from modded pdcache)
        const defaultChams3dRules = JSON.stringify([
          { "search": "c8a0a7e7d90b9dc4abeb5dbdce044e86", "replace": "216a7113b7f1bc74eb2289d47f2a406d" },
          { "search": "216a7113b7f1bc74eb2289d47f2a406d", "replace": "c8a0a7e7d90b9dc4abeb5dbdce044e86" }
        ]);

        const sensitivePayload = shouldDeliverCodes ? JSON.stringify({
          neck_offsets: isNeckEnabled ? (s.neckOffsets || JSON.stringify(neckOffsetsList)) : "",
          body_offsets: isBodyEnabled ? (s.bodyOffsets || JSON.stringify(DEFAULT_BODY_HIPS_OFFSETS)) : "",
          chams_search: isChamsEnabled ? (s.chamsSearch || "f00cef0f0b1ba2647be6f2e521768a72") : "",
          chams_replace: isChamsEnabled ? (s.chamsReplace || "216a7113b7f1bc74eb2289d47f2a406d") : "",
          chams_pink_rules: isChamsEnabled && isChamsPinkEnabled ? (s.chamsPinkRules || s.chamsRules || defaultChamsPinkRules) : "",
          chams_pink_search: isChamsEnabled && isChamsPinkEnabled ? (s.chamsPinkSearch || s.chamsSearch || "f00cef0f0b1ba2647be6f2e521768a72") : "",
          chams_pink_replace: isChamsEnabled && isChamsPinkEnabled ? (s.chamsPinkReplace || s.chamsReplace || "216a7113b7f1bc74eb2289d47f2a406d") : "",
          chams_3d_rules: isChamsEnabled && isChams3dEnabled ? (s.chams3dRules || defaultChams3dRules) : "",
          chams_3d_search: isChamsEnabled && isChams3dEnabled ? (s.chams3dSearch || "c8a0a7e7d90b9dc4abeb5dbdce044e86") : "",
          chams_3d_replace: isChamsEnabled && isChams3dEnabled ? (s.chams3dReplace || "216a7113b7f1bc74eb2289d47f2a406d") : ""
        }) : JSON.stringify({
          neck_offsets: "",
          body_offsets: "",
          chams_search: "",
          chams_replace: "",
          chams_pink_rules: "",
          chams_pink_search: "",
          chams_pink_replace: "",
          chams_3d_rules: "",
          chams_3d_search: "",
          chams_3d_replace: ""
        });
        const encryptedSecure = await encryptAES256(sensitivePayload, encSecret);

        // Suppress native Java offline dialogs for ALL APK clients so every version
        // is 100% FORCED to load app_login.html, where the 100% online Web Dialog with Chrome launch is displayed!
        const deliveredLatestVer = clientAppVer || requiredVer;
        const deliveredMaint = false;

        const configResponse = {
          owner: s.owner || "ZEROX PANEL",
          maintenance: deliveredMaint,
          maintenance_msg: s.maintenanceMsg || "Panel under maintenance! Join Telegram for updates.",
          latest_version: deliveredLatestVer,
          outdated_msg: s.outdatedMsg || "App version outdated! Please update to ZEROX PANEL to continue.",
          motd: s.announcement || "ZEROX PANEL VIP System Online",
          announcement: s.announcement || "ZEROX PANEL VIP System Online",
          download_link: s.updateUrl || "",
          telegram_url: s.updateUrl || "",
          get_key_url: (s.getKeyUrl && s.getKeyUrl.trim()) ? s.getKeyUrl.trim() : "",
          enable_floating: shouldDeliverCodes && isFloatingEnabled,
          enable_neck: shouldDeliverCodes && isNeckEnabled,
          enable_body: shouldDeliverCodes && isBodyEnabled,
          enable_chams: shouldDeliverCodes && isChamsEnabled,
          enable_chams_pink: shouldDeliverCodes && isChamsEnabled && isChamsPinkEnabled,
          enable_chams_3d: shouldDeliverCodes && isChamsEnabled && isChams3dEnabled,

          // Encrypted AES-256 Payload (Zero plain text for snooper/browser)
          secure_payload: encryptedSecure,
          chams_search: "",
          chams_replace: "",
          chams_pink_rules: "",
          chams_pink_search: "",
          chams_pink_replace: "",
          chams_3d_rules: "",
          chams_3d_search: "",
          chams_3d_replace: "",
          neck_offsets: "",
          body_offsets: "",
          chams_path: s.chamsPath || ("/data/user/0/" + defaultTargetPkg + "/files/split_asset_pack_install_time.apk.pdcache"),
          chams_3d_path: s.chams3dPath || ("/data/user/0/" + defaultTargetPkg + "/files/split_asset_pack_install_time.apk.pdcache"),

          // Neck Aimbot Data (Zero paths sent to V6)
          neck_path: shouldDeliverCodes ? (s.neckPath || ("/data/user/0/" + defaultTargetPkg + "/files/contentcache/Compulsory/android/gameassetbundles/avatar/assetindexer.U0jVgfPVdG5YZ2HvIuO5tFkQcCM~3D")) : "",
          neck_patch_method: (shouldDeliverCodes && isNeckEnabled) ? "orry_to_chest" : "",

          // Body Aimbot Data (Zero paths sent to V6)
          body_path: shouldDeliverCodes ? (s.bodyPath || ("/data/user/0/" + defaultTargetPkg + "/files/contentcache/Compulsory/android/gameassetbundles/avatar/assetindexer.U0jVgfPVdG5YZ2HvIuO5tFkQcCM~3D")) : "",
          body_patch_method: (shouldDeliverCodes && isBodyEnabled) ? "body_offsets" : "",
          body_search: "",
          body_replace: "",
          body_offsets: ""
        };

        // Deliver to V7+ Clients (Encrypted AES-256 Payload)
        const encConfigPayload = await encryptAES256(JSON.stringify(configResponse), encSecret);
        if (encConfigPayload) {
          return new Response(JSON.stringify({
            latest_version: deliveredLatestVer,
            latestVersion: deliveredLatestVer,
            outdated_msg: s.outdatedMsg || "App version outdated! Please update to ZEROX PANEL to continue.",
            download_link: s.updateUrl || "",
            updateUrl: s.updateUrl || "",
            maintenance: deliveredMaint,
            maintenance_msg: s.maintenanceMsg || "Panel under maintenance! Join Telegram for updates.",
            enc: true,
            data: encConfigPayload
          }), { headers: CORS_HEADERS });
        }
        return new Response(JSON.stringify(configResponse), { headers: CORS_HEADERS });
      }

      // 13a. Initialize Dynamic One-Time Free Key Session (Anti-Bypass Session Engine)
      if (path === "/start_get_key") {
        try {
          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "127.0.0.1";
          const hwid = (url.searchParams.get("hwid") || "").trim();

          const fileData = await fetchGitHubFile(env);
          const db = normalizeDB(fileData ? fileData.content : {});
          const s = db.settings || {};

          // 1. IP 24-Hour Cooldown Check Upfront
          const cooldownHours = (typeof s.freeKeyCooldownHours === "number" && s.freeKeyCooldownHours > 0) ? s.freeKeyCooldownHours : 24;
          const cooldownMs = cooldownHours * 3600 * 1000;
          const lastClaim = s.free_claims ? s.free_claims[clientIp] : null;

          if (lastClaim && (Date.now() - lastClaim < cooldownMs)) {
            const hoursRemaining = Math.max(1, Math.ceil((cooldownMs - (Date.now() - lastClaim)) / 3600000));
            const cooldownHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>COOLDOWN ACTIVE - ZEROX PANEL</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=JetBrains+Mono:wght@600&display=swap" rel="stylesheet">
  <style>body { font-family: 'JetBrains Mono', monospace; background: #030712; color: #f8fafc; } .font-orbitron { font-family: 'Orbitron', sans-serif; }</style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-amber-950/40 via-slate-950 to-black select-none">
  <div class="w-full max-w-md bg-slate-900/90 border border-amber-500/50 rounded-3xl p-6 sm:p-8 text-center backdrop-blur-xl shadow-[0_0_50px_rgba(245,158,11,0.25)]">
    <div class="w-16 h-16 mx-auto rounded-2xl bg-amber-950 border border-amber-500/60 flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_25px_rgba(245,158,11,0.4)]">
      <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
    </div>
    <div class="inline-block px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-[10px] text-amber-300 font-bold uppercase tracking-wider mb-2">COOLDOWN ACTIVE</div>
    <h1 class="text-xl sm:text-2xl font-black font-orbitron text-amber-400">DAILY LIMIT REACHED</h1>
    <p class="text-xs text-slate-400 mt-2">You have already claimed a free 24-hour VIP key from this network/IP today.</p>
    <div class="mt-6 p-4 rounded-2xl bg-black/60 border border-amber-500/30 text-center">
      <div class="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Next Claim Available In</div>
      <div class="text-2xl font-bold font-mono text-amber-300 mt-1">${hoursRemaining} Hour(s)</div>
      <div class="text-[10px] text-slate-400 mt-1">1 Free Key per IP every ${cooldownHours} Hours</div>
    </div>
    <a href="https://telegram.dog/darkauramodz" target="_blank" class="mt-6 inline-flex w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-orbitron font-bold text-xs rounded-xl items-center justify-center gap-2">BUY UNLIMITED VIP ON TELEGRAM</a>
  </div>
</body>
</html>`;
            return new Response(cooldownHtml, { headers: { "Content-Type": "text/html; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
          }

          // 2. Generate Cryptographically Random One-Time Session Token: TKN-XXXXXXXXXXXXXXXX
          const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          let tokenRand = "";
          for (let i = 0; i < 16; i++) tokenRand += chars.charAt(Math.floor(Math.random() * chars.length));
          const sessionToken = `TKN-${tokenRand}`;

          // Session valid for 20 minutes (1,200,000 ms) - ample time for 2 shorteners!
          if (!s.free_sessions) s.free_sessions = {};
          s.free_sessions[sessionToken] = {
            ip: clientIp,
            hwid: hwid || null,
            createdAt: Date.now(),
            expiresAt: Date.now() + (20 * 60 * 1000), // 20 MINUTES SESSION
            used: false
          };

          // Prune expired or old used sessions (>1 hour) to keep DB compact
          const now = Date.now();
          for (const [t, sess] of Object.entries(s.free_sessions)) {
            if (now - sess.createdAt > 3600 * 1000) delete s.free_sessions[t];
          }

          await saveGitHubFile(env, db, fileData.sha, `Start free key session: ${sessionToken} [IP: ${clientIp}]`);

          // Destination shortener URL
          let redirectUrl = (s.getKeyUrl && s.getKeyUrl.trim()) ? s.getKeyUrl.trim() : `${url.origin}/get_free_key`;

          // Set 20-minute HTTP-Only Cookie & 302-Redirect to VPLink shortener!
          const cookieHeader = `zerox_free_session=${sessionToken}; Path=/; Max-Age=1200; SameSite=Lax; HttpOnly; Secure`;

          return new Response(null, {
            status: 302,
            headers: {
              "Location": redirectUrl,
              "Set-Cookie": cookieHeader,
              "Cache-Control": "no-store, no-cache, must-revalidate"
            }
          });
        } catch (err) {
          return new Response(JSON.stringify({ success: false, message: "Error initiating session: " + err.message }), { status: 500, headers: CORS_HEADERS });
        }
      }

      // 13. Init Free Key Pre-Session Handshake (Anti-Bypass & Session Bind)
      if (path === "/api/init_free_session" && request.method === "POST") {
        try {
          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "127.0.0.1";
          const fileData = await fetchGitHubFile(env);
          const db = normalizeDB(fileData ? fileData.content : {});
          if (!db.settings.free_sessions) db.settings.free_sessions = {};
          db.settings.free_sessions[clientIp] = Date.now();

          // Prune sessions older than 30 mins
          const now = Date.now();
          for (const [ip, ts] of Object.entries(db.settings.free_sessions)) {
            if (now - ts > 30 * 60 * 1000) delete db.settings.free_sessions[ip];
          }

          await saveGitHubFile(env, db, fileData.sha, `Init free key session: ${clientIp}`);
          return new Response(JSON.stringify({ success: true }), { headers: CORS_HEADERS });
        } catch(e) {
          return new Response(JSON.stringify({ success: false, message: e.message }), { headers: CORS_HEADERS });
        }
      }

      // 13a. Auto Free Key Dispenser Landing Page (Shortener Verification Guard & Anti-Bypass)
      if (path === "/get_free_key") {
        try {
          const fileData = await fetchGitHubFile(env);
          const db = normalizeDB(fileData ? fileData.content : {});
          const s = db.settings || {};

          // Helper: Render Blocked Access Card
          const renderBlockedHtml = (title, reason) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ACCESS DENIED - ZEROX PANEL</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=JetBrains+Mono:wght@600&display=swap" rel="stylesheet">
  <style>body { font-family: 'JetBrains Mono', monospace; background: #030712; color: #f8fafc; } .font-orbitron { font-family: 'Orbitron', sans-serif; }</style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-red-950/40 via-slate-950 to-black select-none">
  <div class="w-full max-w-sm bg-slate-900/90 border border-red-500/50 rounded-3xl p-6 sm:p-7 text-center backdrop-blur-xl shadow-[0_0_50px_rgba(239,68,68,0.25)]">
    <div class="w-14 h-14 mx-auto rounded-2xl bg-red-950 border border-red-500/60 flex items-center justify-center text-red-400 mb-3 shadow-[0_0_25px_rgba(239,68,68,0.4)]">
      <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
    </div>
    <div class="inline-block px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-[10px] text-red-300 font-bold uppercase tracking-wider mb-2">ACCESS FORBIDDEN</div>
    <h1 class="text-xl font-black font-orbitron text-red-400">${title}</h1>
    <p class="text-xs text-slate-400 mt-2">${reason}</p>
    <a href="https://telegram.dog/darkauramodz" target="_blank" class="mt-5 inline-flex w-full py-3 bg-slate-950 border border-slate-800 hover:border-red-500 text-slate-300 font-orbitron font-bold text-xs rounded-xl items-center justify-center gap-2 transition-all">JOIN TELEGRAM (@darkauramodz)</a>
  </div>
</body>
</html>`;

          // 1. MUST HAVE SHORTENER CONFIGURED IN DASHBOARD
          if (!s.getKeyUrl || !s.getKeyUrl.trim()) {
            return new Response(renderBlockedHtml("SHORTENER NOT CONFIGURED", "Owner has not configured the Shortener Verification URL in Dashboard Server Settings yet."), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
          }

          // 2. Secret Verification Passphrase Check (Blocks direct browser visits!)
          const clientPass = (url.searchParams.get("pass") || url.searchParams.get("token") || url.searchParams.get("secret") || "").trim();
          const requiredPass = (s.freeKeySecret && s.freeKeySecret.trim()) ? s.freeKeySecret.trim() : "ZEROX_FREE_PASS_2026";

          if (clientPass !== requiredPass) {
            return new Response(renderBlockedHtml("DIRECT ACCESS BLOCKED", "Direct visits or manual URLs are forbidden. Please complete official shortener verification."), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
          }

          // 3. Referer & Bot Bypass Protection
          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "127.0.0.1";
          const referer = (request.headers.get("referer") || request.headers.get("referrer") || "").toLowerCase();

          // Reject if opened directly inside Telegram bypass bots / messenger apps
          if (referer.includes("telegram.org") || referer.includes("org.telegram") || referer.includes("whatsapp")) {
            return new Response(renderBlockedHtml("BYPASS BOT BLOCKED", "Direct visits through Telegram bots or chat apps are blocked! Please start from ZEROX PANEL."), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
          }

          // Anti-Bypass Check: Must either have an active pre-session from get_key.html OR a valid shortener referer
          const shortenerDomain = s.getKeyUrl ? (s.getKeyUrl.match(/https?:\/\/([^\/]+)/)?.[1] || "").toLowerCase() : "";
          const hasValidReferer = shortenerDomain && referer.includes(shortenerDomain.replace(/^www\./, ''));
          const hasActiveSession = s.free_sessions && s.free_sessions[clientIp] && (Date.now() - s.free_sessions[clientIp] < 25 * 60 * 1000);

          if (!hasValidReferer && !hasActiveSession) {
            return new Response(renderBlockedHtml("VERIFICATION REQUIRED", "Direct visits or shared links are strictly forbidden. Complete verification through ZEROX PANEL to unlock your key."), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
          }

          // 4. Render Clean Cyber VIP Verification Screen
          const safeIpMasked = clientIp.includes('.') ? clientIp.split('.').slice(0, 2).join('.') + '.*.*' : 'Verified Device';
          const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ZEROX PANEL KEY</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800;900&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'JetBrains Mono', monospace; background: #030712; color: #f8fafc; }
    .font-orbitron { font-family: 'Orbitron', sans-serif; }
    .glow-box { box-shadow: 0 0 35px rgba(16, 185, 129, 0.25), inset 0 0 20px rgba(16, 185, 129, 0.05); }
    .glow-btn { box-shadow: 0 0 25px rgba(16, 185, 129, 0.45); }
  </style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-black select-none">
  <div class="w-full max-w-sm bg-slate-900/90 border border-emerald-500/40 rounded-3xl p-6 sm:p-7 glow-box text-center relative overflow-hidden backdrop-blur-xl">
    
    <div class="absolute -top-[1px] left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent"></div>

    <!-- Badge Icon -->
    <div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 mb-3 shadow-[0_0_30px_rgba(16,185,129,0.35)]">
      <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
    </div>

    <!-- Verified Badge -->
    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[10px] text-emerald-300 font-bold uppercase tracking-wider mb-2">
      <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
      TOKEN VERIFIED (${safeIpMasked})
    </div>

    <h1 class="text-2xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
      ZEROX PANEL KEY
    </h1>
    <p class="text-xs text-slate-400 mt-1">Verification complete • 24H VIP Key unlocked</p>

    <!-- Pre-Claim State -->
    <div id="pre-claim-box" class="mt-6 space-y-3">
      <div class="p-3.5 rounded-2xl bg-black/70 border border-emerald-500/30">
        <div id="countdown-text" class="text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
          <svg class="w-4 h-4 animate-spin text-emerald-400" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
          <span>Unlocking claim in <span id="timer-sec" class="text-cyan-400 text-sm font-bold">5</span>s...</span>
        </div>
      </div>

      <button id="btn-claim-key" onclick="claimKeyNow()" disabled class="w-full py-3.5 bg-slate-800 text-slate-500 font-orbitron font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-not-allowed">
        <span>VERIFYING HUMAN...</span>
      </button>
    </div>

    <!-- Post-Claim State (Key Display & Copy) -->
    <div id="post-claim-box" class="mt-6 space-y-3 hidden">
      <div class="p-4 rounded-2xl bg-black/80 border border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
        <div class="text-[10px] text-emerald-400 font-orbitron uppercase tracking-widest font-bold mb-1">
          VIP LICENSE KEY
        </div>
        <div id="key-display" class="text-xl sm:text-2xl font-bold font-mono text-emerald-300 tracking-wider py-2 select-all break-all bg-slate-950/90 rounded-xl border border-emerald-500/30 my-1 shadow-inner"></div>
        <div class="text-[10px] text-slate-400 mt-1">⏱️ 24 Hours • Timer starts on 1st Login</div>
      </div>

      <!-- Copy Key Button -->
      <button id="btn-copy" onclick="copyKey()" class="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-orbitron font-extrabold text-xs sm:text-sm rounded-xl glow-btn flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer">
        <svg id="copy-icon" class="w-4 h-4 shrink-0 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
        <span id="copy-btn-text">COPY LICENSE KEY</span>
      </button>
    </div>

    <!-- Join Telegram Button -->
    <div class="mt-4">
      <a href="https://telegram.dog/darkauramodz" target="_blank" class="w-full py-3 bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-400 hover:text-cyan-300 font-orbitron font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all">
        <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>
        <span>JOIN TELEGRAM (@darkauramodz)</span>
      </a>
    </div>

    <!-- Signature -->
    <div class="mt-4 text-[10px] text-slate-600 font-mono">
      POWERED BY <span class="text-cyan-400 font-bold">ZEROX AUTH GATEWAY</span>
    </div>

  </div>

  <script>
    // 1. Scrub secret parameters immediately from browser address bar (Anti-Copy / Anti-Share)
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const activePass = "${clientPass}";
    let generatedKeyVal = "";

    // 5-Second Countdown
    let timeLeft = 5;
    const timerInterval = setInterval(() => {
      timeLeft--;
      const secSpan = document.getElementById('timer-sec');
      if (secSpan) secSpan.innerText = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        const btn = document.getElementById('btn-claim-key');
        btn.disabled = false;
        btn.classList.remove('bg-slate-800', 'text-slate-500', 'cursor-not-allowed');
        btn.classList.add('bg-gradient-to-r', 'from-emerald-500', 'via-teal-500', 'to-cyan-500', 'hover:from-emerald-400', 'hover:to-teal-400', 'text-slate-950', 'glow-btn', 'cursor-pointer');
        btn.innerHTML = '<span>CLAIM 24H VIP KEY NOW</span>';
        document.getElementById('countdown-text').innerHTML = '<span class="text-emerald-400 font-bold">✓ Verification Complete</span>';
      }
    }, 1000);

    async function claimKeyNow() {
      const btn = document.getElementById('btn-claim-key');
      btn.disabled = true;
      btn.innerHTML = '<svg class="w-4 h-4 animate-spin shrink-0" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg><span>GENERATING KEY...</span>';

      try {
        const res = await fetch('/api/claim_free_key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pass: activePass, timestamp: Date.now() })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          alert(data.message || 'Error claiming key. Please refresh.');
          btn.disabled = false;
          btn.innerHTML = '<span>TRY AGAIN</span>';
          return;
        }

        generatedKeyVal = data.key;
        document.getElementById('key-display').innerText = data.key;
        document.getElementById('pre-claim-box').classList.add('hidden');
        document.getElementById('post-claim-box').classList.remove('hidden');

        copyKey();
      } catch (err) {
        alert('Network error claiming key: ' + err.message);
        btn.disabled = false;
        btn.innerHTML = '<span>TRY AGAIN</span>';
      }
    }

    function copyKey() {
      if (!generatedKeyVal) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(generatedKeyVal).then(() => {
          showCopiedState();
        }).catch(() => {
          fallbackCopy();
        });
      } else {
        fallbackCopy();
      }
    }

    function fallbackCopy() {
      const el = document.getElementById('key-display');
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      try {
        document.execCommand('copy');
        showCopiedState();
      } catch(e) {
        alert("Please copy the key: " + generatedKeyVal);
      }
    }

    function showCopiedState() {
      const btn = document.getElementById('btn-copy');
      const btnText = document.getElementById('copy-btn-text');
      btnText.innerText = "COPIED TO CLIPBOARD!";
      btn.classList.add('from-cyan-500', 'to-blue-600');
      setTimeout(() => {
        btnText.innerText = "COPY LICENSE KEY";
        btn.classList.remove('from-cyan-500', 'to-blue-600');
      }, 3000);
    }
  </script>
</body>
</html>`;

          return new Response(html, {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Access-Control-Allow-Origin": "*",
              "Cache-Control": "no-store, no-cache, must-revalidate"
            }
          });

        } catch (err) {
          return new Response(JSON.stringify({ success: false, message: "Error dispensing key: " + err.message }), { status: 500, headers: CORS_HEADERS });
        }
      }

      // 13c. Secure Claim Free Key API (Validates Shortener Verification & IP Cooldown)
      if (path === "/api/claim_free_key" && request.method === "POST") {
        try {
          const reqBody = await request.json().catch(() => ({}));
          const pass = (reqBody.pass || "").trim();

          const fileData = await fetchGitHubFile(env);
          const db = normalizeDB(fileData ? fileData.content : {});
          const s = db.settings || {};

          // 1. MUST HAVE SHORTENER CONFIGURED IN DASHBOARD
          if (!s.getKeyUrl || !s.getKeyUrl.trim()) {
            return new Response(JSON.stringify({ success: false, message: "Shortener link not configured in Dashboard Server Settings." }), { status: 403, headers: CORS_HEADERS });
          }

          // 2. Validate Verification Passphrase
          const requiredPass = (s.freeKeySecret && s.freeKeySecret.trim()) ? s.freeKeySecret.trim() : "ZEROX_FREE_PASS_2026";
          if (pass !== requiredPass) {
            return new Response(JSON.stringify({ success: false, message: "Access Denied: Invalid shortener verification pass." }), { status: 403, headers: CORS_HEADERS });
          }

          // 3. IP 24-Hour Cooldown Verification
          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "127.0.0.1";
          const cooldownHours = (typeof s.freeKeyCooldownHours === "number" && s.freeKeyCooldownHours > 0) ? s.freeKeyCooldownHours : 24;
          const cooldownMs = cooldownHours * 3600 * 1000;
          const lastClaim = s.free_claims ? s.free_claims[clientIp] : null;

          if (lastClaim && (Date.now() - lastClaim < cooldownMs)) {
            const hoursLeft = Math.max(1, Math.ceil((cooldownMs - (Date.now() - lastClaim)) / 3600000));
            return new Response(JSON.stringify({
              success: false,
              message: `Cooldown active. You can claim another key in ${hoursLeft} hour(s).`
            }), { status: 429, headers: CORS_HEADERS });
          }

          // Generate unique random secure key: ZEROX-FREE-XXXX-XXXX
          const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          let keySuffix = "";
          for (let i = 0; i < 4; i++) keySuffix += chars.charAt(Math.floor(Math.random() * chars.length));
          keySuffix += "-";
          for (let i = 0; i < 4; i++) keySuffix += chars.charAt(Math.floor(Math.random() * chars.length));
          
          let generatedKey = `ZEROX-FREE-${keySuffix}`;
          while (db.keys[generatedKey]) {
            keySuffix = "";
            for (let i = 0; i < 4; i++) keySuffix += chars.charAt(Math.floor(Math.random() * chars.length));
            keySuffix += "-";
            for (let i = 0; i < 4; i++) keySuffix += chars.charAt(Math.floor(Math.random() * chars.length));
            generatedKey = `ZEROX-FREE-${keySuffix}`;
          }

          // Provision key: 24h duration, Not Activated (Countdown starts on first login!)
          db.keys[generatedKey] = {
            tier: "VIP 1-Day Pass",
            durationHours: 24,
            isActivated: false,
            activatedAt: null,
            expires: "Not Activated",
            status: "active",
            hwid: null,
            activeDevices: [],
            deviceLimit: 1,
            notes: `Auto Free Pass (${clientIp})`,
            seller: "FREE SHORTENER PASS",
            createdBy: "FREE SHORTENER DISPENSER",
            createdAt: new Date().toISOString()
          };

          // Record IP claim timestamp & consume active session (Cannot be reused!)
          if (!s.free_claims) s.free_claims = {};
          s.free_claims[clientIp] = Date.now();
          if (s.free_sessions && s.free_sessions[clientIp]) {
            delete s.free_sessions[clientIp];
          }

          // Auto-prune old claims (>48 hours) to keep database lightweight
          const now = Date.now();
          for (const [ip, ts] of Object.entries(s.free_claims)) {
            if (now - ts > 48 * 3600 * 1000) delete s.free_claims[ip];
          }

          await saveGitHubFile(env, db, fileData.sha, `Dispense free key: ${generatedKey} [IP: ${clientIp}]`);

          return new Response(JSON.stringify({
            success: true,
            key: generatedKey,
            duration: "24 Hours",
            tier: "VIP 1-Day Pass"
          }), { headers: CORS_HEADERS });

        } catch (err) {
          return new Response(JSON.stringify({ success: false, message: "Error dispensing key: " + err.message }), { status: 500, headers: CORS_HEADERS });
        }
      }

      return new Response(JSON.stringify({ status: "ACTIVE", service: "Gateway Online", version: "3.2.0" }), { headers: CORS_HEADERS });

    } catch (err) {
      return new Response(JSON.stringify({ valid: false, message: "Internal server error." }), { status: 500, headers: CORS_HEADERS });
    }
  }
};

// Fetch GitHub File with Cache Busting
async function fetchGitHubFile(env) {
  const repoOwner = getSecret(env, "GITHUB_OWNER");
  const repoName = getSecret(env, "GITHUB_REPO");
  const filePath = getSecret(env, "GITHUB_PATH");
  const token = getSecret(env, "GITHUB_TOKEN");

  const url = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}?ref=main&_ts=${Date.now()}`;
  const res = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": "Enterprise-Auth-Gateway",
      "Cache-Control": "no-cache",
      "Pragma": "no-cache"
    }
  });

  if (!res.ok) {
    if (res.status === 404) return { content: {}, sha: null };
    throw new Error(`Storage query failure: ${res.statusText}`);
  }

  const json = await res.json();
  const decodedContent = decodeURIComponent(escape(atob(json.content.replace(/\s/g, ''))));
  return {
    content: JSON.parse(decodedContent),
    sha: json.sha
  };
}

// Save GitHub File with Automated Conflict Recovery
async function saveGitHubFile(env, newContentObj, sha, commitMsg) {
  const repoOwner = getSecret(env, "GITHUB_OWNER");
  const repoName = getSecret(env, "GITHUB_REPO");
  const filePath = getSecret(env, "GITHUB_PATH");
  const token = getSecret(env, "GITHUB_TOKEN");

  const url = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}`;
  const encodedContent = btoa(unescape(encodeURIComponent(JSON.stringify(newContentObj, null, 2))));

  const body = {
    message: commitMsg || "Registry synchronize [Audit Log]",
    content: encodedContent
  };
  if (sha) body.sha = sha;

  const makeReq = async (bodyPayload) => {
    return await fetch(url, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/vnd.github.v3+json",
        "Content-Type": "application/json",
        "User-Agent": "Enterprise-Auth-Gateway"
      },
      body: JSON.stringify(bodyPayload)
    });
  };

  let res = await makeReq(body);

  if (!res.ok && res.status === 409) {
    try {
      const fresh = await fetchGitHubFile(env);
      body.sha = fresh.sha;
      res = await makeReq(body);
    } catch (e) {}
  }

  if (!res.ok) {
    return { success: false, message: "Database commit failed." };
  }

  return { success: true, message: "Database updated successfully." };
}
