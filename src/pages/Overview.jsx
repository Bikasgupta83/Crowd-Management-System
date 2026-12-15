import { useEffect, useMemo, useState } from "react";
import { CalendarDays, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

import { useDashboard } from "../context/dashboardHooks";
import {
  getFootfall,
  getAverageDwell,
  getOccupancy,
  getDemographics,
} from "../services/analyticsService";
import {
  formatBucketLabel,
  formatDwellTime,
  getUtcRangeForPreset,
} from "../utils/dateUtils";

const GENDER_COLORS = ["#009b91", "#6366f1"];

function extractBuckets(data, keys) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  for (const key of keys) {
    if (Array.isArray(data[key])) {
      return data[key];
    }
  }

  return [];
}

function normalizeOccupancyBuckets(rawData, includeDate = false) {
  const list = extractBuckets(rawData, [
    "buckets",
    "occupancy",
    "data",
    "series",
  ]);

  return list.map((item, idx) => ({
    label: formatBucketLabel(item, idx, includeDate),
    occupancy: Number(
      item.avg ??
        item.average ??
        item.avgOccupancy ??
        item.occupancy ??
        item.count ??
        item.value ??
        0
    ),
  }));
}

function normalizeDemographicsBuckets(rawData, includeDate = false) {
  const list = extractBuckets(rawData, [
    "buckets",
    "demographics",
    "data",
    "series",
  ]);

  return list.map((item, idx) => ({
    label: formatBucketLabel(item, idx, includeDate),
    male: Number(item.male ?? item.maleCount ?? item.M ?? 0),
    female: Number(item.female ?? item.femaleCount ?? item.F ?? 0),
  }));
}

function getLatestOccupancyValue(buckets) {
  if (buckets.length === 0) return null;
  for (let i = buckets.length - 1; i >= 0; i -= 1) {
    if (buckets[i].occupancy > 0) {
      return Math.round(buckets[i].occupancy);
    }
  }
  return Math.round(buckets[buckets.length - 1].occupancy);
}

function getComparisonMeta(
  currentVal,
  previousVal,
  periodLabel = "previous day"
) {
  if (
    currentVal == null ||
    previousVal == null ||
    !Number.isFinite(Number(currentVal)) ||
    !Number.isFinite(Number(previousVal))
  ) {
    return { text: null, positive: true };
  }

  const curr = Number(currentVal);
  const prev = Number(previousVal);

  if (prev === 0) {
    return {
      text: curr > 0 ? `Up from 0 ${periodLabel}` : `Same as ${periodLabel}`,
      positive: curr >= 0,
    };
  }

  const pct = Math.round(((curr - prev) / prev) * 100);
  if (pct === 0) {
    return { text: `0% change vs ${periodLabel}`, positive: true };
  }

  const absPct = Math.abs(pct);
  return {
    text:
      pct > 0
        ? `${absPct}% More than ${periodLabel}`
        : `${absPct}% Less than ${periodLabel}`,
    positive: pct > 0,
  };
}

const StatCard = ({ title, value, subtitle, positive = true }) => {
  return (
    <div className="min-w-0 flex-1 border-b border-gray-100 bg-white p-5 sm:border-b-0 sm:border-r last:border-r-0">
      <h3 className="text-sm font-medium text-gray-700">{title}</h3>

      <p className="mt-2 text-2xl font-semibold text-gray-900">
        {value ?? "--"}
      </p>

      <div className="mt-3 flex items-center gap-2">
        {positive ? (
          <TrendingUp size={15} className="text-teal-600" />
        ) : (
          <TrendingDown size={15} className="text-red-600" />
        )}

        <span className="text-xs text-gray-500">
          {subtitle || "Updated from analytics API"}
        </span>
      </div>
    </div>
  );
};

