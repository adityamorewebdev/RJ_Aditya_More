import CryptoJS from "crypto-js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const APP_KEY = import.meta.env.VITE_APP_KEY || "";
const APP_HMAC_SECRET = import.meta.env.VITE_APP_HMAC_SECRET || "";

const getToken = () => localStorage.getItem("auth_token");

const generateSignature = (method, path, body, timestamp) => {
  const bodyHash = CryptoJS.SHA256(JSON.stringify(body || {})).toString();
  const message = `${timestamp}:${method.toUpperCase()}:${path}:${bodyHash}`;
  return CryptoJS.HmacSHA256(message, APP_HMAC_SECRET).toString();
};

const buildHeaders = (method, path, body) => {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = generateSignature(method, path, body, timestamp);
  const headers = {
    "Content-Type": "application/json",
    "X-App-Key": APP_KEY,
    "X-Timestamp": timestamp,
    "X-Signature": signature,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || "Request failed";
    const error = new Error(message);
    error.data = data;
    throw error;
  }
  return data;
};

const apiPost = async (path, body) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: buildHeaders("POST", path, body),
    body: JSON.stringify(body || {}),
  });
  return handleResponse(response);
};

const apiGet = async (path) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: "GET",
    headers: buildHeaders("GET", path, {}),
  });
  return handleResponse(response);
};

export { apiPost, apiGet, generateSignature };