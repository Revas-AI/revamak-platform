// Copy and sample data for the auth + onboarding screens

export const authProviders = ["GitHub", "Google", "Microsoft"] as const;

export const authCopy = {
  signIn: {
    title: "Sign in to Revamak",
    sub: "Welcome back. Pick up where your last sweep left off.",
    divider: "or use your username",
    footer: ["New to Revamak?", "Create an account"],
  },
  signUp: {
    title: "Create your account",
    sub: "Free for one engineer on your own GPUs. No card needed.",
    passwordHint: "12+ characters, with a number or symbol",
    terms: "I agree to the Terms of Service and Privacy Policy",
  },
  verify: {
    title: "Check your inbox",
    sub: (email: string) =>
      `We sent a 6-digit code to ${email}. It expires in 10 minutes.`,
  },
  forgot: {
    title: "Reset your password",
    sub: "Enter your username or email and we'll send a reset link.",
    done: "If an account matches, a reset link is on its way.",
  },
  reset: {
    title: "Choose a new password",
    sub: (user: string) =>
      `For ${user}. You'll be signed out on other devices.`,
  },
  sso: {
    title: "Sign in with SSO",
    sub: "Use your work email and we'll send you to your company's identity provider.",
    detected: { company: "Sahel Bank", protocol: "SAML · enforced for this domain" },
  },
  invite: {
    inviter: "Ama Owusu",
    initials: "AO",
    workspace: "Northwind Clinics",
    meta: "Client workspace · role: Engineer · 3 endpoints, Accra + Lagos edge",
  },
  brand: {
    line: "Make every token cheaper.",
    proof: "$0.90 → $0.33",
    proofNote: "per 1M tokens · support-classifier, after one sweep",
    footer: "Built in Accra, for teams everywhere",
  },
  onboarding: {
    modes: [
      {
        id: "optimize",
        title: "Optimize",
        body: "Find the cheapest config that meets your latency and quality targets.",
      },
      {
        id: "forward-deployed",
        title: "Forward deployed",
        body: "Run one proven pipeline across many client workspaces, with one bill each.",
      },
      {
        id: "operate",
        title: "Operate",
        body: "Watch live models against their benchmarks, roll back and plan capacity.",
      },
    ],
    compute: [
      {
        id: "own",
        title: "Your own GPUs",
        body: "Install the Revamak agent on a server or cluster. Free plan.",
        command: "curl -fsSL get.revamak.app | sh -s -- --token <token>",
      },
      {
        id: "cloud",
        title: "Cloud account",
        body: "Connect AWS, Google Cloud or Azure with a scoped role.",
      },
      {
        id: "pool",
        title: "Revamak shared pool",
        body: "Pay per GPU-hour on L40S, A100 and H100. No setup.",
      },
    ],
    roles: ["Engineer", "Admin", "Viewer"],
  },
};

export const errorCopy: Record<string, string> = {
  UNAUTHENTICATED: "Wrong username or password",
  ACCOUNT_LOCKED:
    "Too many attempts. Try again in 15 minutes or reset your password.",
  SSO_ENFORCED: "Your company requires SSO.",
  EMAIL_TAKEN: "An account with this email already exists. Sign in instead.",
  USERNAME_TAKEN: "That username is taken",
  WEAK_PASSWORD: "Use 12+ characters, with a number or symbol",
  CODE_INVALID: "That code isn't right",
  CODE_EXPIRED: "That code has expired",
  TOKEN_EXPIRED: "This link has expired",
  SIGNIN_METHOD_DISABLED:
    "This workspace doesn't allow that sign-in method. Use another one.",
  SSO_NOT_FOUND: "No SSO connection for this domain",
  RATE_LIMITED: "Too many tries. Try again in a moment.",
};

export const sampleSso = {
  email: "kwame@sahelbank.com",
  found: true,
  organizationName: "Sahel Bank",
  protocol: "saml",
  enforced: true,
};

export const sampleVerify = {
  email: "ama@northwind.health",
  retryAfterSeconds: 42,
};
