import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const ACCESS_KEY = "judify_access_token";
const REFRESH_KEY = "judify_refresh_token";

const isWeb = Platform.OS === "web";

function hasSecureStore(): boolean {
  return (
    typeof SecureStore.getItemAsync === "function" &&
    typeof SecureStore.setItemAsync === "function" &&
    typeof SecureStore.deleteItemAsync === "function"
  );
}

/** SecureStore only accepts strings. */
function asTokenString(value: unknown, field: string): string {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }

  if (value == null || value === "") {
    throw new Error(
      `API response is missing "${field}". Confirm EXPO_PUBLIC_API_URL points to the Judify /api/v1 base.`
    );
  }

  throw new Error(
    `The "${field}" field must be a string for SecureStore. Received: ${typeof value}.`
  );
}

/** Extract tokens from snake_case or camelCase payloads. */
export function parseAuthTokensPayload(raw: unknown): {
  access_token: string;
  refresh_token: string;
} {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid authentication response.");
  }

  const payload = raw as Record<string, unknown>;
  const access = payload.access_token ?? payload.accessToken;
  const refresh = payload.refresh_token ?? payload.refreshToken;

  return {
    access_token: asTokenString(access, "access_token"),
    refresh_token: asTokenString(refresh, "refresh_token"),
  };
}

export async function getAccessToken(): Promise<string | null> {
  if (isWeb && typeof localStorage !== "undefined") {
    return localStorage.getItem(ACCESS_KEY);
  }
  try {
    if (hasSecureStore()) {
      return await SecureStore.getItemAsync(ACCESS_KEY);
    }
    return null;
  } catch {
    return null;
  }
}

export async function getRefreshToken(): Promise<string | null> {
  if (isWeb && typeof localStorage !== "undefined") {
    return localStorage.getItem(REFRESH_KEY);
  }
  try {
    if (hasSecureStore()) {
      return await SecureStore.getItemAsync(REFRESH_KEY);
    }
    return null;
  } catch {
    return null;
  }
}

export async function setTokens(access: string, refresh: string): Promise<void> {
  const accessValue = asTokenString(access, "access_token");
  const refreshValue = asTokenString(refresh, "refresh_token");

  if (isWeb && typeof localStorage !== "undefined") {
    localStorage.setItem(ACCESS_KEY, accessValue);
    localStorage.setItem(REFRESH_KEY, refreshValue);
    return;
  }

  if (hasSecureStore()) {
    await SecureStore.setItemAsync(ACCESS_KEY, accessValue);
    await SecureStore.setItemAsync(REFRESH_KEY, refreshValue);
  }
}

export async function setAccessToken(access: string): Promise<void> {
  const accessValue = asTokenString(access, "access_token");

  if (isWeb && typeof localStorage !== "undefined") {
    localStorage.setItem(ACCESS_KEY, accessValue);
    return;
  }

  if (hasSecureStore()) {
    await SecureStore.setItemAsync(ACCESS_KEY, accessValue);
  }
}

export async function clearTokens(): Promise<void> {
  if (isWeb && typeof localStorage !== "undefined") {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    return;
  }

  if (hasSecureStore()) {
    await SecureStore.deleteItemAsync(ACCESS_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  }
}
