"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  CheckCircle,
  BookOpen,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// --- Types ---

interface CartItem {
  id: string;
  courseId: string;
  title: string;
  instructor: string;
  price: number;
}

interface OrderData {
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
}

// --- Main Page ---

export default function CheckoutPage() {
  const router = useRouter();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fetch order data from cart
  useEffect(() => {
    async function fetchOrder() {
      setLoading(true);
      try {
        const res = await fetch("/api/cart");
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, []);

  const handleCompletePurchase = async () => {
    if (!order || order.items.length === 0) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: order.items.map((item) => ({
            courseId: item.courseId,
            price: item.price,
          })),
          total: order.total,
        }),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard/enrolled");
        }, 2500);
      }
    } catch {
      // silent
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading checkout...
          </p>
        </div>
      </div>
    );
  }

  // Success state
  if (success) {
    return (
      <div className="container mx-auto max-w-lg px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/30">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="mt-6 text-2xl font-bold">Payment Successful!</h2>
          <p className="mt-2 text-muted-foreground">
            Your purchase is complete. You now have access to your courses.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            Redirecting to your enrolled courses...
          </p>
        </div>
      </div>
    );
  }

  // Empty / no items
  if (!order || order.items.length === 0) {
    return (
      <div className="container mx-auto max-w-lg px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <ShoppingCart className="h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Nothing to checkout</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your cart is empty. Add some courses first.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/courses")}
          >
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Checkout</h1>
      </div>

      {/* Order Summary */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <p className="text-sm text-muted-foreground">
            {order.items.length}{" "}
            {order.items.length === 1 ? "course" : "courses"}
          </p>

          {/* Course list */}
          <div className="mt-6 space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium line-clamp-1">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      By {item.instructor}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-semibold">
                  {formatPrice(item.price)}
                </span>
              </div>
            ))}
          </div>

          {/* Price breakdown */}
          <div className="mt-6 space-y-3 border-t pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-600">Discount</span>
                <span className="text-green-600">
                  -{formatPrice(order.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          {/* Complete Purchase button */}
          <Button
            className="mt-8 w-full"
            size="lg"
            onClick={handleCompletePurchase}
            disabled={processing}
          >
            {processing ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing Payment...
              </span>
            ) : (
              `Complete Purchase - ${formatPrice(order.total)}`
            )}
          </Button>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            By completing your purchase, you agree to our Terms of Service.
            30-day money-back guarantee.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
