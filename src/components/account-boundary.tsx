"use client";
import { createContext, useContext, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { ProgressProvider } from "@/lib/progress";
type User = { id: string; name: string; email: string };
const AccountContext = createContext<User | null>(null);
export const useAccount = () => useContext(AccountContext);
export function AccountBoundary({ children }: { children: ReactNode }) {
  if (process.env.NEXT_PUBLIC_ORNEK_GUEST === "1") return <ProgressProvider>{children}</ProgressProvider>;
  return <ServerAccountBoundary>{children}</ServerAccountBoundary>;
}

function ServerAccountBoundary({ children }: { children: ReactNode }) {
  const { data, isPending, error, refetch } = authClient.useSession();
  if (isPending)
    return <div className="loading-state">Открываем твоё пространство…</div>;
  if (error)
    return (
      <div className="loading-state">
        <p>Не удалось связаться с сервером аккаунтов.</p>
        <button className="button" onClick={() => refetch()}>
          Повторить
        </button>
      </div>
    );
  return (
    <AccountContext.Provider value={data?.user ?? null}>
      <ProgressProvider key={data?.user.id ?? "guest"} userId={data?.user.id}>
        {children}
      </ProgressProvider>
    </AccountContext.Provider>
  );
}
