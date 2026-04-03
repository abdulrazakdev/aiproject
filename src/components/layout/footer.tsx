import Link from "next/link";
import {
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
} from "lucide-react";

const footerLinks = {
  quickLinks: [
    { href: "/courses", label: "Browse Courses" },
    { href: "/teach", label: "Become an Instructor" },
    { href: "/about", label: "About Us" },
    { href: "/blog", label: "Blog" },
    { href: "/careers", label: "Careers" },
  ],
  categories: [
    { href: "/courses?category=development", label: "Development" },
    { href: "/courses?category=business", label: "Business" },
    { href: "/courses?category=design", label: "Design" },
    { href: "/courses?category=marketing", label: "Marketing" },
    { href: "/courses?category=data-science", label: "Data Science" },
  ],
  social: [
    { href: "https://facebook.com", label: "Facebook", icon: ExternalLink },
    { href: "https://twitter.com", label: "Twitter", icon: ExternalLink },
    { href: "https://linkedin.com", label: "LinkedIn", icon: ExternalLink },
    { href: "https://youtube.com", label: "YouTube", icon: ExternalLink },
  ],
};

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <GraduationCap className="h-7 w-7 text-primary" />
              <span className="text-xl font-bold text-white">NeoLearn</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Unlock your potential with world-class courses from expert
              instructors. Learn at your own pace, earn certificates, and
              advance your career.
            </p>
            <div className="flex items-center gap-3">
              {footerLinks.social.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition-colors hover:bg-primary hover:text-white"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Categories
            </h3>
            <ul className="space-y-3">
              {footerLinks.categories.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <span className="text-sm text-slate-400">
                  123 Learning Street, Education City, EC 10001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-slate-500" />
                <a
                  href="mailto:support@neolearn.com"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  support@neolearn.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-slate-500" />
                <a
                  href="tel:+1234567890"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  +1 (234) 567-890
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} NeoLearn. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/terms"
              className="text-sm text-slate-500 transition-colors hover:text-white"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-slate-500 transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              href="/cookies"
              className="text-sm text-slate-500 transition-colors hover:text-white"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
