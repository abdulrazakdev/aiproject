import { z } from "zod";

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Name must be at most 100 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number."
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

// ─── Course ──────────────────────────────────────────────────────────────────

export const courseSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters.")
    .max(200, "Title must be at most 200 characters."),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(5000, "Description must be at most 5000 characters."),
  shortDesc: z
    .string()
    .max(300, "Short description must be at most 300 characters.")
    .optional()
    .or(z.literal("")),
  price: z.coerce
    .number()
    .min(0, "Price cannot be negative.")
    .max(9999, "Price must be at most 9999."),
  discountPrice: z.coerce
    .number()
    .min(0, "Discount price cannot be negative.")
    .optional()
    .nullable(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"]),
  language: z.string().min(1, "Language is required."),
  categoryId: z.string().optional().nullable(),
  requirements: z.array(z.string()).default([]),
  whatYouLearn: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  thumbnail: z.string().url("Thumbnail must be a valid URL.").optional().or(z.literal("")),
  promoVideo: z.string().url("Promo video must be a valid URL.").optional().or(z.literal("")),
});

// ─── Module ──────────────────────────────────────────────────────────────────

export const moduleSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters.")
    .max(200, "Title must be at most 200 characters."),
  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters.")
    .optional()
    .or(z.literal("")),
  position: z.coerce.number().int().min(0),
  courseId: z.string().cuid("Invalid course ID."),
});

// ─── Lesson ──────────────────────────────────────────────────────────────────

export const lessonSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters.")
    .max(200, "Title must be at most 200 characters."),
  description: z
    .string()
    .max(2000, "Description must be at most 2000 characters.")
    .optional()
    .or(z.literal("")),
  content: z.string().optional().or(z.literal("")),
  videoUrl: z.string().url("Video URL must be valid.").optional().or(z.literal("")),
  duration: z.coerce.number().int().min(0).default(0),
  position: z.coerce.number().int().min(0),
  isFree: z.boolean().default(false),
  moduleId: z.string().cuid("Invalid module ID."),
});

// ─── Review ──────────────────────────────────────────────────────────────────

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be at least 1.")
    .max(5, "Rating must be at most 5."),
  comment: z
    .string()
    .max(2000, "Comment must be at most 2000 characters.")
    .optional()
    .or(z.literal("")),
  courseId: z.string().cuid("Invalid course ID."),
});

// ─── Discussion ──────────────────────────────────────────────────────────────

export const discussionPostSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters.")
    .max(300, "Title must be at most 300 characters."),
  content: z
    .string()
    .min(10, "Content must be at least 10 characters.")
    .max(10000, "Content must be at most 10000 characters."),
  courseId: z.string().cuid("Invalid course ID."),
});

// ─── Quiz ────────────────────────────────────────────────────────────────────

export const quizSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters.")
    .max(200, "Title must be at most 200 characters."),
  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters.")
    .optional()
    .or(z.literal("")),
  passingScore: z.coerce.number().int().min(0).max(100).default(70),
  timeLimit: z.coerce.number().int().min(0).optional().nullable(),
  lessonId: z.string().cuid("Invalid lesson ID."),
});

// ─── Question ────────────────────────────────────────────────────────────────

export const questionSchema = z.object({
  text: z
    .string()
    .min(3, "Question text must be at least 3 characters.")
    .max(2000, "Question text must be at most 2000 characters."),
  type: z.enum(["MULTIPLE_CHOICE", "TRUE_FALSE", "SHORT_ANSWER"]),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string().min(1, "Correct answer is required."),
  points: z.coerce.number().int().min(1).default(1),
  explanation: z
    .string()
    .max(2000, "Explanation must be at most 2000 characters.")
    .optional()
    .or(z.literal("")),
  position: z.coerce.number().int().min(0),
  quizId: z.string().cuid("Invalid quiz ID."),
});

// ─── Profile ─────────────────────────────────────────────────────────────────

export const profileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name must be at most 100 characters."),
  bio: z
    .string()
    .max(1000, "Bio must be at most 1000 characters.")
    .optional()
    .or(z.literal("")),
  headline: z
    .string()
    .max(200, "Headline must be at most 200 characters.")
    .optional()
    .or(z.literal("")),
  website: z
    .string()
    .url("Website must be a valid URL.")
    .optional()
    .or(z.literal("")),
  image: z
    .string()
    .url("Image must be a valid URL.")
    .optional()
    .or(z.literal("")),
});

// ─── Type exports ────────────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
export type ModuleInput = z.infer<typeof moduleSchema>;
export type LessonInput = z.infer<typeof lessonSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type DiscussionPostInput = z.infer<typeof discussionPostSchema>;
export type QuizInput = z.infer<typeof quizSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
