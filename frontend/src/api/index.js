const BASE = "/api";

async function req(method, path, body, token) {
  const sep = path.includes("?") ? "&" : "?";
  const url = token ? `${BASE}${path}${sep}token=${token}` : `${BASE}${path}`;
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body && method !== "GET" && method !== "DELETE") opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.detail || "Request failed"); }
  return res.json();
}

export const apiLogin = (email, password) => req("POST", "/auth/login", { email, password });
export const apiRegister = (data) => req("POST", "/auth/register", data);

export const apiGetItems = (token, filters = {}) => {
  const params = new URLSearchParams({ token, ...filters }).toString();
  return fetch(`/api/wardrobe/items?${params}`).then(r => r.json());
};
export const apiAddItem = (token, data) => req("POST", "/wardrobe/items", data, token);
export const apiUpdateItem = (token, id, data) => req("PUT", `/wardrobe/items/${id}`, data, token);
export const apiDeleteItem = (token, id) => req("DELETE", `/wardrobe/items/${id}`, null, token);
export const apiToggleFavorite = (token, id) => req("PATCH", `/wardrobe/items/${id}/favorite`, null, token);
export const apiToggleLaundry = (token, id) => req("PATCH", `/wardrobe/items/${id}/laundry`, null, token);
export const apiGetCategories = () => req("GET", "/wardrobe/categories");

export const apiUploadImage = async (token, file) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`/api/wardrobe/upload-image?token=${token}`, { method: "POST", body: formData });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
};

export const apiGetOutfits = (token) => fetch(`/api/outfits/?token=${token}`).then(r => r.json());
export const apiCreateOutfit = (token, data) => req("POST", "/outfits/", data, token);
export const apiDeleteOutfit = (token, id) => req("DELETE", `/outfits/${id}`, null, token);

export const apiAIChat = (token, message, weatherTemp, weatherCondition, history = []) =>
  req("POST", "/outfits/ai-chat", {
    message, weather_temp: weatherTemp || null,
    weather_condition: weatherCondition || null, history
  }, token);

// --- NEW: SMART PACKING API FUNCTION ---
export const apiPackMyBag = (token, destination, days) => 
  req("POST", "/outfits/pack-my-bag", { destination, days: parseInt(days) }, token);

export const apiGetWeather = (city) => req("GET", `/weather/${encodeURIComponent(city)}`);