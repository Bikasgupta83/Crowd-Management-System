import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, MapPin } from "lucide-react";
import { useDashboard } from "../../context/dashboardHooks";
import { formatLocalTime } from "../../utils/dateUtils";

export default function Header() {
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    selectedSite,
    sitesLoading,
    socketConnected,
    liveEvents,
    unreadAlertCount,
    markAlertsRead,
    clearLiveEvents,
  } = useDashboard();

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [siteOnlyAlerts, setSiteOnlyAlerts] = useState(false);
  const alertsContainerRef = useRef(null);

  useEffect(() => {
    if (!alertsOpen) return;

    const handleOutsideClick = (event) => {
      if (
        alertsContainerRef.current &&
        !alertsContainerRef.current.contains(event.target)
      ) {
        setAlertsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setAlertsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [alertsOpen]);

  const siteNameById = useMemo(() => {
    const map = {};
    for (const s of sites) {
      map[s.siteId] = s.name;
    }
    return map;
  }, [sites]);

  const visibleEvents = useMemo(() => {
    if (!siteOnlyAlerts || !selectedSiteId) return liveEvents;
    return liveEvents.filter(
      (ev) => !ev.siteId || ev.siteId === selectedSiteId
    );
  }, [liveEvents, siteOnlyAlerts, selectedSiteId]);

  const handleToggleAlerts = () => {
    setAlertsOpen((prev) => {
      const next = !prev;
      if (next) {
        markAlertsRead();
      }
      return next;
    });
  };

  return (
    <header className="relative flex min-h-[58px] flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-2">
      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <h2 className="text-base font-medium text-gray-800">
          Crowd Solutions
        </h2>

        <div className="hidden h-6 w-px bg-gray-300 sm:block" />

        <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700">
          <MapPin size={16} className="shrink-0 text-[#009b91]" />

          <select
            aria-label="Select site"
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            disabled={sitesLoading || sites.length === 0}
            className="bg-transparent text-sm text-gray-800 outline-none disabled:opacity-60"
          >
            {sites.length === 0 ? (
              <option value="">
                {sitesLoading ? "Loading sites..." : "No sites found"}
              </option>
            ) : (
              sites.map((site) => (
                <option key={site.siteId} value={site.siteId}>
                  {site.name}
                  {site.city ? ` (${site.city})` : ""}
                </option>
              ))
            )}
          </select>
        </div>

        {selectedSite?.zones?.length > 0 && (
          <span className="hidden text-xs text-gray-500 xl:inline">
            {selectedSite.zones.length} zones · {selectedSite.timezone || "UTC"}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="relative" ref={alertsContainerRef}>
          <button
            type="button"
            onClick={handleToggleAlerts}
            className="relative rounded-full p-2 text-gray-700 hover:bg-gray-100"
            aria-label="Notifications"
            aria-expanded={alertsOpen}
            aria-haspopup="true"
          >
            <Bell size={20} />
            {unreadAlertCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {unreadAlertCount > 99 ? "99+" : unreadAlertCount}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-11 z-30 w-80 rounded-lg border border-gray-200 bg-white p-3 shadow-lg sm:w-96">
              <div className="mb-2 flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      socketConnected ? "bg-emerald-500" : "bg-gray-300"
                    }`}
                  />
                  <span className="text-xs font-semibold text-gray-800">
                    Alerts &amp; Activity ({visibleEvents.length})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSiteOnlyAlerts((prev) => !prev)}
                    className="text-[11px] font-medium text-gray-600 hover:text-[#009b91]"
                  >
                    {siteOnlyAlerts ? "Show All Sites" : "Current Site"}
                  </button>

                  {liveEvents.length > 0 && (
                    <button
                      type="button"
                      onClick={clearLiveEvents}
                      className="text-xs text-[#009b91] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {visibleEvents.length === 0 ? (
                <p className="py-5 text-center text-xs text-gray-400">
                  {socketConnected
                    ? "Connected to Socket.IO. Waiting for zone entry/exit alerts..."
                    : "Socket.IO disconnected. Alerts will appear here when connected."}
                </p>
              ) : (
                <ul className="max-h-72 space-y-2 overflow-y-auto text-xs">
                  {visibleEvents.map((ev) => {
                    const sev = (ev.severity || "").toLowerCase();
                    const sevClass =
                      sev === "high" || sev === "critical"
                        ? "bg-red-100 text-red-700"
                        : sev === "medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700";

                    const actionNormalized = (ev.action || "").toLowerCase();
                    const actionClass =
                      actionNormalized === "exit"
                        ? "bg-slate-200 text-slate-700"
                        : "bg-teal-100 text-teal-800";

                    const resolvedSite =
                      ev.siteName ||
                      (ev.siteId ? siteNameById[ev.siteId] || ev.siteId : null);

                    return (
                      <li
                        key={ev.id}
                        className="rounded-md border border-gray-100 bg-gray-50 px-2.5 py-2 text-gray-700"
                      >
                        <div className="flex items-center justify-between gap-2 font-medium text-gray-900">
                          <div className="flex items-center gap-1.5 truncate">
                            {ev.action ? (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${actionClass}`}
                              >
                                {ev.action}
                              </span>
                            ) : (
                              <span className="truncate">{ev.eventName}</span>
                            )}
                            {ev.personName && (
                              <span className="truncate text-gray-800">
                                {ev.personName}
                              </span>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {ev.severity && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${sevClass}`}
                              >
                                {ev.severity}
                              </span>
                            )}
                            <span className="text-[11px] text-gray-400">
                              {formatLocalTime(ev.receivedAt)}
                            </span>
                          </div>
                        </div>

                        <p className="mt-1 truncate text-[11px] text-gray-500">
                          {[ev.zone, resolvedSite].filter(Boolean).join(" · ") ||
                            "Zone movement event"}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
          B
        </div>
      </div>
    </header>
  );
}
