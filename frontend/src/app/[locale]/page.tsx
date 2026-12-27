import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/config";
import Dashboard from "@/components/sections/Dashboard";
import Hero from "@/components/sections/Hero";
import Customers from "@/components/sections/Customers";
import Features from "@/components/sections/Features";
import Platform from "@/components/sections/Platform";
import HowItWorks from "@/components/sections/HowItWorks";
import Telegram from "@/components/sections/Telegram";
import Plans from "@/components/sections/Plans";
import CtaSections from "@/components/sections/CtaSections";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dict = await getDictionary(locale as Locale);

  return (
    <main className="pb-4">
      <Hero dict={dict} locale={locale} />
      <Customers dict={dict} />
      <Features dict={dict} />
      <Platform dict={dict} />
      <Dashboard dict={dict} />
      <HowItWorks dict={dict} />
      <Telegram dict={dict} locale={locale} />
      <Plans dict={dict} locale={locale} />
      <CtaSections dict={dict} locale={locale} />
    </main>
  );
}
