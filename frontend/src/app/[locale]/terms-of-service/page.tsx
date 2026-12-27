import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/config";
import { getPageTitle } from "@/i18n/page-titles";
import PagePlaceholder from "@/components/ui/PagePlaceholder";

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
  const { title } = await resolve(params, "terms-of-service");
  return { title: `${title} | AzLingo` };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale, dict, title } = await resolve(params, "terms-of-service");
  return <PagePlaceholder slug="terms-of-service" dict={dict} locale={locale} title={title} />;
}
