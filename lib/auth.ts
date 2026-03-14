export type AppRole = "member" | "employer" | "broker" | "provider" | "admin";

export function roleHome(role: string | null | undefined): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "employer":
      return "/employer/dashboard";
    case "broker":
      return "/plans";
    case "provider":
      return "/plans";
    default:
      return "/plans";
  }
}

export function isSafeAppRedirect(path: string | null | undefined): path is string {
  if (!path) return false;
  if (!path.startsWith("/")) return false;
  if (path.startsWith("//")) return false;

  const blockedPrefixes = ["/login", "/signup", "/forgot-password", "/reset-password"];
  return !blockedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function getPostAuthDestination(role: string | null | undefined, redirectPath?: string | null): string {
  return isSafeAppRedirect(redirectPath) ? redirectPath : roleHome(role);
}
