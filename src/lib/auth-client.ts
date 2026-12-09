// Auth client - connects to identity service API
// Falls back to mock mode if API is unavailable

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.revamak.dev/auth";

export type AuthProvider = "github" | "google" | "microsoft";
export type AuthIntent = "sign_in" | "sign_up" | "accept_invite";

export class AuthError extends Error {
  constructor(
    public reason: string,
    public retryAfter?: number
  ) {
    super(reason);
    this.name = "AuthError";
  }
}

// API helper
async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new AuthError(error.reason || "UNKNOWN_ERROR", error.retryAfter);
  }

  return response.json();
}

// Track failed attempts for account locking
let failedAttempts = 0;

function getLatency(): number {
  if (typeof window !== "undefined" && window.location.search.includes("mock=slow")) {
    return 3000;
  }
  return 400 + Math.random() * 400;
}

async function delay(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, getLatency()));
}

export async function signInWithPassword(params: {
  usernameOrEmail: string;
  password: string;
}): Promise<{ mfaRequired: boolean; session?: string }> {
  await delay();

  // Check for SSO enforced domains
  if (params.usernameOrEmail.endsWith("@sahelbank.com")) {
    throw new AuthError("SSO_ENFORCED");
  }

  // Check for account locked
  if (failedAttempts >= 5) {
    throw new AuthError("ACCOUNT_LOCKED", 900); // 15 minutes
  }

  // Check for MFA user
  if (params.usernameOrEmail === "mfa@northwind.health" && params.password === "correct-horse-battery") {
    failedAttempts = 0;
    return { mfaRequired: true };
  }

  // Correct password
  if (params.password === "correct-horse-battery") {
    failedAttempts = 0;
    return { mfaRequired: false, session: "mock_session_token" };
  }

  // Wrong password
  failedAttempts++;
  throw new AuthError("UNAUTHENTICATED");
}

export async function verifyMfa(params: { code: string }): Promise<{ session: string }> {
  await delay();

  if (params.code === "482913") {
    return { session: "mock_session_token" };
  }

  if (params.code === "000000") {
    throw new AuthError("CODE_EXPIRED");
  }

  throw new AuthError("CODE_INVALID");
}

export async function startOAuth(
  provider: AuthProvider,
  intent: AuthIntent,
  inviteToken?: string
): Promise<{ redirectUrl: string }> {
  // Build the callback URL for after OAuth completes (frontend callback)
  const callbackUrl = `${window.location.origin}/auth/callback/${provider}`;

  // Build the OAuth init URL with query params
  const params = new URLSearchParams({
    redirect_url: callbackUrl, // Backend expects 'redirect_url', not 'redirect_uri'
  });
  if (inviteToken) {
    params.set("invite_token", inviteToken);
  }

  // Call the backend OAuth init endpoint to get the provider auth URL
  const response = await apiRequest<{ auth_url: string; state: string }>(
    `/api/v1/auth/oauth/${provider}?${params.toString()}`
  );

  // Return the provider's auth URL for the frontend to redirect to
  return {
    redirectUrl: response.auth_url,
  };
}

export async function signUp(params: {
  displayName: string;
  username: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
  inviteToken?: string;
}): Promise<{ verificationSent: boolean }> {
  await delay();

  // Check SSO enforced
  if (params.email.endsWith("@sahelbank.com")) {
    throw new AuthError("SSO_ENFORCED");
  }

  // Check username taken
  if (params.username === "ama.owusu" || params.username === "admin") {
    throw new AuthError("USERNAME_TAKEN");
  }

  // Check email taken
  if (params.email === "taken@northwind.health") {
    throw new AuthError("EMAIL_TAKEN");
  }

  // Check password strength (simple mock check)
  if (params.password.length < 12) {
    throw new AuthError("WEAK_PASSWORD");
  }

  return { verificationSent: true };
}

export async function checkUsername(
  username: string
): Promise<{ available: boolean; reason?: string }> {
  await delay();

  if (username === "ama.owusu" || username === "admin") {
    return { available: false, reason: "That username is taken" };
  }

  return { available: true };
}

export async function verifyEmail(params: {
  email: string;
  code: string;
}): Promise<{ session: string }> {
  await delay();

  if (params.code === "482913") {
    return { session: "mock_session_token" };
  }

  if (params.code === "000000") {
    throw new AuthError("CODE_EXPIRED");
  }

  throw new AuthError("CODE_INVALID");
}

export async function resendVerification(
  email: string
): Promise<{ retryAfterSeconds: number }> {
  await delay();
  return { retryAfterSeconds: 42 };
}

