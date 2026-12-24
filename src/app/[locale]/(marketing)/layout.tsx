import { CookieConsentBanner } from "@/components/shared";

import { generateMetadata as generateSeoMetadata } from "@/lib/seo";
import { calculateYearsOfProgramming } from "@/lib/utils/years-of-experience";

export const metadata = generateSeoMetadata({
  title: "Raphael Oliveira — Software Engineer",
  description: `Portfolio de Raphael de Oliveira Moura — Desenvolvedor fullstack que programa há mais de ${calculateYearsOfProgramming()} anos, com React, Node.js e TypeScript.`,
  path: "/",
});

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <CookieConsentBanner />
    </>
  );
}
