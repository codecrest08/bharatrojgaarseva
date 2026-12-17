"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, Eye, RotateCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Analytics = {
  metrics: {
    totalViews: number;
    todayViews: number;
    yesterdayViews: number;
    last7DaysViews: number;
    last30DaysViews: number;
    whatsappViews: number;
    facebookViews: number;
    googleViews: number;
    directViews: number;
    uniqueVisitors: number;
  };
  daily: { label: string; count: number }[];
  weekly: { label: string; count: number }[];
  monthly: { label: string; count: number }[];
  sources: { source: string; label: string; count: number }[];
};

const metricCards = [
  { key: "totalViews", label: "Total page views", detail: "All recorded visits", icon: Eye },
  { key: "todayViews", label: "Today's views", detail: "India Standard Time", icon: Eye },
  { key: "yesterdayViews", label: "Yesterday's views", detail: "India Standard Time", icon: Eye },
  { key: "last7DaysViews", label: "Last 7 days", detail: "Including today", icon: Eye },
  { key: "last30DaysViews", label: "Last 30 days", detail: "Including today", icon: Eye },
  { key: "whatsappViews", label: "WhatsApp", detail: "Last 30 days", icon: Eye },
  { key: "facebookViews", label: "Facebook", detail: "Last 30 days", icon: Eye },
  { key: "googleViews", label: "Google", detail: "Last 30 days", icon: Eye },
  { key: "directViews", label: "Direct traffic", detail: "Last 30 days", icon: Eye },
  { key: "uniqueVisitors", label: "Unique visitors", detail: "Last 30 days", icon: Users },
] as const;

function numberFormat(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function ChartCard({
  title,
  data,
  type,
}: {
  title: string;
  data: { label: string; count: number }[];
  type: "line" | "bar";
}) {
  const Chart = type === "line" ? LineChart : BarChart;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-72 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
              minTickGap={18}
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={36} />
            <Tooltip />
            {type === "line" ? (
              <Line
                type="monotone"
                dataKey="count"
                name="Page views"
                stroke="#ea580c"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ) : (
              <Bar dataKey="count" name="Page views" fill="#ea580c" radius={[5, 5, 0, 0]} />
            )}
          </Chart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function EnquiryPageAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loadedKey, setLoadedKey] = useState(-1);
  const [error, setError] = useState<{ key: number; message: string } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const loading = loadedKey !== refreshKey;
  const currentError = error?.key === refreshKey ? error.message : "";

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/enquiry-page-views", {
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        const result = (await response.json()) as Analytics & { error?: string };
        if (!response.ok) {
          throw new Error(result.error || "Analytics could not be loaded.");
        }
        setAnalytics(result);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;
        setError({
          key: refreshKey,
          message:
            loadError instanceof Error
              ? loadError.message
              : "Analytics could not be loaded.",
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(refreshKey);
      });

    return () => controller.abort();
  }, [refreshKey]);

  return (
    <section id="enquiry-page-analytics" className="mt-8 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">Enquiry page analytics</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real visits to /enquiry, with traffic sources and campaign tags.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRefreshKey((key) => key + 1)}
          disabled={loading}
        >
          <RotateCw className="mr-2 size-4" />
          Refresh
        </Button>
      </div>

      {currentError ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-5 sm:flex-row sm:items-center">
            <AlertCircle className="size-5 shrink-0 text-red-600" />
            <p className="min-w-0 flex-1 text-sm text-red-700">{currentError}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRefreshKey((key) => key + 1)}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.key}>
              <CardContent className="flex items-start gap-3 p-4">
                <span className="rounded-lg bg-orange-50 p-2 text-orange-700">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                  {loading || !analytics ? (
                    <div className="mt-2 h-7 w-16 animate-pulse rounded bg-muted" />
                  ) : (
                    <p className="mt-1 text-2xl font-bold">
                      {numberFormat(analytics.metrics[metric.key])}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-muted-foreground">{metric.detail}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {analytics ? (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard title="Daily page views · last 30 days" data={analytics.daily} type="line" />
            <ChartCard title="Weekly traffic · last 12 weeks" data={analytics.weekly} type="bar" />
            <ChartCard title="Monthly traffic · last 12 months" data={analytics.monthly} type="bar" />
            <Card>
              <CardHeader>
                <CardTitle>Traffic sources · last 30 days</CardTitle>
              </CardHeader>
              <CardContent className="h-72 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.sources} layout="vertical" margin={{ left: 12 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={82}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Page views"
                      fill="#15803d"
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <p className="text-xs text-muted-foreground">
            Unique visitors are estimated with a first-party, 30-day visitor cookie. Source metrics
            and the source chart cover the last 30 days.
          </p>
        </>
      ) : null}
    </section>
  );
}
