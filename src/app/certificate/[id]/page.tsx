"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Download, Share2, CheckCircle, ExternalLink } from "lucide-react";

export default function CertificateVerifyPage() {
  const params = useParams();
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchCert() {
      try {
        const res = await fetch(`/api/certificates/${params.id}`);
        if (res.ok) setCert(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) fetchCert();
  }, [params.id]);

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!cert) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Award className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Certificate Not Found</h1>
          <p className="text-gray-500">This certificate ID is invalid or has been revoked.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      {/* Verification Banner */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="text-sm font-medium text-green-700">Verified Certificate</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-1" /> {copied ? "Copied!" : "Share"}
          </Button>
          <Button size="sm" variant="outline" onClick={handlePrint}>
            <Download className="h-4 w-4 mr-1" /> Download
          </Button>
        </div>
      </div>

      {/* Certificate */}
      <div className="max-w-4xl mx-auto print:max-w-full" ref={certRef}>
        <div className="bg-white rounded-lg shadow-xl overflow-hidden border-2 border-gray-200">
          {/* Decorative Top Border */}
          <div className="h-3 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600" />

          <div className="p-12 md:p-16 text-center relative">
            {/* Corner Decorations */}
            <div className="absolute top-4 left-4 w-16 h-16 border-l-4 border-t-4 border-blue-600 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-16 h-16 border-r-4 border-t-4 border-blue-600 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-16 h-16 border-l-4 border-b-4 border-blue-600 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-16 h-16 border-r-4 border-b-4 border-blue-600 rounded-br-lg" />

            {/* Logo */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Award className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                NeoLearn
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-serif text-gray-800 mb-2">Certificate of Completion</h1>
            <div className="w-24 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mb-8" />

            <p className="text-gray-500 mb-4">This is to certify that</p>

            {/* Recipient Name */}
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              {cert.userName}
            </h2>

            <p className="text-gray-500 mb-4">has successfully completed the course</p>

            {/* Course Title */}
            <h3 className="text-xl md:text-2xl font-semibold text-blue-700 mb-8">
              {cert.courseTitle}
            </h3>

            {/* Date and ID */}
            <div className="flex items-center justify-center gap-8 text-sm text-gray-500 mb-8">
              <div>
                <p className="font-medium text-gray-700">Date of Completion</p>
                <p>{new Date(cert.issueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
              </div>
              <div className="w-px h-10 bg-gray-200" />
              <div>
                <p className="font-medium text-gray-700">Certificate ID</p>
                <p className="font-mono text-xs">{cert.certificateId}</p>
              </div>
            </div>

            {/* Seal */}
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-blue-50 rounded-full border border-blue-200">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Verified & Authenticated</span>
            </div>
          </div>

          {/* Bottom Border */}
          <div className="h-3 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600" />
        </div>
      </div>

      {/* Verification Details */}
      <div className="max-w-4xl mx-auto mt-8 text-center text-sm text-gray-500 print:hidden">
        <p>
          This certificate was issued by NeoLearn LMS. Verify at{" "}
          <span className="text-blue-600">lms.globalneochain.com/certificate/{cert.certificateId}</span>
        </p>
      </div>
    </div>
  );
}
