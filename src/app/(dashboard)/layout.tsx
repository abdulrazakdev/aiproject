export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-utils";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import type { NavbarUser } from "@/components/layout/navbar";

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionUser = await getCurrentUser();

  if (!sessionUser) {
    redirect("/login");
  }

  const user: NavbarUser = {
    id: sessionUser.id,
    name: sessionUser.name ?? "User",
    email: sessionUser.email ?? "",
    image: sessionUser.image,
    role: (sessionUser.role as NavbarUser["role"]) ?? "STUDENT",
  };

  return <DashboardLayout user={user}>{children}</DashboardLayout>;
}
