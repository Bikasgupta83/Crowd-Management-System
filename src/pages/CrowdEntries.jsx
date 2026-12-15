import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Search } from "lucide-react";

import { useDashboard } from "../context/dashboardHooks";
import { getEntryExitRecords } from "../services/analyticsService";
import {
  formatDwellTime,
  formatLocalTime,
  getUtcRangeForPreset,
} from "../utils/dateUtils";

const columns = [
  "Visitor Name",
  "Gender",
  "Entry Time",
  "Exit Time",
  "Dwell Time",
];

export default function CrowdEntries() {
  const {
    selectedSiteId,
    selectedSite,
    datePreset,
    setDatePreset,
    customDate,
    setCustomDate,
  } = useDashboard();

  const [pageState, setPageState] = useState({
    siteId: "",
    preset: "dataset",
    customDate: "",
    page: 1,
  });
  const [pageSize, setPageSize] = useState(50);
  const [searchQuery, setSearchQuery] = useState("");

  const [records, setRecords] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pageNumber =
    pageState.siteId === selectedSiteId &&
    pageState.preset === datePreset &&
    pageState.customDate === customDate
      ? pageState.page
      : 1;

  const setPageNumber = (next) => {
    setPageState((prev) => {
      const current =
        prev.siteId === selectedSiteId &&
        prev.preset === datePreset &&
        prev.customDate === customDate
          ? prev.page
          : 1;
      const resolved = typeof next === "function" ? next(current) : next;
      return {
        siteId: selectedSiteId,
        preset: datePreset,
        customDate,
        page: resolved,
      };
    });
  };

  useEffect(() => {
    if (!selectedSiteId) return;

    const controller = new AbortController();
    const { fromUtc, toUtc } = getUtcRangeForPreset(datePreset, customDate);

    const fetchRecords = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getEntryExitRecords(
          {
            siteId: selectedSiteId,
            fromUtc,
            toUtc,
            pageSize,
            pageNumber,
          },
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        setRecords(Array.isArray(data?.records) ? data.records : []);
        setTotalRecords(Number(data?.totalRecords ?? 0));
        setTotalPages(Number(data?.totalPages ?? 0));
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError"
        ) {
          return;
        }
        setError(
          err.response?.data?.errorMessage ||
            err.response?.data?.message ||
            "Failed to load entry-exit records."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRecords();

    return () => {
      controller.abort();
    };
  }, [selectedSiteId, datePreset, customDate, pageNumber, pageSize]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return records;

    return records.filter((rec) =>
      [rec.personName, rec.personId, rec.gender, rec.zoneName, rec.severity]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [records, searchQuery]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-800">Crowd Entries</h1>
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
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="rounded-lg bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-gray-800">
            Visitor Entry &amp; Exit Records
          </h2>

          <div className="flex items-center gap-2 rounded-md border border-gray-200 px-3">
            <Search size={17} className="text-gray-400" />

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search visitors..."
              className="h-9 w-52 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-4 py-4 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-12 text-center text-gray-400"
                  >
                    Loading visitor records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-12 text-center text-gray-400"
                  >
                    No visitor records found for this selection.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, idx) => (
                  <tr
                    key={`${rec.personId || "p"}-${rec.entryUtc || idx}-${idx}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-3.5 font-medium text-gray-900">
                      <div>{rec.personName || "--"}</div>
                    </td>

                    <td className="px-4 py-3.5 capitalize text-gray-700">
                      {rec.gender || rec.sex || "--"}
                    </td>

                    <td className="px-4 py-3.5 text-gray-700">
                      {rec.entryLocal || formatLocalTime(rec.entryUtc)}
                    </td>

                    <td className="px-4 py-3.5 text-gray-700">
                      {rec.exitLocal || rec.exitUtc ? (
                        rec.exitLocal || formatLocalTime(rec.exitUtc)
                      ) : (
                        <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                          Still Inside
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-gray-700">
                      {formatDwellTime(rec.dwellMinutes)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 text-sm text-gray-500">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing {filteredRecords.length} of {totalRecords} total records
            </span>

            <label className="flex items-center gap-1.5 text-xs text-gray-600">
              <span>Rows:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPageNumber(1);
                }}
                className="rounded border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPageNumber(1)}
              disabled={loading || pageNumber <= 1}
              className="rounded border border-gray-200 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              First
            </button>

            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={loading || pageNumber <= 1}
              className="flex items-center gap-1 rounded border border-gray-200 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Prev
            </button>

            <span>
              Page {totalPages > 0 ? pageNumber : 0} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPageNumber((p) => p + 1)}
              disabled={loading || totalPages === 0 || pageNumber >= totalPages}
              className="flex items-center gap-1 rounded border border-gray-200 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>

            <button
              type="button"
              onClick={() => setPageNumber(totalPages)}
              disabled={loading || totalPages === 0 || pageNumber >= totalPages}
              className="rounded border border-gray-200 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Last
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
