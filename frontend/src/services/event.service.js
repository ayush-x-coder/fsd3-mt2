const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

const EVENTS_URL = `${API_BASE_URL}/events`;

const parseResponse = async (response) => {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
  }

  return payload;
};

export const getEvents = async ({ search = '', category = '' } = {}) => {
  const params = new URLSearchParams();
  if (search.trim()) params.append('search', search.trim());
  if (category && category !== 'All') params.append('category', category);

  const query = params.toString();
  const url = query ? `${EVENTS_URL}?${query}` : EVENTS_URL;

  const response = await fetch(url);
  const result = await parseResponse(response);
  return result?.data ?? [];
};

export const createEvent = async (eventData) => {
  const response = await fetch(EVENTS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(eventData),
  });
  return parseResponse(response);
};

export const deleteEvent = async (eventId) => {
  const response = await fetch(`${EVENTS_URL}/${eventId}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
};
