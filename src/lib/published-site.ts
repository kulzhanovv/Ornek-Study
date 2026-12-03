function originSetting(value: string | undefined) {
  if (!value) return "";
  const url = new URL(value);
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(loopback && url.protocol === "http:"))
      || url.username || url.password || url.pathname !== "/" || url.search || url.hash)
    throw new Error("The account site address must be an HTTPS origin without a path.");
  return url.origin;
}

export const studySiteOrigin = originSetting(process.env.ORNEK_STUDY_SITE_ORIGIN);
export const accountsOrigin = originSetting(process.env.NEXT_PUBLIC_ORNEK_ACCOUNTS_ORIGIN);
