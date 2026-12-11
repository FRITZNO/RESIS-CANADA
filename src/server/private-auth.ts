import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { twoFactor } from "better-auth/plugins/two-factor";
import type { Pool } from "pg";

export function createPrivateAuth(database: Pool, origin: string, secret: string) {
  return betterAuth({
    appName: "RESIS",
    baseURL: origin,
    secret,
    trustedOrigins: [origin],
    database,
    user: { modelName: "resis_auth_user" },
    account: { modelName: "resis_auth_account" },
    verification: { modelName: "resis_auth_verification" },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 14,
      maxPasswordLength: 128,
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => {
            const active = await database.query(
              "SELECT 1 FROM public.resis_member_profiles WHERE user_id = $1 AND active",
              [session.userId],
            );
            if (active.rowCount !== 1) return false;
            const path = context?.path;
            return { data: {
              ...session,
              expiresAt: new Date(Math.min(session.expiresAt.getTime(), Date.now() + 8 * 60 * 60 * 1000)),
              mfaVerified: path === "/two-factor/verify-totp" || path === "/two-factor/verify-backup-code",
            } };
          },
        },
      },
    },
    session: {
      modelName: "resis_auth_session",
      expiresIn: 8 * 60 * 60,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
      additionalFields: {
        mfaVerified: { type: "boolean", defaultValue: false, input: false },
      },
    },
    advanced: {
      cookiePrefix: "resis-prive-mfa",
      useSecureCookies: origin.startsWith("https:"),
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "resis_auth_rate_limit",
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/two-factor/verify-totp": { window: 60, max: 8 },
        "/two-factor/verify-backup-code": { window: 60, max: 5 },
      },
    },
    // Ce plugin sert au provisionnement par un opérateur. Sa route HTTP n’est pas exposée.
    plugins: [admin(), twoFactor({
      issuer: "RESIS",
      twoFactorTable: "resis_auth_two_factor",
      backupCodeOptions: { storeBackupCodes: "encrypted" },
    })],
    logger: { disabled: true },
  });
}
