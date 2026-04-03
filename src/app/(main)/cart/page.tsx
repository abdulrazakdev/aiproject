"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  X,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// --- Types ---

interface CartItem {
  id: string;
  courseId: string;
  title: string;
  instructor: string;
  price: number;
  originalPrice?: number;
  thumbnail?: string;
}

interface CartData {
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
}

// --- Main Page ---

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Fetch cart
  useEffect(() => {
    async function fetchCart() {
      setLoading(true);
      try {
        const res = await fetch("/api/cart");
        if (res.ok) {
          const data = await res.json();
          setCart(data);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchCart();
  }, []);

  const handleRemoveItem = async (itemId: string) => {
    setRemovingId(itemId);
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setCart((prev) => {
          if (!prev) return prev;
          const updatedItems = prev.items.filter((item) => item.id !== itemId);
          const subtotal = updatedItems.reduce(
            (acc, item) => acc + item.price,
            0
          );
          return {
            ...prev,
            items: updatedItems,
            subtotal,
            total: subtotal - prev.discount,
          };
        });
      }
    } catch {
      // silent
    } finally {
      setRemovingId(null);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError("");
    try {
      const res = await fetch("/api/cart/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setCouponApplied(true);
        setCart((prev) =>
          prev
            ? { ...prev, discount: data.discount, total: prev.subtotal - data.discount }
            : prev
        );
      } else {
        setCouponError("Invalid coupon code");
      }
    } catch {
      setCouponError("Failed to apply coupon");
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading cart...</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted">
            <ShoppingCart className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="mt-6 text-2xl font-bold">Your cart is empty</h2>
          <p className="mt-2 text-muted-foreground">
            Looks like you have not added any courses to your cart yet.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/courses">Browse Courses</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Shopping Cart</h1>
          <p className="text-sm text-muted-foreground">
            {cart.items.length} {cart.items.length === 1 ? "course" : "courses"}{" "}
            in cart
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <Card
                key={item.id}
                className={cn(
                  "transition-opacity",
                  removingId === item.id && "opacity-50"
                )}
              >
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Course thumbnail */}
                    <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
                      <div className="flex h-full w-full items-center justify-center">
                        <BookOpen className="h-8 w-8 text-white/80" />
                      </div>
                    </div>

                    {/* Course info */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        By {item.instructor}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-lg font-bold">
                          {formatPrice(item.price)}
                        </span>
                        {item.originalPrice &&
                          item.originalPrice > item.price && (
                            <span className="text-sm text-muted-foreground line-through">
                              {formatPrice(item.originalPrice)}
                            </span>
                          )}
                      </div>
                    </div>

                    {/* Remove button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={removingId === item.id}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold">Order Summary</h3>

              {/* Coupon Code */}
              <div className="mt-4">
                <label className="text-sm font-medium">Coupon Code</label>
                <div className="mt-1 flex gap-2">
                  <Input
                    placeholder="Enter coupon"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponError("");
                    }}
                    disabled={couponApplied}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleApplyCoupon}
                    disabled={couponApplied || !couponCode.trim()}
                    className="shrink-0"
                  >
                    {couponApplied ? "Applied" : "Apply"}
                  </Button>
                </div>
                {couponError && (
                  <p className="mt-1 text-xs text-destructive">{couponError}</p>
                )}
                {couponApplied && (
                  <p className="mt-1 text-xs text-green-600">
                    Coupon applied successfully!
                  </p>
                )}
              </div>

              {/* Price breakdown */}
              <div className="mt-6 space-y-3 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Discount</span>
                    <span className="text-green-600">
                      -{formatPrice(cart.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-3 text-base font-bold">
                  <span>Total</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
              </div>

              {/* Checkout button */}
              <Button
                className="mt-6 w-full"
                size="lg"
                onClick={() => router.push("/checkout")}
              >
                Checkout
              </Button>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                30-day money-back guarantee
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
