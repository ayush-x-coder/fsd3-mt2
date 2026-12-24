const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

const REGISTRATIONS_URL = `${API_BASE_URL}/registrations`;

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

export const getRegistrations = async ({ eventId = '' } = {}) => {
  const params = new URLSearchParams();
  if (eventId) params.append('eventId', eventId);

  const query = params.toString();
  const url = query ? `${REGISTRATIONS_URL}?${query}` : REGISTRATIONS_URL;

  const response = await fetch(url);
  const result = await parseResponse(response);
  return result?.data ?? [];
};

export const registerStudent = async (registrationData) => {
  const response = await fetch(REGISTRATIONS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registrationData),
  });
  return parseResponse(response);
};
