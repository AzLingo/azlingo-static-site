import "server-only";
import type { Locale } from "./config";

const dictionaries = {
  az: () => import("./messages/az.json").then((m) => m.default),
  en: () => import("./messages/en.json").then((m) => m.default),
  ru: () => import("./messages/ru.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)[Locale]>>;

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
