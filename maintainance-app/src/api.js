// src/api.js
// ─────────────────────────────────────────────────────────────────────────────
// All fetch() calls live here. Components never call fetch() directly.
// CRA requires env vars to start with REACT_APP_
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";
const TOKEN_KEY = "it_tracker_token";

// ── Token helpers ─────────────────────────────────────────────────────────────
export const saveToken  = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getToken   = ()      => localStorage.getItem(TOKEN_KEY);
export const clearToken = ()      => localStorage.removeItem(TOKEN_KEY);

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(method, path, body = null) {
  const headers = { "Content-Type": "application/json" };

  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.error || (data.errors ? data.errors.join(", ") : `Request failed: ${res.status}`);
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  signup:     (name, email, password) => request("POST",  "/api/v1/auth/signup",           { name, email, password }),
  login:      (email, password)       => request("POST",  "/api/v1/auth/login",            { email, password }),
  me:         ()                      => request("GET",   "/api/v1/auth/me"),
  updateName: (name)                  => request("PATCH", "/api/v1/auth/me",               { name }),
  getUsers:   ()                      => request("GET",   "/api/v1/auth/users"),
  setRole:    (id, role)              => request("PATCH", `/api/v1/auth/users/${id}/role`, { role }),
};

// ── Records ───────────────────────────────────────────────────────────────────
export const recordsApi = {
  getAll:  ()         => request("GET",    "/api/v1/records").then(records => records.map(toCamelCase)),
  create:  (data)     => request("POST",   "/api/v1/records",       toSnakeCase(data)).then(toCamelCase),
  update:  (id, data) => request("PUT",    `/api/v1/records/${id}`, toSnakeCase(data)).then(toCamelCase),
  remove:  (id)       => request("DELETE", `/api/v1/records/${id}`),
  stats:   ()         => request("GET",    "/api/v1/records/stats"),
};

// ── Checklist ─────────────────────────────────────────────────────────────────
export const checklistApi = {
  get:   ()      => request("GET",   "/api/v1/checklist"),
  save:  (items) => request("PATCH", "/api/v1/checklist",       { items }),
  reset: ()      => request("POST",  "/api/v1/checklist/reset"),
};

// ── Helper: convert camelCase form fields → snake_case for Rails ──────────────
function toSnakeCase(data) {
  return {
    date:          data.date         || null,
    serial_number: data.serialNumber || null,
    equipment_id:  data.equipmentId  || null,
    issue:         data.issue,
    status:        data.status,
    priority:      data.priority,
    assigned_to:   data.assignedTo   || null,
    fixed:         data.fixed,
    comment:       data.comment      || null,
  };
}

// ── Helper: convert snake_case Rails response → camelCase for React ───────────
function toCamelCase(record) {
  return {
    id:           record.id,
    date:         record.date,
    serialNumber: record.serial_number,
    equipmentId:  record.equipment_id,
    issue:        record.issue,
    status:       record.status,
    priority:     record.priority,
    assignedTo:   record.assigned_to,
    fixed:        record.fixed,
    comment:      record.comment,
    createdAt:    record.created_at,
    closedAt:     record.closed_at,
    userId:       record.user_id,
  };
}