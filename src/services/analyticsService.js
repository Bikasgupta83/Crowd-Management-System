import api from "./api";

export const getFootfall = async (payload, config = {}) => {
  const response = await api.post("/api/analytics/footfall", payload, config);

  return response.data;
};

export const getAverageDwell = async (payload, config = {}) => {
  const response = await api.post("/api/analytics/dwell", payload, config);

  return response.data;
};

export const getOccupancy = async (payload, config = {}) => {
  const response = await api.post("/api/analytics/occupancy", payload, config);

  return response.data;
};

export const getDemographics = async (payload, config = {}) => {
  const response = await api.post(
    "/api/analytics/demographics",
    payload,
    config
  );

  return response.data;
};

export const getEntryExitRecords = async (payload, config = {}) => {
  const response = await api.post(
    "/api/analytics/entry-exit",
    payload,
    config
  );

  return response.data;
};
