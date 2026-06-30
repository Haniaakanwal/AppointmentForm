

const FM_DB = "TailoringDB";
const SESSION_KEY = "fm_session"; 
const SESSION_TTL_MS = 14 * 60 * 1000; 

class FmApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = "FmApiError";
    this.code = code;     
    this.status = status; 
  }
}

function getCachedSession() {
  try {
    const cached = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (cached && cached.expiresAt > Date.now()) return cached.token;
  } catch {
    // corrupted cache, ignore and re-login
  }
  return null;
}

function setCachedSession(token) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ token, expiresAt: Date.now() + SESSION_TTL_MS })
  );
}

function clearCachedSession() {
  localStorage.removeItem(SESSION_KEY);
}

async function login() {

  const fmUser = "DapiWeb";
  const fmPass = "DapiWeb";

  const res = await fetch(`/fmapi/v1/databases/${FM_DB}/sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + btoa(`${fmUser}:${fmPass}`),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    const msg = data?.messages?.[0]?.message || "FileMaker login failed";
    const code = data?.messages?.[0]?.code;
    throw new FmApiError(msg, code, res.status);
  }

  const token = data.response.token;
  setCachedSession(token);
  return token;
}

async function getToken() {
  return getCachedSession() || (await login());
}

async function fmRequest(path, { method = "GET", body } = {}, _retried = false) {
  const token = await getToken();

  const res = await fetch(`/fmapi/v1/databases/${FM_DB}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  const code = data?.messages?.[0]?.code;

  // 401 from FileMaker means "no records found" — not a real error, let callers handle it
  if (code === "401") {
    return { response: { data: [] }, messages: data.messages };
  }

  if (!res.ok) {
    // Session expired mid-flight — clear cache and retry once with a fresh login
    if (code === "952" && !_retried) {
      clearCachedSession();
      return fmRequest(path, { method, body }, true);
    }
    const fmMessage = data?.messages?.[0]?.message || "FileMaker request failed";
    console.error("FileMaker error detail:", { code, fmMessage, path, body, raw: data });
    throw new FmApiError(`[FM ${code}] ${fmMessage}`, code, res.status);
  }

  return data;
}

export const tailoringApi = {
  fmRequest,
  clearCachedSession,
  FmApiError,
};