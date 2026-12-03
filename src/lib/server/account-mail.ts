import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import nodemailer from "nodemailer";
import type { WorkspaceLocale } from "../workspace/data";

const messages = {
  verify: {
    ru: ["Подтверди почту в Ornek Study", "Открой ссылку в течение часа, чтобы подтвердить почту."],
    kk: ["Ornek Study поштаңды раста", "Поштаңды растау үшін сілтемені бір сағат ішінде аш."],
    en: ["Confirm your Ornek Study email", "Open the link within an hour to confirm your email address."],
  },
  reset: {
    ru: ["Сброс пароля Ornek Study", "Открой ссылку в течение 30 минут, чтобы задать новый пароль."],
    kk: ["Ornek Study құпиясөзін қалпына келтіру", "Жаңа құпиясөз орнату үшін сілтемені 30 минут ішінде аш."],
    en: ["Reset your Ornek Study password", "Open the link within 30 minutes to choose a new password."],
  },
} satisfies Record<string, Record<WorkspaceLocale, [string, string]>>;

const unsolicited = {
  ru: "Если ты ничего не запрашивал, просто проигнорируй письмо.",
  kk: "Бұл әрекетті сұрамаған болсаң, хатты елеме.",
  en: "If you did not request this, you can ignore this email.",
};

type Mail = {
  kind: keyof typeof messages;
  email: string;
  url: string;
  request?: Request;
};

const origin = new URL(process.env.BETTER_AUTH_URL || process.env.URL || "http://127.0.0.1:3000");
export const appOrigin = origin.origin;
export const localOrigin = ["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname);
const smtpUrl = process.env.ORNEK_SMTP_URL?.trim();
const sender = process.env.ORNEK_MAIL_FROM?.trim();
const useOutbox = localOrigin && process.env.ORNEK_MAIL_OUTBOX === "1";
export const accountMailMode = smtpUrl && sender ? "smtp" : useOutbox ? "outbox" : "none";
export const emailEnabled = accountMailMode !== "none";

let smtp: ReturnType<typeof nodemailer.createTransport> | undefined;

export async function sendAccountMail({ kind, email, url, request }: Mail) {
  const language = request?.headers.get("X-Ornek-Locale");
  const locale = language === "kk" || language === "en" ? language : "ru";
  const [subject, instruction] = messages[kind][locale];
  const text = [instruction, url, unsolicited[locale]].join("\n\n");

  if (smtpUrl && sender) {
    const server = new URL(smtpUrl);
    if (!["smtp:", "smtps:"].includes(server.protocol))
      throw new Error("ORNEK_SMTP_URL must use smtp or smtps.");
    smtp ??= nodemailer.createTransport({
      host: server.hostname,
      port: Number(server.port || (server.protocol === "smtps:" ? 465 : 587)),
      secure: server.protocol === "smtps:",
      requireTLS: server.protocol === "smtp:",
      auth: server.username ? { user: decodeURIComponent(server.username), pass: decodeURIComponent(server.password) } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    try {
      await smtp.sendMail({ from: sender, to: email, subject, text });
    } catch {
      throw new Error("Ornek Study could not deliver account mail. Check the SMTP configuration and sender.");
    }
    return;
  }

  if (!useOutbox) throw new Error("Account mail is not configured.");
  const outbox = join(process.env.ORNEK_DATA_DIR || "data", "mail");
  await mkdir(outbox, { recursive: true, mode: 0o700 });
  await writeFile(join(outbox, randomUUID() + ".json"), JSON.stringify({ email, kind, subject, text, url }), {
    flag: "wx",
    mode: 0o600,
  });
}
