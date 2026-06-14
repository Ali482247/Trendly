export const authKeys = {
  all: ["auth"] as const,
  session: () => [...authKeys.all, "session"] as const,
  sessionNullable: () => [...authKeys.all, "sessionNullable"] as const,
  me: () => [...authKeys.all, "me"] as const,
};
