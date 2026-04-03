"use client";

import { useState } from "react";
import { Trophy, Download, Eye, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Certificate {
  id: string;
  courseTitle: string;
  completionDate: string;
  certificateId: string;
  instructor: string;
  grade: string;
}

const certificates: Certificate[] = [
  {
    id: "1",
    courseTitle: "UI/UX Design Masterclass",
    completionDate: "March 15, 2026",
    certificateId: "CERT-UX-2026-4821",
    instructor: "Emily Zhang",
    grade: "A+",
  },
  {
    id: "2",
    courseTitle: "Python for Data Science",
    completionDate: "February 28, 2026",
    certificateId: "CERT-PY-2026-3917",
    instructor: "Maria Garcia",
    grade: "A",
  },
  {
    id: "3",
    courseTitle: "Digital Marketing Fundamentals",
    completionDate: "January 10, 2026",
    certificateId: "CERT-DM-2026-2105",
    instructor: "Tom Anderson",
    grade: "A",
  },
  {
    id: "4",
    courseTitle: "Introduction to Cloud Computing",
    completionDate: "December 5, 2025",
    certificateId: "CERT-CC-2025-8734",
    instructor: "Michael Torres",
    grade: "A+",
  },
  {
    id: "5",
    courseTitle: "JavaScript Essentials",
    completionDate: "November 20, 2025",
    certificateId: "CERT-JS-2025-6291",
    instructor: "Alex Rivera",
    grade: "A",
  },
];

function CertificateCard({ cert }: { cert: Certificate }) {
  return (
    <Card className="overflow-hidden border-2 border-amber-200 bg-gradient-to-br from-amber-50/50 to-white">
      <div className="h-2 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500" />
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-600" />
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-800 hover:bg-amber-200"
              >
                {cert.grade}
              </Badge>
            </div>
            <h3 className="mt-3 text-lg font-bold">{cert.courseTitle}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Instructor: {cert.instructor}
            </p>
          </div>
          <Trophy className="h-10 w-10 text-amber-400" />
        </div>

        <div className="mt-4 space-y-1 rounded-lg bg-muted/50 p-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Completed</span>
            <span className="font-medium">{cert.completionDate}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Certificate ID</span>
            <span className="font-mono text-xs font-medium">
              {cert.certificateId}
            </span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1">
            <Eye className="mr-2 h-4 w-4" />
            View
          </Button>
          <Button size="sm" className="flex-1">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20">
      <div className="rounded-full bg-amber-50 p-4">
        <Trophy className="h-12 w-12 text-amber-400" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No Certificates Yet</h3>
      <p className="mt-2 max-w-sm text-center text-muted-foreground">
        Complete a course to earn your first certificate! Your achievements will
        appear here.
      </p>
      <Button className="mt-6">Browse Courses</Button>
    </div>
  );
}

export default function CertificatesPage() {
  const [certs] = useState<Certificate[]>(certificates);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">My Certificates</h1>
        <p className="mt-1 text-muted-foreground">
          View and download your earned certificates
        </p>
      </div>

      {certs.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {certs.map((cert) => (
            <CertificateCard key={cert.id} cert={cert} />
          ))}
        </div>
      )}
    </div>
  );
}
