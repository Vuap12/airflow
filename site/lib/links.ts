import type { Lang } from "@/lib/copy";

/** Where the site lives. */
export const SITE_URL = "https://www.airflow.computer";

/** GitHub repository. */
export const REPO_URL = "https://github.com/galfrevn/airflow";

/** The newest release, with its installer. */
export const RELEASES_URL = `${REPO_URL}/releases/latest`;

/** Every benchmark run, with its cost and conditions. */
export const NUMBERS_URL = `${REPO_URL}/blob/main/documentation/BENCHMARKS.md`;

/** Who makes it, on X. */
export const MAKER_URL = "https://x.com/galfrevn";

/** Our own address for the newest installer. */
export const DOWNLOAD_PATH = "/download/";

export type Route = "home" | "benchmarks";

const PATHS: Record<Lang, Record<Route, string>> = {
  en: { home: "/", benchmarks: "/benchmarks/" },
  es: { home: "/es/", benchmarks: "/es/benchmarks/" },
};

/** Where a page of the site lives in one language. */
export function pathOf(route: Route, lang: Lang): string {
  return PATHS[lang][route];
}
