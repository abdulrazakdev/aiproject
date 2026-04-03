import type {
  User,
  Course,
  Module,
  Lesson,
  Enrollment,
  Review,
  Quiz,
  Question,
  LessonProgress,
  Resource,
  Category,
  Assignment,
  AssignmentSubmission,
  Certificate,
  DiscussionPost,
  DiscussionReply,
  PostVote,
  Notification,
  Payment,
  CartItem,
  Note,
  Bookmark,
  QuizAttempt,
} from "@prisma/client";

// ─── User ────────────────────────────────────────────────────────────────────

export type UserProfile = User & {
  courses: Course[];
  enrollments: EnrollmentWithCourse[];
  _count: {
    courses: number;
    enrollments: number;
    reviews: number;
  };
};

// ─── Course ──────────────────────────────────────────────────────────────────

export type CourseWithDetails = Course & {
  instructor: Pick<User, "id" | "name" | "image" | "headline">;
  category: Category | null;
  modules: ModuleWithLessons[];
  reviews: ReviewWithUser[];
  _count: {
    enrollments: number;
    reviews: number;
  };
};

export type CourseWithInstructor = Course & {
  instructor: Pick<User, "id" | "name" | "image" | "headline">;
  category: Category | null;
};

export type CourseCard = Pick<
  Course,
  | "id"
  | "title"
  | "slug"
  | "shortDesc"
  | "thumbnail"
  | "price"
  | "discountPrice"
  | "level"
  | "totalStudents"
  | "avgRating"
  | "totalReviews"
  | "totalDuration"
> & {
  instructor: Pick<User, "id" | "name" | "image">;
  category: Pick<Category, "id" | "name" | "slug"> | null;
};

// ─── Module ──────────────────────────────────────────────────────────────────

export type ModuleWithLessons = Module & {
  lessons: LessonWithDetails[];
};

// ─── Lesson ──────────────────────────────────────────────────────────────────

export type LessonWithDetails = Lesson & {
  resources: Resource[];
  quiz: Quiz | null;
  assignment: Assignment | null;
};

export type LessonWithProgress = Lesson & {
  resources: Resource[];
  progress: LessonProgress[];
  quiz: QuizWithQuestions | null;
  assignment: Assignment | null;
  notes: Note[];
  bookmarks: Bookmark[];
};

// ─── Enrollment ──────────────────────────────────────────────────────────────

export type EnrollmentWithCourse = Enrollment & {
  course: CourseWithInstructor;
};

export type EnrollmentWithDetails = Enrollment & {
  course: CourseWithDetails;
  user: Pick<User, "id" | "name" | "email" | "image">;
};

// ─── Review ──────────────────────────────────────────────────────────────────

export type ReviewWithUser = Review & {
  user: Pick<User, "id" | "name" | "image">;
};

// ─── Quiz ────────────────────────────────────────────────────────────────────

export type QuizWithQuestions = Quiz & {
  questions: Question[];
};

export type QuizAttemptWithQuiz = QuizAttempt & {
  quiz: Quiz;
};

// ─── Assignment ──────────────────────────────────────────────────────────────

export type AssignmentWithSubmissions = Assignment & {
  submissions: AssignmentSubmissionWithUser[];
};

export type AssignmentSubmissionWithUser = AssignmentSubmission & {
  user: Pick<User, "id" | "name" | "email" | "image">;
};

// ─── Discussion ──────────────────────────────────────────────────────────────

export type DiscussionPostWithDetails = DiscussionPost & {
  user: Pick<User, "id" | "name" | "image">;
  replies: DiscussionReplyWithUser[];
  votes: PostVote[];
  _count: {
    replies: number;
    votes: number;
  };
};

export type DiscussionReplyWithUser = DiscussionReply & {
  user: Pick<User, "id" | "name" | "image">;
};

// ─── Cart ────────────────────────────────────────────────────────────────────

export type CartItemWithCourse = CartItem & {
  course: CourseWithInstructor;
};

// ─── Category ────────────────────────────────────────────────────────────────

export type CategoryWithChildren = Category & {
  children: Category[];
  _count: {
    courses: number;
  };
};

// ─── Certificate ─────────────────────────────────────────────────────────────

export type CertificateWithUser = Certificate & {
  user: Pick<User, "id" | "name" | "email">;
};

// ─── Notification ────────────────────────────────────────────────────────────

export type { Notification };

// ─── Payment ─────────────────────────────────────────────────────────────────

export type PaymentWithUser = Payment & {
  user: Pick<User, "id" | "name" | "email">;
};

// ─── Re-exports for convenience ──────────────────────────────────────────────

export type {
  User,
  Course,
  Module,
  Lesson,
  Enrollment,
  Review,
  Quiz,
  Question,
  LessonProgress,
  Resource,
  Category,
  Assignment,
  AssignmentSubmission,
  Certificate,
  DiscussionPost,
  DiscussionReply,
  PostVote,
  Payment,
  CartItem,
  Note,
  Bookmark,
  QuizAttempt,
};
