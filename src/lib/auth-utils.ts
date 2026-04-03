import { auth } from "@/lib/auth";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: string;
};

/**
 * Get the current authenticated user from the session.
 * Returns null if the user is not authenticated.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();

  if (!session?.user) return null;

  return session.user as SessionUser;
}

/**
 * Require the user to be authenticated.
 * Throws an error if the user is not logged in.
 */
export async function requireAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized: You must be logged in to perform this action.");
  }

  return user;
}

/**
 * Require the user to have a specific role (or one of several roles).
 * Throws an error if the user is not authenticated or lacks the required role.
 */
export async function requireRole(
  ...roles: string[]
): Promise<SessionUser> {
  const user = await requireAuth();

  if (!roles.includes(user.role)) {
    throw new Error(
      `Forbidden: This action requires one of the following roles: ${roles.join(", ")}.`
    );
  }

  return user;
}
