
const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5001" : "")
).replace(/\/+$/, "");

export async function apiRequest(path, options = {}) {
  if (!API_URL) {
    throw new Error("Server configuration is missing.");
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch (error) {
    if (error.name === "AbortError") throw error;

    throw new Error(
      "Unable to connect to the server. Please try again shortly."
    );
  }

  const data = await response.json().catch(() => null);

  if (response.status === 429) {
    throw new Error(
      data?.message ||
        "Too many requests. Please try again later."
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        `Request failed with status ${response.status}.`
    );
  }

  if (!data) {
    throw new Error("The server returned an unexpected response.");
  }

  return data;
}
