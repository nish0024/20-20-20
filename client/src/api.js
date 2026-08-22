// API Base URL from environment variable
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5050').replace(/\/$/, '');

export async function fetchOverview(userId = 'default_user') {
  const res = await fetch(`${API_URL}/api/stats/overview?userId=${userId}`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export async function fetchForest(userId = 'default_user', limit = 90) {
  const res = await fetch(`${API_URL}/api/stats/forest?userId=${userId}&limit=${limit}`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export async function fetchWeekly(userId = 'default_user', days = 7) {
  const res = await fetch(`${API_URL}/api/stats/weekly?userId=${userId}&days=${days}`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export async function recordBreakSession(data) {
  const res = await fetch(`${API_URL}/api/breaks/record`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export async function sendHeartbeat(minutes = 1, userId = 'default_user') {
  const res = await fetch(`${API_URL}/api/work/heartbeat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ minutes, userId }),
  });
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export async function seedDemo(userId = 'default_user') {
  const res = await fetch(`${API_URL}/api/stats/seed-demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}
