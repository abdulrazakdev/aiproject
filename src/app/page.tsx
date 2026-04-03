import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Star,
  Users,
  BookOpen,
  Award,
  Heart,
  Code,
  Briefcase,
  Palette,
  Megaphone,
  BarChart3,
  Camera,
  Music,
  Activity,
  Search,
  PlayCircle,
  CheckCircle,
  Quote,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

const featuredCourses = [
  {
    id: "1",
    title: "Complete Web Development Bootcamp 2026",
    instructor: "Dr. Sarah Chen",
    rating: 4.8,
    students: 12450,
    price: 89.99,
    originalPrice: 199.99,
    category: "Programming",
    color: "bg-blue-500",
    level: "Beginner",
  },
  {
    id: "2",
    title: "Machine Learning & AI Fundamentals",
    instructor: "Prof. James Wilson",
    rating: 4.9,
    students: 8320,
    price: 94.99,
    originalPrice: 249.99,
    category: "Data Science",
    color: "bg-purple-500",
    level: "Intermediate",
  },
  {
    id: "3",
    title: "UI/UX Design Masterclass",
    instructor: "Emily Rodriguez",
    rating: 4.7,
    students: 6780,
    price: 74.99,
    originalPrice: 179.99,
    category: "Design",
    color: "bg-pink-500",
    level: "All Levels",
  },
  {
    id: "4",
    title: "Digital Marketing Strategy",
    instructor: "Michael Park",
    rating: 4.6,
    students: 9150,
    price: 69.99,
    originalPrice: 159.99,
    category: "Marketing",
    color: "bg-green-500",
    level: "Beginner",
  },
];

const categories = [
  { name: "Programming", icon: Code, count: 320, color: "text-blue-600 bg-blue-50" },
  { name: "Business", icon: Briefcase, count: 215, color: "text-emerald-600 bg-emerald-50" },
  { name: "Design", icon: Palette, count: 180, color: "text-pink-600 bg-pink-50" },
  { name: "Marketing", icon: Megaphone, count: 145, color: "text-orange-600 bg-orange-50" },
  { name: "Data Science", icon: BarChart3, count: 128, color: "text-purple-600 bg-purple-50" },
  { name: "Photography", icon: Camera, count: 95, color: "text-amber-600 bg-amber-50" },
  { name: "Music", icon: Music, count: 72, color: "text-red-600 bg-red-50" },
  { name: "Health", icon: Activity, count: 110, color: "text-teal-600 bg-teal-50" },
];

const steps = [
  {
    icon: Search,
    title: "Browse Courses",
    description:
      "Explore our extensive library of courses across dozens of categories, taught by industry experts.",
  },
  {
    icon: PlayCircle,
    title: "Enroll & Learn",
    description:
      "Enroll in courses at your own pace. Watch video lessons, complete assignments, and join discussions.",
  },
  {
    icon: Award,
    title: "Get Certified",
    description:
      "Earn recognized certificates upon completion to showcase your skills to employers worldwide.",
  },
];

