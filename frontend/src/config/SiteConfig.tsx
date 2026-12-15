import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { publicAsset } from "./assets";
export interface SiteConfig {
  applicationFormUrl: string;
  contactFormUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
}
interface ConfigState {
  config: SiteConfig | null;
  loading: boolean;
  error: Error | null;
  retry: () => void;
}
export const emptyConfig: SiteConfig = {
  applicationFormUrl: "",
  contactFormUrl: "",
  contactEmail: "",
  contactPhone: "",
  contactLocation: "",
};
export function parseSiteConfig(value: unknown): SiteConfig {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid site configuration");
  const result = { ...emptyConfig };
  for (const key of Object.keys(result) as (keyof SiteConfig)[]) {
    const field = (value as Record<string, unknown>)[key];
    if (field !== undefined && typeof field !== "string")
      throw new Error("Invalid site configuration");
    result[key] = (field as string | undefined)?.trim() || "";
  }
  for (const key of ["applicationFormUrl", "contactFormUrl"] as const) {
    if (result[key]) {
      const url = new URL(result[key]);
      if (url.protocol !== "https:" || url.username || url.password)
        throw new Error("Form links must use HTTPS");
    }
  }
  if (
    result.contactEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.contactEmail)
  )
    throw new Error("Invalid contact email");
  return result;
}
const Context = createContext<ConfigState>({
  config: null,
  loading: true,
  error: null,
  retry: () => {},
});
export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => setRevision((v) => v + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(publicAsset("site-config.json"), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return parseSiteConfig(await response.json());
      })
      .then((value) => {
        if (!controller.signal.aborted) setConfig(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setConfig(null);
          setError(
            new Error(
              "Contact options are temporarily unavailable. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);
  return (
    <Context.Provider value={{ config, loading, error, retry }}>
      {children}
    </Context.Provider>
  );
}
export function useSiteConfig() {
  return useContext(Context);
}
