"use client";

import * as React from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";

export interface CourseCardData {
  id: string;
  slug: string;
  title: string;
  thumbnail?: string | null;
  level: "Beginner" | "Intermediate" | "Advanced";
  instructorName: string;
  rating: number;
  reviewCount: number;
  studentCount: number;
  price: number;
  originalPrice?: number | null;
}

interface CourseCardProps {
  course: CourseCardData;
  className?: string;
}

const levelColorMap: Record<string, string> = {
  Beginner: "bg-green-600 text-white border-transparent",
  Intermediate: "bg-blue-600 text-white border-transparent",
  Advanced: "bg-purple-600 text-white border-transparent",
};

const gradientMap: Record<string, string> = {
  Beginner: "from-green-400 to-emerald-600",
  Intermediate: "from-blue-400 to-indigo-600",
  Advanced: "from-purple-400 to-pink-600",
};

function CourseCard({ course, className }: CourseCardProps) {
  const {
    slug,
    title,
    thumbnail,
    level,
    instructorName,
    rating,
    reviewCount,
    studentCount,
    price,
    originalPrice,
  } = course;

  const hasDiscount = originalPrice != null && originalPrice > price;

  return (
    <Link href={`/course/${slug}`} className={cn("group block", className)}>
      <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-lg h-full flex flex-col">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <div
              className={cn(
                "h-full w-full bg-gradient-to-br",
                gradientMap[level] ?? "from-gray-400 to-gray-600"
              )}
            />
          )}
          <Badge
            className={cn(
              "absolute left-3 top-3 text-[11px]",
              levelColorMap[level]
            )}
          >
            {level}
          </Badge>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
            {title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">{instructorName}</p>

          {/* Rating */}
          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-sm font-bold text-yellow-600">
              {rating.toFixed(1)}
            </span>
            <StarRating value={Math.round(rating)} readonly size={14} />
            <span className="text-xs text-muted-foreground">
              ({reviewCount.toLocaleString()})
            </span>
          </div>

          {/* Students */}
          <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span>{studentCount.toLocaleString()} students</span>
          </div>

          {/* Price */}
          <div className="mt-auto flex items-center gap-2 pt-3">
            <span className="text-base font-bold text-foreground">
              {formatPrice(price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

export { CourseCard };
