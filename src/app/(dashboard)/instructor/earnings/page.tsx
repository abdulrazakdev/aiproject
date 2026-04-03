"use client";

import { useState } from "react";
import {
  DollarSign,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";

const summaryCards = [
  {
    title: "Total Earnings",
    value: 24563,
    icon: DollarSign,
    color: "text-green-600 bg-green-100",
  },
  {
    title: "Pending Payout",
    value: 1840,
    icon: TrendingUp,
    color: "text-yellow-600 bg-yellow-100",
  },
  {
    title: "Total Paid Out",
    value: 22723,
    icon: BarChart3,
    color: "text-blue-600 bg-blue-100",
  },
];

const monthlyBreakdown = [
  { month: "April 2026", enrollments: 47, revenue: 940 },
  { month: "March 2026", enrollments: 198, revenue: 3960 },
  { month: "February 2026", enrollments: 176, revenue: 3520 },
  { month: "January 2026", enrollments: 210, revenue: 4200 },
  { month: "December 2025", enrollments: 165, revenue: 3300 },
  { month: "November 2025", enrollments: 142, revenue: 2840 },
  { month: "October 2025", enrollments: 128, revenue: 2560 },
  { month: "September 2025", enrollments: 98, revenue: 1960 },
  { month: "August 2025", enrollments: 83, revenue: 1283 },
];

export default function EarningsPage() {
  const [requesting, setRequesting] = useState(false);

  const pendingAmount = summaryCards[1].value;
  const canRequestPayout = pendingAmount >= 50;

  const handleRequestPayout = async () => {
    if (!canRequestPayout) return;
    setRequesting(true);
    try {
      await fetch("/api/instructor/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: pendingAmount }),
      });
    } catch (error) {
      console.error("Failed to request payout:", error);
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Earnings</h1>
          <p className="text-muted-foreground">
            Track your revenue and manage payouts.
          </p>
        </div>
        <Button
          onClick={handleRequestPayout}
          disabled={!canRequestPayout || requesting}
        >
          <DollarSign className="h-4 w-4" />
          {requesting ? "Requesting..." : "Request Payout"}
        </Button>
      </div>

      {!canRequestPayout && (
        <p className="text-sm text-muted-foreground">
          Minimum payout threshold is $50.00. Current pending:{" "}
          {formatPrice(pendingAmount)}.
        </p>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <div className={cn("rounded-md p-2", card.color)}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPrice(card.value)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Month</th>
                  <th className="pb-3 font-medium">Enrollments</th>
                  <th className="pb-3 font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {monthlyBreakdown.map((row, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3 font-medium">{row.month}</td>
                    <td className="py-3">{row.enrollments}</td>
                    <td className="py-3 font-medium">
                      {formatPrice(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