export default function Overview() {
  const {
    selectedSiteId,
    selectedSite,
    sitesError,
    datePreset,
    setDatePreset,
    customDate,
    setCustomDate,
    liveOccupancy,
    liveZoneOccupancies,
    liveOccupancyHistory,
    socketConnected,
  } = useDashboard();

  const [reloadTick, setReloadTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [footfallData, setFootfallData] = useState(null);
  const [prevFootfallData, setPrevFootfallData] = useState(null);
  const [dwellData, setDwellData] = useState(null);
  const [prevDwellData, setPrevDwellData] = useState(null);
  const [occupancyBuckets, setOccupancyBuckets] = useState([]);
  const [prevOccupancyBuckets, setPrevOccupancyBuckets] = useState([]);
  const [demographicsBuckets, setDemographicsBuckets] = useState([]);

  useEffect(() => {
    if (!selectedSiteId) return;

    const controller = new AbortController();
    const requestConfig = { signal: controller.signal };
    const includeDate = datePreset === "last7days";

    const { fromUtc, toUtc } = getUtcRangeForPreset(datePreset, customDate);
    const spanMs = toUtc - fromUtc + 1;
    const payload = { siteId: selectedSiteId, fromUtc, toUtc };
    const prevPayload = {
      siteId: selectedSiteId,
      fromUtc: fromUtc - spanMs,
      toUtc: toUtc - spanMs,
    };

    const isCanceled = (reason) =>
      controller.signal.aborted ||
      reason?.code === "ERR_CANCELED" ||
      reason?.name === "CanceledError";

    const fetchOverviewAnalytics = async () => {
      setLoading(true);
      setError("");
      setFootfallData(null);
      setPrevFootfallData(null);
      setDwellData(null);
      setPrevDwellData(null);
      setOccupancyBuckets([]);
      setPrevOccupancyBuckets([]);
      setDemographicsBuckets([]);

      const failures = [];
      let firstErr = null;

      const recordFailure = (name, reason) => {
        if (isCanceled(reason)) return;
        failures.push(name);
        if (!firstErr) firstErr = reason;
      };

      await Promise.all([
        getFootfall(payload, requestConfig)
          .then((res) => {
            if (!controller.signal.aborted) setFootfallData(res);
          })
          .catch((err) => recordFailure("footfall", err)),
        getAverageDwell(payload, requestConfig)
          .then((res) => {
            if (!controller.signal.aborted) setDwellData(res);
          })
          .catch((err) => recordFailure("dwell", err)),
        getOccupancy(payload, requestConfig)
          .then((res) => {
            if (!controller.signal.aborted) {
              setOccupancyBuckets(normalizeOccupancyBuckets(res, includeDate));
            }
          })
          .catch((err) => recordFailure("occupancy", err)),
        getDemographics(payload, requestConfig)
          .then((res) => {
            if (!controller.signal.aborted) {
              setDemographicsBuckets(
                normalizeDemographicsBuckets(res, includeDate)
              );
            }
          })
          .catch((err) => recordFailure("demographics", err)),
      ]);

      if (controller.signal.aborted) return;

      if (failures.length > 0) {
        const detail = firstErr?.response?.status
          ? ` (HTTP ${firstErr.response.status})`
          : firstErr?.message
            ? ` (${firstErr.message})`
            : "";

        setError(`Failed to load ${failures.join(", ")} analytics${detail}.`);
      }

      setLoading(false);

      const [prevFootfallRes, prevDwellRes, prevOccupancyRes] =
        await Promise.allSettled([
          getFootfall(prevPayload, requestConfig),
          getAverageDwell(prevPayload, requestConfig),
          getOccupancy(prevPayload, requestConfig),
        ]);

      if (controller.signal.aborted) return;

      setPrevFootfallData(
        prevFootfallRes.status === "fulfilled" ? prevFootfallRes.value : null
      );
      setPrevDwellData(
        prevDwellRes.status === "fulfilled" ? prevDwellRes.value : null
      );
      setPrevOccupancyBuckets(
        prevOccupancyRes.status === "fulfilled"
          ? normalizeOccupancyBuckets(prevOccupancyRes.value, includeDate)
          : []
      );
    };

    fetchOverviewAnalytics();

    return () => {
      controller.abort();
    };
  }, [selectedSiteId, datePreset, customDate, reloadTick]);

  const latestBucketOccupancy = getLatestOccupancyValue(occupancyBuckets);
  const prevLatestBucketOccupancy = getLatestOccupancyValue(prevOccupancyBuckets);

  const displayedLiveOccupancy = liveOccupancy ?? latestBucketOccupancy;

  const comparisonLabel =
    datePreset === "today" ? "yesterday" : "previous day";

  const occupancyComparison = getComparisonMeta(
    displayedLiveOccupancy,
    prevLatestBucketOccupancy,
    comparisonLabel
  );
  const footfallComparison = getComparisonMeta(
    footfallData?.footfall,
    prevFootfallData?.footfall,
    comparisonLabel
  );
  const dwellComparison = getComparisonMeta(
    dwellData?.avgDwellMinutes,
    prevDwellData?.avgDwellMinutes,
    comparisonLabel
  );

  const displayedOccupancyChartData = useMemo(() => {
    if (liveOccupancyHistory.length === 0) return occupancyBuckets;
    const hasHistoricalValues = occupancyBuckets.some((b) => b.occupancy > 0);
    if (!hasHistoricalValues) return liveOccupancyHistory;
    return [...occupancyBuckets, ...liveOccupancyHistory];
  }, [occupancyBuckets, liveOccupancyHistory]);

  const genderTotals = useMemo(() => {
    const raw = demographicsBuckets.reduce(
      (acc, bucket) => ({
        male: acc.male + bucket.male,
        female: acc.female + bucket.female,
      }),
      { male: 0, female: 0 }
    );
    return {
      male: Math.round(raw.male),
      female: Math.round(raw.female),
    };
  }, [demographicsBuckets]);

  const pieData = useMemo(() => {
    const total = genderTotals.male + genderTotals.female;
    if (total === 0) return [];
    const malePct = Math.round((genderTotals.male / total) * 100);
    const femalePct = 100 - malePct;
    return [
      { name: `Male (${malePct}%)`, value: genderTotals.male },
      { name: `Female (${femalePct}%)`, value: genderTotals.female },
    ];
  }, [genderTotals]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-800">Overview</h1>
          {selectedSite && (
            <p className="text-xs text-gray-500">
              {selectedSite.name} ({selectedSite.siteId})
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700">
            <CalendarDays size={16} className="text-gray-500" />
            <select
              aria-label="Select date range"
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value)}
              className="bg-transparent text-sm outline-none"
            >
              <option value="dataset">Latest Dataset (30 Oct 2026)</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7days">Last 7 Days</option>
              <option value="custom">Custom Date</option>
            </select>
          </div>

          {datePreset === "custom" && (
            <input
              type="date"
              aria-label="Pick custom UTC date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-[#009b91]"
            />
          )}

          <button
            type="button"
            onClick={() => setReloadTick((prev) => prev + 1)}
            disabled={loading || !selectedSiteId}
            className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {(sitesError || error) && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {sitesError || error}
        </div>
      )}

      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-800">
          Occupancy
        </h2>

        <div className="grid overflow-hidden rounded-md bg-white shadow-sm md:grid-cols-3">
          <StatCard
            title="Live Occupancy"
            value={displayedLiveOccupancy}
            subtitle={
              occupancyComparison.text ||
              (socketConnected
                ? "Streaming via Socket.IO"
                : "Latest hourly occupancy bucket")
            }
            positive={occupancyComparison.positive}
          />

          <StatCard
            title="Today's Footfall"
            value={footfallData?.footfall?.toLocaleString()}
            subtitle={
              footfallComparison.text || 'Total "entry" events in range'
            }
            positive={footfallComparison.positive}
          />

          <StatCard
            title="Avg Dwell Time"
            value={
              dwellData ? formatDwellTime(dwellData.avgDwellMinutes) : null
            }
            subtitle={
              dwellComparison.text ||
              (dwellData?.dwellRecords != null
                ? `${dwellData.dwellRecords} dwell records`
                : "No dwell records yet")
            }
            positive={dwellComparison.positive}
          />
        </div>
      </section>

      <section className="rounded-md bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-800">
            Overall Occupancy
          </h3>

          {liveZoneOccupancies.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {liveZoneOccupancies.map((z) => (
                <span
                  key={z.zoneId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800"
                >
                  <span>{z.zoneName}:</span>
                  <span className="font-semibold">{z.occupancy}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {displayedOccupancyChartData.length === 0 ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <p className="text-sm text-gray-400">
              {loading
                ? "Loading occupancy analytics..."
                : "No occupancy buckets returned for this range."}
            </p>
          </div>
        ) : (
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayedOccupancyChartData}>
                <defs>
                  <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#009b91" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#009b91" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#009b91"
                  strokeWidth={2}
                  fill="url(#occFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-800">
          Demographics
        </h2>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[295px_minmax(0,1fr)]">
          <div className="rounded-md bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-gray-800">
              Chart of Demographics
            </h3>

            {pieData.length === 0 ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <p className="text-sm text-gray-400">
                  {loading
                    ? "Loading demographics..."
                    : "No demographic totals available."}
                </p>
              </div>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={GENDER_COLORS[idx % GENDER_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-md bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-gray-800">
              Demographics Analysis
            </h3>

            {demographicsBuckets.length === 0 ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <p className="text-sm text-gray-400">
                  {loading
                    ? "Loading demographics trend..."
                    : "No hourly demographic buckets returned."}
                </p>
              </div>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demographicsBuckets}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="male"
                      name="Male"
                      fill="#009b91"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="female"
                      name="Female"
                      fill="#6366f1"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
