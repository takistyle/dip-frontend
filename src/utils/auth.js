export function isAdminUser(user) {
  if (!user) return false;

  if (user.isAdmin === true || user.is_staff === true || user.is_superuser === true) {
    return true;
  }

  const role = String(user.role || "").toLowerCase();
  if (role === "admin" || role === "administrator") {
    return true;
  }

  const username = String(user.username || "").toLowerCase();
  return username === "admin";
}
