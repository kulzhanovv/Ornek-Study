import type { Metadata } from "next";
import { AccountPage } from "@/components/account";
import { AccountFrame } from "@/components/account-frame";
import { googleEnabled } from "@/lib/server/auth";
import { accountMailMode } from "@/lib/server/account-mail";
import { studySiteOrigin } from "@/lib/published-site";

export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function AccountRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const token = typeof query.token === "string" && query.token.length <= 256 ? query.token : "";
  const embedded = Boolean(studySiteOrigin);
  const account = (
    <AccountPage
      embedded={embedded}
      google={!embedded && googleEnabled}
      legacyEmail={!embedded && (query.email === "1" || query.verified === "1" || query.reset === "1" || query.password === "changed" || query.error === "google")}
      mailMode={accountMailMode}
      resetToken={query.reset === "1" ? token : undefined}
      initialMessage={
        query.verified === "1" ? query.error ? "verifyInvalid" : "verified"
          : query.error === "google" ? "oauthError"
          : query.password === "changed" ? "passwordChanged" : null
      }
    />
  );
  if (!embedded) return account;

  const locale = query.locale === "kk" || query.locale === "en" ? query.locale : "ru";
  const theme = query.theme === "light" || query.theme === "dark" ? query.theme : "system";
  return <AccountFrame parentOrigin={studySiteOrigin} locale={locale} theme={theme}>{account}</AccountFrame>;
}
