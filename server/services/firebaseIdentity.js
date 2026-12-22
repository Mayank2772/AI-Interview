import { createRemoteJWKSet, customFetch, jwtVerify } from "jose";

const project = "interview-2cb6c";
const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
  { [customFetch]: (...args) => fetch(...args) },
);

export async function verifyFirebaseIdentity(token) {
  const { payload } = await jwtVerify(token, keys, {
    algorithms: ["RS256"],
    issuer: "https://securetoken.google.com/" + project,
    audience: project,
    requiredClaims: ["sub", "exp", "iat", "auth_time"],
    clockTolerance: 5,
  });
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128 ||
      typeof payload.auth_time !== "number" || payload.auth_time > now + 5 || payload.iat > now + 5) {
    throw Object.assign(new Error("Invalid Firebase claims"), { code: "ERR_JWT_CLAIM_VALIDATION_FAILED" });
  }
  return payload;
}