const testimonials = [
  {
    name: "Aisha Patel",
    role: "Software Engineer at Google",
    quote:
      "NeoLearn completely transformed my career. The web development bootcamp gave me the skills I needed to land my dream job. The instructors are world-class.",
    avatar: "AP",
  },
  {
    name: "Marcus Johnson",
    role: "Freelance Designer",
    quote:
      "The UI/UX courses on NeoLearn are incredibly practical. I went from knowing nothing about design to running my own freelance business in just 6 months.",
    avatar: "MJ",
  },
  {
    name: "Li Wei",
    role: "Data Analyst at Amazon",
    quote:
      "The data science program was rigorous and comprehensive. The hands-on projects and real datasets made all the difference in my learning journey.",
    avatar: "LW",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= Math.floor(rating)
              ? "fill-yellow-400 text-yellow-400"
              : star <= rating
              ? "fill-yellow-400/50 text-yellow-400"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-slate-700">{rating}</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">NeoLearn</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/courses"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Courses
            </Link>
            <Link
              href="/categories"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Categories
            </Link>
            <Link
              href="/instructors"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Instructors
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Sign Up</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
            <div className="mx-auto max-w-3xl text-center">
              <Badge className="mb-6 border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white backdrop-blur-sm hover:bg-white/10">
                Trusted by 50,000+ learners worldwide
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Learn Without{" "}
                <span className="bg-gradient-to-r from-yellow-200 to-yellow-400 bg-clip-text text-transparent">
                  Limits
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-blue-100 sm:text-xl">
                Access world-class education from top instructors. Build
                in-demand skills, earn certificates, and advance your career
                with our comprehensive online courses.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="h-12 rounded-full bg-white px-8 text-base font-semibold text-blue-700 shadow-lg transition-all hover:bg-blue-50 hover:shadow-xl"
                  >
                    Join for Free
                    <ArrowRight className="ml-1 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 rounded-full border-white/30 bg-transparent px-8 text-base font-semibold text-white transition-all hover:bg-white/10 hover:text-white"
                  >
                    Browse Courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {[
                { label: "Students", value: "50,000+", icon: Users },
                { label: "Courses", value: "1,000+", icon: BookOpen },
                { label: "Instructors", value: "500+", icon: GraduationCap },
                { label: "Satisfaction", value: "95%", icon: Heart },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center text-center">
                  <stat.icon className="mb-2 h-6 w-6 text-blue-600" />
                  <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Courses */}
        <section className="bg-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  Featured Courses
                </h2>
                <p className="mt-2 text-lg text-slate-600">
                  Handpicked courses to help you get started
                </p>
              </div>
              <Link
                href="/courses"
                className="hidden items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 sm:flex"
              >
                View all courses
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCourses.map((course) => (
                <Card
                  key={course.id}
                  className="group overflow-hidden transition-all hover:shadow-lg"
                >
                  {/* Thumbnail placeholder */}
                  <div
                    className={`${course.color} relative h-44 w-full transition-opacity group-hover:opacity-90`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <PlayCircle className="h-12 w-12 text-white/80" />
                    </div>
                    <Badge className="absolute left-3 top-3 bg-white/90 text-slate-700 hover:bg-white/90">
                      {course.level}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-2 text-base font-semibold leading-snug">
                      {course.title}
                    </CardTitle>
                    <p className="text-sm text-slate-500">{course.instructor}</p>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <StarRating rating={course.rating} />
                    <p className="mt-1 text-xs text-slate-500">
                      {course.students.toLocaleString()} students
                    </p>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-slate-900">
                        ${course.price}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        ${course.originalPrice}
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>

            <div className="mt-8 text-center sm:hidden">
              <Link href="/courses">
                <Button variant="outline">
                  View all courses
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Explore Categories
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-lg text-slate-600">
                Browse courses by category to find the perfect match for your goals
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
              {categories.map((category) => (
                <Link key={category.name} href={`/courses?category=${category.name.toLowerCase()}`}>
                  <Card className="group cursor-pointer border transition-all hover:border-blue-200 hover:shadow-md">
                    <CardContent className="flex flex-col items-center p-6 text-center">
                      <div
                        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl ${category.color} transition-transform group-hover:scale-110`}
                      >
                        <category.icon className="h-7 w-7" />
                      </div>
                      <h3 className="font-semibold text-slate-900">
                        {category.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {category.count} courses
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="bg-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                How It Works
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-lg text-slate-600">
                Start learning in three simple steps
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="relative text-center">
                  {index < steps.length - 1 && (
                    <div className="absolute right-0 top-12 hidden h-0.5 w-full translate-x-1/2 bg-blue-200 md:block" />
                  )}
                  <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-100">
                    <step.icon className="h-10 w-10 text-blue-600" />
                    <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mb-3 text-xl font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mx-auto max-w-xs text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                What Our Students Say
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-lg text-slate-600">
                Join thousands of satisfied learners who have transformed their careers
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <Card
                  key={testimonial.name}
                  className="relative overflow-hidden border-0 bg-slate-50"
                >
                  <CardContent className="p-8">
                    <Quote className="mb-4 h-8 w-8 text-blue-200" />
                    <p className="mb-6 text-slate-700 leading-relaxed">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {testimonial.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Become an Instructor CTA */}
        <section className="bg-gradient-to-r from-slate-900 to-slate-800 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
              <div className="max-w-xl text-center md:text-left">
                <h2 className="text-3xl font-bold tracking-tight text-white">
                  Become an Instructor
                </h2>
                <p className="mt-4 text-lg text-slate-300">
                  Share your expertise with students around the world. Create
                  engaging courses, build your brand, and earn revenue while
                  making an impact.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <div className="flex items-center gap-2 text-slate-300">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                    <span>Reach millions of students</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                    <span>Earn competitive revenue</span>
                  </div>
                </div>
              </div>
              <Link href="/register?role=instructor">
                <Button
                  size="lg"
                  className="h-12 rounded-full bg-blue-600 px-8 text-base font-semibold text-white shadow-lg transition-all hover:bg-blue-500 hover:shadow-xl"
                >
                  Start Teaching Today
                  <ArrowRight className="ml-1 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <Link href="/" className="flex items-center gap-2">
                <GraduationCap className="h-7 w-7 text-blue-600" />
                <span className="text-lg font-bold text-slate-900">NeoLearn</span>
              </Link>
              <p className="mt-3 text-sm text-slate-500">
                Empowering learners worldwide with accessible, high-quality
                online education.
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                Company
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="/about" className="hover:text-slate-700">About Us</Link></li>
                <li><Link href="/careers" className="hover:text-slate-700">Careers</Link></li>
                <li><Link href="/blog" className="hover:text-slate-700">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                Community
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="/instructors" className="hover:text-slate-700">Teach on NeoLearn</Link></li>
                <li><Link href="/help" className="hover:text-slate-700">Help Center</Link></li>
                <li><Link href="/affiliate" className="hover:text-slate-700">Affiliate Program</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="/terms" className="hover:text-slate-700">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-slate-700">Privacy Policy</Link></li>
                <li><Link href="/cookies" className="hover:text-slate-700">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t pt-8 text-center text-sm text-slate-400">
            &copy; {new Date().getFullYear()} NeoLearn. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
