"use client";

import * as React from "react";
import {
  PlayCircle,
  FileText,
  Download,
  Award,
  Clock,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { cn, formatPrice, formatDuration } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/* ---------- Types ---------- */

export interface EnrollmentCardProps {
  thumbnail?: string | null;
  price: number;
  originalPrice?: number | null;
  isEnrolled?: boolean;
  totalVideoSeconds?: number;
  articleCount?: number;
  resourceCount?: number;
  hasCertificate?: boolean;
  onEnroll?: () => void;
  onAddToCart?: () => void;
  onGoToCourse?: () => void;
  className?: string;
}

/* ---------- Component ---------- */

function EnrollmentCard({
  thumbnail,
  price,
  originalPrice,
  isEnrolled = false,
  totalVideoSeconds = 0,
  articleCount = 0,
  resourceCount = 0,
  hasCertificate = true,
  onEnroll,
  onAddToCart,
  onGoToCourse,
  className,
}: EnrollmentCardProps) {
  const hasDiscount = originalPrice != null && originalPrice > price;
  const discountPct =
    hasDiscount && originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const features = [
    {
      icon: Clock,
      label: `${formatDuration(totalVideoSeconds)} of video`,
      show: totalVideoSeconds > 0,
    },
    {
      icon: FileText,
      label: `${articleCount} article${articleCount !== 1 ? "s" : ""}`,
      show: articleCount > 0,
    },
    {
      icon: Download,
      label: `${resourceCount} downloadable resource${resourceCount !== 1 ? "s" : ""}`,
      show: resourceCount > 0,
    },
    {
      icon: Award,
      label: "Certificate of completion",
      show: hasCertificate,
    },
  ].filter((f) => f.show);

  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Thumbnail */}
      {thumbnail ? (
        <div className="relative aspect-video overflow-hidden">
          <img
            src={thumbnail}
            alt="Course thumbnail"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <PlayCircle className="h-12 w-12 text-white drop-shadow-md" />
          </div>
        </div>
      ) : (
        <div className="aspect-video bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <PlayCircle className="h-12 w-12 text-white/80" />
        </div>
      )}

      <CardContent className="p-5 space-y-4">
        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">{formatPrice(price)}</span>
          {hasDiscount && (
            <>
              <span className="text-base text-muted-foreground line-through">
                {formatPrice(originalPrice!)}
              </span>
              <span className="text-sm font-medium text-green-600">
                {discountPct}% off
              </span>
            </>
          )}
        </div>

        {/* CTA */}
        {isEnrolled ? (
          <Button className="w-full" size="lg" onClick={onGoToCourse}>
            Go to Course
          </Button>
        ) : (
          <div className="space-y-2">
            <Button className="w-full" size="lg" onClick={onEnroll}>
              Enroll Now
            </Button>
            <Button
              variant="outline"
              className="w-full"
              size="lg"
              onClick={onAddToCart}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
          </div>
        )}

        {/* Guarantee */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>30-day money-back guarantee</span>
        </div>

        {/* Includes */}
        {features.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">This course includes:</h4>
            <ul className="space-y-1.5">
              {features.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { EnrollmentCard };
