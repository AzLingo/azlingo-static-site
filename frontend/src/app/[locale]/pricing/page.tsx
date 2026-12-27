import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/config";
import { getPageTitle } from "@/i18n/page-titles";
import Plans from "@/components/sections/Plans";

async function resolve(params: Promise<{ locale: string }>, slug: string) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const title = getPageTitle(dict, slug);
  return { locale, dict, title };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { title } = await resolve(params, "pricing");
  return { title: `${title} | AzLingo` };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale, dict, title } = await resolve(params, "pricing");
  return <main><h1 className="sr-only">{title}</h1><Plans dict={dict} locale={locale}/></main>;
}
