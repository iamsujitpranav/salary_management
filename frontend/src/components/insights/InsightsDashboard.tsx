"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Users, AlertCircle } from "lucide-react";
import { salaryApi } from "@/lib/api/client";
import type {
  CountryMetrics,
  JobTitleCountryMetrics,
  OverviewPayload,
} from "@/types/salary";
import { KpiStrip } from "./KpiStrip";
import { CountryBreakdownTable } from "./CountryBreakdownTable";
import { JobTitleBenchmark } from "./JobTitleBenchmark";
import { DistributionAndDepartments } from "./DistributionAndDepartments";

export function InsightsDashboard() {
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [countries, setCountries] = useState<CountryMetrics[]>([]);
  const [allJobTitles, setAllJobTitles] = useState<string[]>([]);

  const [lookupCountry, setLookupCountry] = useState<string>("");
  const [lookupJobTitle, setLookupJobTitle] = useState<string>("");
  const [benchmark, setBenchmark] = useState<JobTitleCountryMetrics | null>(null);
  const [countryJobTitles, setCountryJobTitles] = useState<JobTitleCountryMetrics[]>([]);

  const [loadingOverview, setLoadingOverview] = useState<boolean>(true);
  const [loadingBenchmark, setLoadingBenchmark] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitialData = useCallback(async (countryFilter: string) => {
    setLoadingOverview(true);
    setError(null);
    try {
      const [overviewRes, countriesRes, filtersRes] = await Promise.all([
        salaryApi.getInsightsOverview(countryFilter || undefined),
        salaryApi.getCountryInsights(),
        salaryApi.getFilterOptions(),
      ]);

      setOverview(overviewRes.data);
      setCountries(countriesRes.data);
      setAllJobTitles(filtersRes.data.job_titles);

      setLookupCountry((prev) => {
        if (countryFilter) return countryFilter;
        if (prev && filtersRes.data.countries.includes(prev)) return prev;
        return filtersRes.data.countries[0] ?? "";
      });
      setLookupJobTitle((prev) => {
        if (prev && filtersRes.data.job_titles.includes(prev)) return prev;
        return filtersRes.data.job_titles[0] ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load salary insights from the API.",
      );
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [overviewRes, countriesRes, filtersRes] = await Promise.all([
          salaryApi.getInsightsOverview(selectedCountry || undefined),
          salaryApi.getCountryInsights(),
          salaryApi.getFilterOptions(),
        ]);

        if (cancelled) return;
        setOverview(overviewRes.data);
        setCountries(countriesRes.data);
        setAllJobTitles(filtersRes.data.job_titles);
        setError(null);

        setLookupCountry((prev) => {
          if (selectedCountry) return selectedCountry;
          if (prev && filtersRes.data.countries.includes(prev)) return prev;
          return filtersRes.data.countries[0] ?? "";
        });
        setLookupJobTitle((prev) => {
          if (prev && filtersRes.data.job_titles.includes(prev)) return prev;
          return filtersRes.data.job_titles[0] ?? "";
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load salary insights from the API.",
          );
        }
      } finally {
        if (!cancelled) setLoadingOverview(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [selectedCountry]);

  useEffect(() => {
    if (!lookupCountry) return;

    let cancelled = false;
    async function loadLookup() {
      setLoadingBenchmark(true);
      try {
        const [rolesRes, singleRes] = await Promise.all([
          salaryApi.getCountryJobTitles(lookupCountry),
          lookupJobTitle
            ? salaryApi.getJobTitleInCountry(lookupCountry, lookupJobTitle)
            : Promise.resolve({ data: null }),
        ]);

        if (!cancelled) {
          setCountryJobTitles(rolesRes.data);
          setBenchmark(singleRes.data);
        }
      } catch {
        if (!cancelled) {
          setCountryJobTitles([]);
          setBenchmark(null);
        }
      } finally {
        if (!cancelled) setLoadingBenchmark(false);
      }
    }

    void loadLookup();
    return () => {
      cancelled = true;
    };
  }, [lookupCountry, lookupJobTitle]);

  const countryNames = countries.map((c) => c.country);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Salary Insights
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time compensation benchmarks across countries, job titles, and departments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter dashboard by country"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Countries</option>
            {countryNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void loadInitialData(selectedCountry)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loadingOverview ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <Link
            href="/employees"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
          >
            <Users className="h-4 w-4" />
            Manage Employees
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loadingOverview && !overview ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : (
        overview && (
          <>
            <KpiStrip summary={overview.summary} />

            <JobTitleBenchmark
              countries={countryNames}
              jobTitles={allJobTitles}
              selectedCountry={lookupCountry}
              selectedJobTitle={lookupJobTitle}
              onCountryChange={setLookupCountry}
              onJobTitleChange={setLookupJobTitle}
              benchmark={benchmark}
              countryJobTitles={countryJobTitles}
              loading={loadingBenchmark}
            />

            <CountryBreakdownTable
              countries={countries}
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
            />

            <DistributionAndDepartments
              distribution={overview.distribution}
              departments={overview.departments}
              employmentTypes={overview.employment_types}
              countryLabel={selectedCountry || "All Countries"}
            />
          </>
        )
      )}
    </div>
  );
}
