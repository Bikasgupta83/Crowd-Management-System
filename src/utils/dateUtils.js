const DAY_MS = 24 * 60 * 60 * 1000;
export const DATASET_LATEST_DATE = "2026-10-30";

function getUtcDayBounds(year, monthIndex, day) {
  const fromUtc = Date.UTC(year, monthIndex, day, 0, 0, 0, 0);
  const toUtc = Date.UTC(year, monthIndex, day, 23, 59, 59, 999);
  return { fromUtc, toUtc };
}

function parseIsoDateBounds(isoDate) {
  const parts = String(isoDate || "").split("-").map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return getUtcDayBounds(parts[0], parts[1] - 1, parts[2]);
  }
  return null;
}

export const getUtcRangeForPreset = (preset = "dataset", customDate = "") => {
  if (preset === "dataset") {
    return parseIsoDateBounds(DATASET_LATEST_DATE);
  }

  if (preset === "custom") {
    const parsed = parseIsoDateBounds(customDate);
    if (parsed) return parsed;
  }

  const now = new Date();
  const { fromUtc: todayStart, toUtc: todayEnd } = getUtcDayBounds(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  if (preset === "yesterday") {
    return {
      fromUtc: todayStart - DAY_MS,
      toUtc: todayEnd - DAY_MS,
    };
  }

  if (preset === "last7days") {
    return {
      fromUtc: todayStart - 6 * DAY_MS,
      toUtc: todayEnd,
    };
  }

  return {
    fromUtc: todayStart,
    toUtc: todayEnd,
  };
};

export const getTodayUtcRange = () => getUtcRangeForPreset("today");

export const formatDwellTime = (minutes) => {
  if (minutes == null || !Number.isFinite(Number(minutes))) {
    return "--";
  }

  const totalSeconds = Math.round(Number(minutes) * 60);

  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}hr ${String(mins).padStart(2, "0")}min`;
  }

  return `${String(mins).padStart(2, "0")}min ${String(seconds).padStart(2, "0")}sec`;
};

export const formatLocalTime = (timestamp) => {
  if (timestamp == null) return "--";

  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

export const formatBucketLabel = (bucket, index, includeDate = false) => {
  if (!bucket || typeof bucket !== "object") {
    return `${index}:00`;
  }

  const rawLabel =
    bucket.local ||
    bucket.hourLabel ||
    bucket.label ||
    bucket.hour ||
    bucket.time;

  if (typeof rawLabel === "string" && rawLabel.trim()) {
    const match = rawLabel.match(/^(\d{2}\/\d{2})\/\d{4}\s+(\d{2}:\d{2})/);
    if (match) {
      return includeDate ? `${match[1]} ${match[2]}` : match[2];
    }
    return rawLabel;
  }

  const epoch = bucket.utc ?? bucket.timestamp ?? bucket.bucketUtc;
  if (typeof epoch === "number" && Number.isFinite(epoch)) {
    return new Date(epoch).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (typeof rawLabel === "number") {
    return `${String(rawLabel).padStart(2, "0")}:00`;
  }

  return `${index}:00`;
};
