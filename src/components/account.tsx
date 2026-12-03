"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { localize, type Localized } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { useAccount } from "./account-boundary";
import { useExamText } from "./exam-locale";

const copy = {
  resume: ["Продолжай с того же места", "Тоқтаған жеріңнен жалғастыр", "Pick up where you left off"],
  description: ["Цели, планы, уроки и результаты в одном аккаунте.", "Мақсаттар, жоспарлар, сабақтар мен нәтижелер бір аккаунтта.", "Keep your goals, plans, lessons, and results in one account."],
  login: ["Вход", "Кіру", "Sign in"],
  register: ["Регистрация", "Тіркелу", "Register"],
  name: ["Имя", "Аты", "Name"],
  email: ["Почта", "Электрондық пошта", "Email"],
  password: ["Пароль", "Құпиясөз", "Password"],
  passwordHelp: ["От 10 символов. Восстановление по почте пока недоступно.", "Кемінде 10 таңба. Құпиясөзді пошта арқылы қалпына келтіру әзірге қолжетімсіз.", "At least 10 characters. Password recovery by email is currently unavailable."],
  create: ["Создать аккаунт", "Аккаунт ашу", "Create account"],
  google: ["Продолжить с Google", "Google арқылы жалғастыру", "Continue with Google"],
  oauthError: ["Не удалось войти через Google. Попробуй снова или войди по почте.", "Google арқылы кіру сәтсіз болды. Қайтала немесе пошта арқылы кір.", "Google sign-in failed. Try again or sign in with email."],
  duplicate: ["Эта почта уже используется. Перейди ко входу.", "Бұл электрондық пошта тіркелген. Кіру бөліміне өт.", "This email is already registered. Sign in instead."],
  loginError: ["Не удалось войти. Проверь почту и пароль. После нескольких попыток подожди минуту.", "Кіру сәтсіз болды. Пошта мен құпиясөзді тексер. Бірнеше әрекеттен кейін бір минут күт.", "Could not sign in. Check your email and password. After several attempts, wait a minute."],
  registerError: ["Не удалось создать аккаунт. Проверь поля или попробуй другую почту.", "Аккаунт ашылмады. Өрістерді тексер немесе басқа пошта енгіз.", "Could not create an account. Check the fields or try a different email."],
  networkError: ["Нет связи с сервером. Попробуй снова.", "Сервермен байланыс жоқ. Қайта көр.", "Could not reach the server. Try again."],
  signOutError: ["Не удалось выйти. Проверь подключение и попробуй снова.", "Шығу сәтсіз болды. Байланысты тексеріп, қайта көр.", "Could not sign out. Check your connection and try again."],
  importGuest: ["Перенести гостевой прогресс этого браузера", "Осы браузердегі қонақ деректерін көшіру", "Import guest progress from this browser"],
  importHelp: ["Можно перенести экзаменационную цель, пробные ответы и школьные материалы. При совпадении сохраняется запись аккаунта.", "Емтихан мақсатын, үлгі тапсырма жауаптарын және мектеп материалдарын көшіре аласың. Қайталанған жазбаларда аккаунт дерегі сақталады.", "Import your exam goal, sample answers, and school materials. Existing account entries take precedence."],
  imported: ["Гостевые данные добавлены. Дождись статуса сохранения.", "Қонақ деректері қосылды. Сақтау аяқталғанша күт.", "Guest progress was added. Wait for confirmation that it has saved."],
  signOut: ["Выйти из аккаунта", "Аккаунттан шығу", "Sign out"],
  keepGuest: ["Продолжить без аккаунта", "Аккаунтсыз жалғастыру", "Continue without an account"],
} as const satisfies Record<string, Localized>;

export function AccountPage() {
  const user = useAccount();
  const { importGuest, syncStatus } = useProgress();
  const { locale, t } = useExamText();
  const word = (key: keyof typeof copy) => localize(copy[key], locale);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [google, setGoogle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<keyof typeof copy | null>(null);
  useEffect(() => {
    fetch("/api/auth-config")
      .then(response => response.json())
      .then(config => setGoogle(config.googleEnabled))
      .catch(() => {});
    if (new URLSearchParams(location.search).has("error"))
      // The error is signaled by the OAuth callback URL.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage("oauthError");
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    try {
      const result = mode === "register"
        ? await authClient.signUp.email({ email, password, name: String(fields.get("name")).trim() })
        : await authClient.signIn.email({ email, password });
      if (result.error) {
        setMessage(result.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "duplicate"
          : mode === "login" ? "loginError" : "registerError");
      } else {
        // Reload the provider under the new authenticated session.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        location.assign("/");
      }
    } catch {
      setMessage("networkError");
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.assign("/account");
    } catch {
      setMessage("signOutError");
      setBusy(false);
    }
  }
  async function signInGoogle() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await authClient.signIn.social({
        provider: "google", callbackURL: "/", errorCallbackURL: "/account?error=google",
      });
      if (result.error) setMessage("oauthError");
    } catch {
      setMessage("oauthError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="exam-page">
      <header className="exam-heading"><h1>{user ? t("account") : word("resume")}</h1><p>{word("description")}</p></header>
      {user ? (
        <section className="exam-panel exam-form">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <p role="status">{t(syncStatus)}</p>
          <p>{word("importHelp")}</p>
          <div className="exam-actions">
            <button className="button secondary" disabled={busy || syncStatus !== "savedAccount"} onClick={() => {
              if (importGuest()) setMessage("imported");
            }}>{word("importGuest")}</button>
            <button className="button secondary" disabled={busy || syncStatus !== "savedAccount"} onClick={() => void signOut()}>{word("signOut")}</button>
          </div>
          <Link href="/tree" className="text-link">{t("tree")} →</Link>
        </section>
      ) : (
        <section className="exam-panel exam-auth-form">
          <div className="track-tabs">
            {(["login", "register"] as const).map(id => (
              <button key={id} type="button" aria-pressed={mode === id} className={mode === id ? "active" : ""} onClick={() => {
                setMode(id);
                setMessage(null);
              }}>{word(id)}</button>
            ))}
          </div>
          <form className="exam-answer-form" onSubmit={submit}>
            {mode === "register" && <label>{word("name")}<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>}
            <label>{word("email")}<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
            <label>{word("password")}<input name="password" type="password" required minLength={10} maxLength={128}
              autoComplete={mode === "register" ? "new-password" : "current-password"} aria-describedby="password-help" /></label>
            <p id="password-help" className="exam-muted">{word("passwordHelp")}</p>
            <button className="button" disabled={busy}>{busy ? t("loading") : word(mode === "login" ? "login" : "create")}</button>
          </form>
          {google && <button className="button secondary" disabled={busy} onClick={() => void signInGoogle()}>{word("google")}</button>}
          <Link href="/" className="text-link">{word("keepGuest")} →</Link>
        </section>
      )}
      {message && <p className="feedback" role="status">{word(message)}</p>}
    </div>
  );
}
