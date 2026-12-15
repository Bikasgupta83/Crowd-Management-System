import { useCallback, useEffect, useRef, useState } from "react";
import { DashboardContext } from "./dashboardHooks";
import { useAuth } from "./authHooks";
import { getAllSites, getSiteById } from "../services/siteService";
import { connectSocket, disconnectSocket } from "../services/socketService";
import { DATASET_LATEST_DATE } from "../utils/dateUtils";

function extractSiteList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.sites)) return data.sites;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function extractOccupancyNumber(payload) {
  if (typeof payload === "number" && Number.isFinite(payload)) {
    return payload;
  }
  if (!payload || typeof payload !== "object") return null;

  const candidate =
    payload.siteOccupancy ??
    payload.totalOccupancy ??
    payload.liveOccupancy ??
    payload.occupancy ??
    payload.currentOccupancy ??
    payload.count ??
    payload.total;

  if (typeof candidate === "number" && Number.isFinite(candidate)) {
    return candidate;
  }

  if (Array.isArray(payload.zones)) {
    return payload.zones.reduce(
      (sum, z) => sum + Number(z.occupancy ?? z.count ?? 0),
      0
    );
  }

  return null;
}

export function DashboardProvider({ children }) {
  const { token } = useAuth();

  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [selectedSiteDetails, setSelectedSiteDetails] = useState(null);
  const [sitesLoading, setSitesLoading] = useState(false);
  const [sitesError, setSitesError] = useState("");

  const [datePreset, setDatePreset] = useState("dataset");
  const [customDate, setCustomDate] = useState(DATASET_LATEST_DATE);

  const [socketConnected, setSocketConnected] = useState(false);
  const [liveOccupancyBySite, setLiveOccupancyBySite] = useState({});
  const [liveZonesBySite, setLiveZonesBySite] = useState({});
  const [liveHistoryBySite, setLiveHistoryBySite] = useState({});
  const [liveEvents, setLiveEvents] = useState([]);
  const [unreadAlertCount, setUnreadAlertCount] = useState(0);

  const selectedSiteIdRef = useRef(selectedSiteId);
  useEffect(() => {
    selectedSiteIdRef.current = selectedSiteId;
  }, [selectedSiteId]);


  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const loadSites = async () => {
      setSitesLoading(true);
      setSitesError("");

      try {
        const data = await getAllSites();
        if (cancelled) return;

        const list = extractSiteList(data);
        setSites(list);
        if (list.length > 0) {
          setSelectedSiteId((prev) =>
            prev && list.some((s) => s.siteId === prev) ? prev : list[0].siteId
          );
        }
      } catch (err) {
        if (cancelled) return;
        setSitesError(
          err.response?.data?.errorMessage ||
            err.message ||
            "Failed to load sites."
        );
      } finally {
        if (!cancelled) {
          setSitesLoading(false);
        }
      }
    };

    loadSites();

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (!token || !selectedSiteId) {
      return;
    }

    let cancelled = false;

    getSiteById(selectedSiteId)
      .then((details) => {
        if (!cancelled) {
          setSelectedSiteDetails(details);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error(
            "Failed to fetch site details:",
            err.response?.status ?? "network_error"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, selectedSiteId]);

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      return;
    }

    const socket = connectSocket(token);
    if (!socket) return;

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);

    const onAnyEvent = (eventName, payload) => {
      const data =
        payload && typeof payload === "object" ? payload : { value: payload };
      const eventSiteId =
        data.siteId || selectedSiteIdRef.current || "global";
      const normalizedName = String(eventName || "").toLowerCase();
      const occupancyVal = extractOccupancyNumber(data);
      const zoneKey = data.zoneId || data.zoneName || data.zone || data.floor;
      const isAlertLike =
        normalizedName.includes("alert") ||
        Boolean(data.action) ||
        Boolean(data.severity);

      const isOccupancyLike =
        occupancyVal !== null &&
        (normalizedName.includes("occupancy") || !isAlertLike);

      if (isOccupancyLike) {
        const timestamp = data.timestamp || Date.now();
        const timeLabel = new Date(timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        const hasSiteTotal =
          data.siteOccupancy != null ||
          data.totalOccupancy != null ||
          Array.isArray(data.zones) ||
          !zoneKey;

        if (zoneKey) {
          setLiveZonesBySite((prev) => {
            const siteZones = {
              ...(prev[eventSiteId] || {}),
              [zoneKey]: {
                zoneId: data.zoneId || zoneKey,
                zoneName: data.zoneName || data.zone || data.floor || zoneKey,
                occupancy: occupancyVal,
                updatedAt: timestamp,
              },
            };

            if (!hasSiteTotal) {
              const summed = Object.values(siteZones).reduce(
                (acc, z) => acc + Number(z.occupancy || 0),
                0
              );
              setLiveOccupancyBySite((occPrev) => ({
                ...occPrev,
                [eventSiteId]: summed,
              }));
              setLiveHistoryBySite((histPrev) => ({
                ...histPrev,
                [eventSiteId]: [
                  ...(histPrev[eventSiteId] || []).slice(-23),
                  { label: timeLabel, occupancy: summed },
                ],
              }));
            }

            return { ...prev, [eventSiteId]: siteZones };
          });
        }

        if (hasSiteTotal) {
          setLiveOccupancyBySite((prev) => ({
            ...prev,
            [eventSiteId]: occupancyVal,
          }));
          setLiveHistoryBySite((prev) => ({
            ...prev,
            [eventSiteId]: [
              ...(prev[eventSiteId] || []).slice(-23),
              { label: timeLabel, occupancy: occupancyVal },
            ],
          }));
        }
      }

      if (isAlertLike || occupancyVal === null) {
        setLiveEvents((prev) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            eventName,
            action: data.action || data.type || data.eventType || null,
            zone: data.zoneName || data.zone || data.floor || data.zoneId || null,
            siteId: data.siteId || null,
            siteName: data.siteName || null,
            severity: data.severity || null,
            personName: data.personName || null,
            receivedAt: data.timestamp || Date.now(),
          },
          ...prev.slice(0, 49),
        ]);
        setUnreadAlertCount((count) => count + 1);
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.onAny(onAnyEvent);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.offAny(onAnyEvent);
    };
  }, [token]);

  const clearLiveEvents = useCallback(() => {
    setLiveEvents([]);
    setUnreadAlertCount(0);
  }, []);

  const markAlertsRead = useCallback(() => {
    setUnreadAlertCount(0);
  }, []);

  const selectedSite =
    (selectedSiteDetails?.siteId === selectedSiteId
      ? selectedSiteDetails
      : null) ||
    sites.find((site) => site.siteId === selectedSiteId) ||
    null;

  const liveOccupancy =
    liveOccupancyBySite[selectedSiteId] ??
    liveOccupancyBySite.global ??
    null;

  const liveZoneOccupancies = Object.values(
    liveZonesBySite[selectedSiteId] || {}
  );

  const liveOccupancyHistory =
    liveHistoryBySite[selectedSiteId] ??
    liveHistoryBySite.global ??
    [];

  return (
    <DashboardContext.Provider
      value={{
        sites,
        selectedSiteId,
        setSelectedSiteId,
        selectedSite,
        sitesLoading,
        sitesError,
        datePreset,
        setDatePreset,
        customDate,
        setCustomDate,
        socketConnected: Boolean(token) && socketConnected,
        liveOccupancy,
        liveZoneOccupancies,
        liveOccupancyHistory,
        liveEvents,
        unreadAlertCount,
        markAlertsRead,
        clearLiveEvents,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
