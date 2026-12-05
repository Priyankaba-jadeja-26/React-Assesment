import { useAuth } from "../context/useAuth";
import { hasPermission } from "../utils/permissions";

export default function PermissionGuard({
  permission,
  children,
  fallback = null,
}) {
  const { user } = useAuth();

  if (!hasPermission(user, permission)) {
    return fallback;
  }

  return children;
}