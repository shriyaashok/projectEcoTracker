import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

export const postLog = async (userId, type, payload) => {
  const res = await api.post("/api/log", { userId, type, payload });
  return res.data;
};

export const calcCO2 = async (userId, type, payload) => {
  const res = await api.post("/api/calc", { userId, type, payload });
  return res.data;
};

export const getAnalytics = async (userId) => {
  const res = await api.get(`/api/analytics?userId=${userId}`);
  return res.data;
};

export const resetAllData = async (userId) => {
  const res = await api.delete(`/api/reset/${userId}`);
  return res.data;
};

export default api;
