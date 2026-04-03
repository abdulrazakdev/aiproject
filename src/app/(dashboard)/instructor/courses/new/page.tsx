"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
  Upload,
  Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { cn, generateSlug } from "@/lib/utils";

const STEPS = [
  { number: 1, label: "Basic Info" },
  { number: 2, label: "Media" },
  { number: 3, label: "Curriculum" },
  { number: 4, label: "Pricing" },
];

interface FormData {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  level: string;
  language: string;
  tags: string;
  thumbnail: File | null;
  promoVideoUrl: string;
  learningObjectives: string[];
  requirements: string[];
  price: string;
  discountPrice: string;
  isFree: boolean;
}

const initialFormData: FormData = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  category: "",
  level: "",
  language: "",
  tags: "",
  thumbnail: null,
  promoVideoUrl: "",
  learningObjectives: [""],
  requirements: [""],
  price: "",
  discountPrice: "",
  isFree: false,
};

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {STEPS.map((step, i) => (
        <div key={step.number} className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
              currentStep === step.number
                ? "bg-primary text-primary-foreground"
                : currentStep > step.number
                ? "bg-green-500 text-white"
                : "bg-muted text-muted-foreground"
            )}
          >
            {currentStep > step.number ? (
              <Check className="h-4 w-4" />
            ) : (
              step.number
            )}
          </div>
          <span
            className={cn(
              "hidden text-sm sm:inline",
              currentStep === step.number
                ? "font-medium text-foreground"
                : "text-muted-foreground"
            )}
          >
            {step.label}
          </span>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                "h-px w-8 sm:w-12",
                currentStep > step.number ? "bg-green-500" : "bg-muted"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function DynamicList({
  items,
  onUpdate,
  placeholder,
  label,
}: {
  items: string[];
  onUpdate: (items: string[]) => void;
  placeholder: string;
  label: string;
}) {
  const addItem = () => onUpdate([...items, ""]);
  const removeItem = (index: number) =>
    onUpdate(items.filter((_, i) => i !== index));
  const updateItem = (index: number, value: string) =>
    onUpdate(items.map((item, i) => (i === index ? value : item)));

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">{label}</label>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            value={item}
            onChange={(e) => updateItem(i, e.target.value)}
            placeholder={placeholder}
          />
          {items.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeItem(i)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem}>
        <Plus className="h-4 w-4" />
        Add Item
      </Button>
    </div>
  );
}

export default function CreateCoursePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K]
  ) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "title") {
        updated.slug = generateSlug(value as string);
      }
      return updated;
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        slug: formData.slug,
        shortDescription: formData.shortDescription,
        description: formData.description,
        category: formData.category,
        level: formData.level,
        language: formData.language,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        promoVideoUrl: formData.promoVideoUrl,
        learningObjectives: formData.learningObjectives.filter(Boolean),
        requirements: formData.requirements.filter(Boolean),
        price: formData.isFree ? 0 : parseFloat(formData.price) || 0,
        discountPrice: formData.isFree
          ? 0
          : parseFloat(formData.discountPrice) || 0,
        isFree: formData.isFree,
      };

      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/instructor/courses/${data.id}/modules`);
      }
    } catch (error) {
      console.error("Failed to create course:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Course</h1>
        <p className="text-muted-foreground">
          Fill in the details to create your course.
        </p>
      </div>

      <StepIndicator currentStep={currentStep} />

      <Card>
        <CardContent className="pt-6">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Course Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. React Masterclass: From Zero to Hero"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Slug</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                  placeholder="auto-generated-from-title"
                />
                <p className="text-xs text-muted-foreground">
                  Auto-generated from title. You can customize it.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Short Description</label>
                <Input
                  value={formData.shortDescription}
                  onChange={(e) =>
                    updateField("shortDescription", e.target.value)
                  }
                  placeholder="Brief summary of the course"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Full Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Detailed description of what students will learn..."
                  rows={6}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select
                    value={formData.category}
                    onChange={(e) => updateField("category", e.target.value)}
                  >
                    <option value="">Select category</option>
                    <option value="web-development">Web Development</option>
                    <option value="mobile-development">
                      Mobile Development
                    </option>
                    <option value="data-science">Data Science</option>
                    <option value="design">Design</option>
                    <option value="business">Business</option>
                    <option value="marketing">Marketing</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Level</label>
                  <Select
                    value={formData.level}
                    onChange={(e) => updateField("level", e.target.value)}
                  >
                    <option value="">Select level</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="all-levels">All Levels</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Language</label>
                  <Input
                    value={formData.language}
                    onChange={(e) => updateField("language", e.target.value)}
                    placeholder="e.g. English"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Tags (comma separated)
                  </label>
                  <Input
                    value={formData.tags}
                    onChange={(e) => updateField("tags", e.target.value)}
                    placeholder="react, javascript, frontend"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Media */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Course Thumbnail</label>
                <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 p-12 transition-colors hover:border-muted-foreground/50">
                  <div className="text-center">
                    <Upload className="mx-auto h-10 w-10 text-muted-foreground/50" />
                    <p className="mt-2 text-sm font-medium">
                      Click to upload thumbnail
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      PNG, JPG up to 2MB. Recommended: 1280x720
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        updateField("thumbnail", file);
                      }}
                    />
                  </div>
                </div>
                {formData.thumbnail && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {formData.thumbnail.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Promotional Video URL
                </label>
                <Input
                  value={formData.promoVideoUrl}
                  onChange={(e) => updateField("promoVideoUrl", e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
                <p className="text-xs text-muted-foreground">
                  A short preview video to attract students.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Curriculum */}
          {currentStep === 3 && (
            <div className="space-y-8">
              <DynamicList
                label="What you'll learn"
                items={formData.learningObjectives}
                onUpdate={(items) => updateField("learningObjectives", items)}
                placeholder="e.g. Build full-stack React applications"
              />

              <DynamicList
                label="Requirements"
                items={formData.requirements}
                onUpdate={(items) => updateField("requirements", items)}
                placeholder="e.g. Basic knowledge of JavaScript"
              />
            </div>
          )}

          {/* Step 4: Pricing */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={formData.isFree}
                    onChange={(e) => updateField("isFree", e.target.checked)}
                  />
                  <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:bg-primary peer-checked:after:translate-x-full" />
                </label>
                <span className="text-sm font-medium">
                  This is a free course
                </span>
              </div>

              {!formData.isFree && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Price (USD)</label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => updateField("price", e.target.value)}
                      placeholder="29.99"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Discount Price (USD)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.discountPrice}
                      onChange={(e) =>
                        updateField("discountPrice", e.target.value)
                      }
                      placeholder="19.99"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep((s) => s - 1)}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {currentStep < 4 ? (
          <Button onClick={() => setCurrentStep((s) => s + 1)}>
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Course"}
          </Button>
        )}
      </div>
    </div>
  );
}