export async function requestPasswordReset(
  usernameOrEmail: string
): Promise<void> {
  await delay();
  // Always resolves - never reveal if account exists
}

export async function resetPassword(params: {
  token: string;
  newPassword: string;
}): Promise<void> {
  await delay();

  if (params.token === "expired") {
    throw new AuthError("TOKEN_EXPIRED");
  }

  if (params.newPassword.length < 12) {
    throw new AuthError("WEAK_PASSWORD");
  }
}

export async function discoverSso(
  email: string
): Promise<{
  found: boolean;
  organizationName?: string;
  protocol?: string;
  enforced?: boolean;
}> {
  await delay();

  if (email.endsWith("@sahelbank.com")) {
    return {
      found: true,
      organizationName: "Sahel Bank",
      protocol: "SAML",
      enforced: true,
    };
  }

  return { found: false };
}

export async function startSso(
  connectionId: string
): Promise<{ redirectUrl: string }> {
  await delay();
  return { redirectUrl: `/auth/callback/sso?mock=1&connection=${connectionId}` };
}

export async function getInvite(token: string): Promise<{
  inviterName: string;
  workspaceName: string;
  workspaceKind: string;
  role: string;
  summary: string;
  expired: boolean;
}> {
  await delay();

  if (token === "expired") {
    return {
      inviterName: "Ama Owusu",
      workspaceName: "Northwind Clinics",
      workspaceKind: "Client workspace",
      role: "Engineer",
      summary: "3 endpoints, Accra + Lagos edge",
      expired: true,
    };
  }

  return {
    inviterName: "Ama Owusu",
    workspaceName: "Northwind Clinics",
    workspaceKind: "Client workspace",
    role: "Engineer",
    summary: "3 endpoints, Accra + Lagos edge",
    expired: false,
  };
}

export async function acceptInvite(token: string): Promise<{ workspaceId: string }> {
  await delay();
  return { workspaceId: "ws_northwind_clinics" };
}

export async function acceptInviteWithPassword(params: {
  token: string;
  name: string;
  username: string;
  password: string;
}): Promise<{ session: string }> {
  await delay();

  if (params.token === "expired") {
    throw new AuthError("TOKEN_EXPIRED");
  }

  if (params.username === "ama.owusu" || params.username === "admin") {
    throw new AuthError("USERNAME_TAKEN");
  }

  if (params.password.length < 12) {
    throw new AuthError("WEAK_PASSWORD");
  }

  return { session: "mock_session_token" };
}

export async function createWorkspace(params: {
  name: string;
  slug: string;
  mode: string;
}): Promise<{ workspace: { id: string; name: string; slug: string } }> {
  await delay();
  return {
    workspace: {
      id: `ws_${params.slug}`,
      name: params.name,
      slug: params.slug,
    },
  };
}

export async function createTarget(params: {
  kind: string;
}): Promise<{ installCommand: string }> {
  await delay();
  return {
    installCommand: `curl -fsSL get.revamak.app | sh -s -- --token rvk_${Math.random().toString(36).slice(2, 10)}`,
  };
}

// Track when listAgents was first called for mock timing
let listAgentsFirstCall: number | null = null;

export async function listAgents(): Promise<{
  agents: Array<{ id: string; name: string; status: string; gpus: string }>;
}> {
  await delay();

  if (listAgentsFirstCall === null) {
    listAgentsFirstCall = Date.now();
  }

  // Agent comes online after 6 seconds
  const elapsed = Date.now() - listAgentsFirstCall;
  if (elapsed >= 6000) {
    return {
      agents: [
        { id: "agent_1", name: "gpu-cluster-01", status: "online", gpus: "8× L40S" },
      ],
    };
  }

  return { agents: [] };
}

export async function inviteMembers(
  members: Array<{ email: string; role: string }>
): Promise<{ invites: Array<{ email: string; status: string }> }> {
  await delay();
  return {
    invites: members.map((m) => ({ email: m.email, status: "sent" })),
  };
}

export async function approveDeviceLogin(params: {
  userCode: string;
}): Promise<void> {
  await delay();
}

export async function signOut(): Promise<void> {
  await delay();
}

// Helper to get current session (for middleware)
export function getSession(): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (name === "rvk_mock_session") {
      return value;
    }
  }
  return null;
}

// Helper to set session cookie
export function setSession(token: string): void {
  document.cookie = `rvk_mock_session=${token}; path=/; max-age=${60 * 60 * 24 * 7}`;
}

// Helper to clear session cookie
export function clearSession(): void {
  document.cookie = "rvk_mock_session=; path=/; max-age=0";
}
