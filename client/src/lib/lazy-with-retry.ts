import { lazy, type ComponentType } from "react";

const RELOAD_FLAG_PREFIX = "chunk-reload:";

export function lazyWithRetry<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mirror React.lazy, which uses ComponentType<any> so components with required props still infer correctly
  T extends ComponentType<any>,
>(
  factory: () => Promise<{ default: T }>,
  key?: string
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const flag = `${RELOAD_FLAG_PREFIX}${key ?? factory.toString().slice(0, 64)}`;
    try {
      const mod = await factory();
      sessionStorage.removeItem(flag);
      return mod;
    } catch (err) {
      if (typeof window !== "undefined" && !sessionStorage.getItem(flag)) {
        sessionStorage.setItem(flag, "1");
        window.location.reload();
        return new Promise<never>(() => {});
      }
      throw err;
    }
  });
}
