// Only same-site paths are allowed as the return address (blocks open redirects).
export const safeNext = (value: string | string[] | undefined) => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/login") && !v.startsWith("/register") ? v : "/";
};
