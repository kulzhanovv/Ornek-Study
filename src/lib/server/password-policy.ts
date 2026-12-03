import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import { adjacencyGraphs, dictionary as common } from "@zxcvbn-ts/language-common";
import { dictionary as english } from "@zxcvbn-ts/language-en";
import { APIError } from "better-auth/api";
import { maximumPasswordLength, minimumPasswordLength } from "../username-credentials";

const passwordStrength = new ZxcvbnFactory({
  dictionary: {
    ...common,
    ...english,
    ornek: ["ornekstudy", "ornek", "пароль", "құпиясөз", "администратор", "йцукенгшщз", "фывапролдж", "qwertyuiop"],
  },
  graphs: adjacencyGraphs,
  maxLength: maximumPasswordLength,
});

export function requireStrongPassword(password: string, userInputs: string[] = []) {
  if ([...password].length < minimumPasswordLength) {
    throw new APIError("BAD_REQUEST", { code: "SHORT_PASSWORD", message: "Use at least 10 characters." });
  }
  const normalized = password.normalize("NFKC").toLowerCase().trim();
  if (!normalized || /^(.+?)\1+$/su.test(normalized) || passwordStrength.check(normalized, userInputs).score < 3) {
    throw new APIError("BAD_REQUEST", { code: "WEAK_PASSWORD", message: "Choose a less predictable password." });
  }
}
