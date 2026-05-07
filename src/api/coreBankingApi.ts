import axios from "axios";

const coreBankingApi = axios.create({
  baseURL: "https://localhost:7012/api",
});

coreBankingApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default coreBankingApi;