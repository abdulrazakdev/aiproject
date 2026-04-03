import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In a real app, fetch the session server-side here:
  // const session = await auth();
  // const user = session?.user ? { id: session.user.id, ... } : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={null} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
