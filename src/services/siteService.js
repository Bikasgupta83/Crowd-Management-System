
import api from "./api";

export const getAllSites = async () => {
  const response = await api.get("/api/sites");
  return response.data;
};

export const getSiteById = async (siteId) => {
  const response = await api.get(
    `/api/sites/${encodeURIComponent(siteId)}`
  );

  return response.data;
};
