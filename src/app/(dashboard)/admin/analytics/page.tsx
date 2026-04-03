"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { Users, BookOpen, DollarSign, TrendingUp, GraduationCap, Award } from "lucide-react";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/analytics?range=${range}`);
        if (res.ok) setStats(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [range]);

  const metrics = [
    { title: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "text-blue-600 bg-blue-100" },
    { title: "Total Courses", value: stats?.totalCourses || 0, icon: BookOpen, color: "text-green-600 bg-green-100" },
    { title: "Total Enrollments", value: stats?.totalEnrollments || 0, icon: GraduationCap, color: "text-purple-600 bg-purple-100" },
    { title: "Total Revenue", value: formatPrice(stats?.totalRevenue || 0), icon: DollarSign, color: "text-orange-600 bg-orange-100" },
    { title: "Certificates Issued", value: stats?.totalCertificates || 0, icon: Award, color: "text-yellow-600 bg-yellow-100" },
    { title: "Completion Rate", value: `${stats?.completionRate || 0}%`, icon: TrendingUp, color: "text-cyan-600 bg-cyan-100" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Platform Analytics</h1>
          <p className="text-gray-500">Insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          {[{ label: "7 Days", value: "7d" }, { label: "30 Days", value: "30d" }, { label: "All Time", value: "all" }].map((r) => (
            <Button key={r.value} variant={range === r.value ? "default" : "outline"} size="sm" onClick={() => setRange(r.value)}>
              {r.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <Card key={m.title}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className={cn("p-3 rounded-full", m.color)}>
                <m.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{m.title}</p>
                <p className="text-2xl font-bold">{loading ? "..." : m.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>User Growth</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-48">
              {[25, 40, 35, 60, 50, 75, 65, 80, 70, 90, 85, 95].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all" style={{ height: `${h}%` }} />
                  <span className="text-[10px] text-gray-500">
                    {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Popular Categories</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Programming", count: 45, pct: 90 },
                { name: "Data Science", count: 32, pct: 64 },
                { name: "Business", count: 28, pct: 56 },
                { name: "Design", count: 20, pct: 40 },
                { name: "Marketing", count: 15, pct: 30 },
              ].map((cat) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>{cat.name}</span>
                    <span className="text-gray-500">{cat.count} courses</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${cat.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
