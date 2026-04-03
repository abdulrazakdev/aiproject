"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { DollarSign, CreditCard, TrendingUp } from "lucide-react";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });

  useEffect(() => {
    async function fetchPayments() {
      try {
        const res = await fetch("/api/admin/analytics");
        if (res.ok) {
          const data = await res.json();
          setPayments(data.recentPayments || []);
          setStats({
            total: data.totalRevenue || 0,
            completed: data.completedPayments || 0,
            pending: data.pendingPayments || 0,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPayments();
  }, []);

  const statusColors: Record<string, string> = {
    COMPLETED: "default",
    PENDING: "secondary",
    FAILED: "destructive",
    REFUNDED: "outline",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payment Management</h1>
        <p className="text-gray-500">Track all platform transactions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 text-green-600"><DollarSign className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold">{formatPrice(stats.total)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600"><CreditCard className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold">{stats.completed}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600"><TrendingUp className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b animate-pulse">
                      <td className="py-3"><div className="h-4 bg-gray-200 rounded w-32" /></td>
                      <td className="py-3"><div className="h-4 bg-gray-200 rounded w-16" /></td>
                      <td className="py-3"><div className="h-4 bg-gray-200 rounded w-20" /></td>
                      <td className="py-3"><div className="h-4 bg-gray-200 rounded w-24" /></td>
                    </tr>
                  ))
                ) : payments.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-500">No payments yet</td></tr>
                ) : (
                  payments.map((payment: any) => (
                    <tr key={payment.id} className="border-b last:border-0">
                      <td className="py-3 text-sm font-medium">{payment.user?.name || "Unknown"}</td>
                      <td className="py-3 text-sm font-medium">{formatPrice(payment.amount)}</td>
                      <td className="py-3">
                        <Badge variant={statusColors[payment.status] as any || "secondary"}>{payment.status}</Badge>
                      </td>
                      <td className="py-3 text-sm text-gray-500">{new Date(payment.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
