import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getCurrentAdapter, runWithTransaction } from "@better-auth/core/context";
import { APIError, createAuthEndpoint, createAuthMiddleware, formCsrfMiddleware, sensitiveSessionMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";
import { z } from "zod";
import { maximumPasswordLength, minimumPasswordLength, usernamePattern } from "../username-credentials";
import { requireStrongPassword } from "./password-policy";

const usernameField = z.string().trim().regex(usernamePattern).toLowerCase();
const passwordField = z.string().max(maximumPasswordLength);
const namespace = "ornek-username-recovery:";
const credentialDomain = "@username.ornek.invalid";

function recoveryPrefix(userId: string) {
  return namespace + userId + ":";
}

function recoveryIdentifier(userId: string, code: string) {
  const hash = createHash("sha256").update(code.replace(/[\s-]/g, "").toLowerCase()).digest("hex");
  return recoveryPrefix(userId) + hash;
}

function createRecoveryCodes(userId: string) {
  return Array.from({ length: 5 }, () => {
    const code = randomBytes(16).toString("hex").match(/.{4}/g)!.join("-");
    return { code, identifier: recoveryIdentifier(userId, code), value: userId };
  });
}

function invalidCode() {
  return new APIError("BAD_REQUEST", { code: "INVALID_RECOVERY_CODE", message: "Invalid or used recovery code." });
}

export function usernameAccounts() {
  return {
    id: "ornek-username-accounts",
    hooks: {
      before: [{
        matcher: ctx => ["/sign-up/email", "/update-user", "/change-password", "/reset-password", "/set-password"].includes(ctx.path ?? ""),
        handler: createAuthMiddleware(async ctx => {
          if (["/sign-up/email", "/update-user"].includes(ctx.path ?? "") && ctx.body
            && ("username" in ctx.body || "displayUsername" in ctx.body)) {
            throw new APIError("BAD_REQUEST", { message: "Create usernames through the username registration form." });
          }
          if (ctx.path === "/sign-up/email" && typeof ctx.body?.email === "string"
            && ctx.body.email.toLowerCase().endsWith(credentialDomain)) {
            throw new APIError("BAD_REQUEST", { message: "Use a real email address for email registration." });
          }
          const nextPassword = ctx.body?.newPassword;
          if (typeof nextPassword === "string" && [...nextPassword].length >= minimumPasswordLength && nextPassword.length <= maximumPasswordLength) {
            requireStrongPassword(nextPassword);
          }
        }),
      }],
    },
    endpoints: {
      registerUsername: createAuthEndpoint("/register-username", {
        method: "POST",
        use: [formCsrfMiddleware],
        body: z.object({
          username: usernameField,
          name: z.string().trim().min(2).max(60),
          password: passwordField,
        }),
      }, async ctx => {
        const { username, name, password } = ctx.body;
        requireStrongPassword(password, [username, name]);
        const { internalAdapter, adapter } = ctx.context;
        const passwordHash = await ctx.context.password.hash(password);
        const created = await runWithTransaction(adapter, async () => {
          const tx = await getCurrentAdapter(adapter);
          if (await tx.findOne({ model: "user", where: [{ field: "username", value: username }] })) {
            throw new APIError("CONFLICT", { code: "USERNAME_TAKEN", message: "This username is already taken." });
          }
          // Better Auth requires a unique email field. This identifier never receives mail.
          const user = await internalAdapter.createUser({
            email: randomUUID() + credentialDomain,
            emailVerified: true,
            name,
            username,
          }, { method: "email-password" });
          await internalAdapter.linkAccount({
            userId: user.id,
            providerId: "credential",
            accountId: user.id,
            password: passwordHash,
          });
          const recovery = createRecoveryCodes(user.id);
          const expiresAt = new Date("9999-01-01T00:00:00Z");
          for (const { identifier, value } of recovery) {
            await internalAdapter.createVerificationValue({ identifier, value, expiresAt });
          }
          return recovery.map(entry => entry.code);
        });
        ctx.setHeader("Cache-Control", "no-store");
        return ctx.json({ recoveryCodes: created });
      }),

      recoverUsername: createAuthEndpoint("/recover-username", {
        method: "POST",
        use: [formCsrfMiddleware],
        body: z.object({
          username: usernameField,
          code: z.string().max(80).regex(/^[a-fA-F0-9\s-]+$/),
          password: passwordField,
        }),
      }, async ctx => {
        const { username, code, password } = ctx.body;
        requireStrongPassword(password, [username]);
        const { internalAdapter, adapter } = ctx.context;
        const user = await adapter.findOne<{ id: string }>({
          model: "user", where: [{ field: "username", value: username }],
        });
        if (!user) throw invalidCode();
        const identifier = recoveryIdentifier(user.id, code);
        const record = await internalAdapter.findVerificationValue(identifier);
        if (!record || record.value !== user.id) throw invalidCode();

        const passwordHash = await ctx.context.password.hash(password);
        await runWithTransaction(adapter, async () => {
          const tx = await getCurrentAdapter(adapter);
          const removed = await tx.deleteMany({
            model: "verification",
            where: [
              { field: "identifier", value: identifier },
              { field: "value", value: user.id },
              { field: "expiresAt", operator: "gt", value: new Date() },
            ],
          });
          if (removed !== 1) throw invalidCode();
          await internalAdapter.deleteUserSessions(user.id);
          await internalAdapter.updatePassword(user.id, passwordHash);
        });
        return ctx.json({ success: true });
      }),

      renewRecoveryCodes: createAuthEndpoint("/renew-recovery-codes", {
        method: "POST",
        use: [sensitiveSessionMiddleware],
        body: z.object({ password: passwordField }),
      }, async ctx => {
        const { user } = ctx.context.session;
        const { internalAdapter, adapter } = ctx.context;
        const account = await internalAdapter.findCredentialAccount(user.id);
        if (!user.email.endsWith(credentialDomain) || !account?.password
          || !await ctx.context.password.verify({ hash: account.password, password: ctx.body.password })) {
          throw new APIError("UNAUTHORIZED", { code: "INVALID_PASSWORD", message: "Incorrect password." });
        }
        const recovery = createRecoveryCodes(user.id);
        await runWithTransaction(adapter, async () => {
          const tx = await getCurrentAdapter(adapter);
          await tx.deleteMany({
            model: "verification",
            where: [{ field: "identifier", operator: "starts_with", value: recoveryPrefix(user.id) }],
          });
          const expiresAt = new Date("9999-01-01T00:00:00Z");
          for (const { identifier, value } of recovery) {
            await internalAdapter.createVerificationValue({ identifier, value, expiresAt });
          }
        });
        ctx.setHeader("Cache-Control", "no-store");
        return ctx.json({ recoveryCodes: recovery.map(entry => entry.code) });
      }),
    },
  } satisfies BetterAuthPlugin;
}
