import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { SITE_URL, SITE_NAME, CONTACT_EMAIL, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants";
import { breadcrumbJsonLd } from "@/lib/seo";
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "Terms of Use | CricCity",
  description:
    "Read CricCity's Terms of Use to understand the rules, responsibilities, and guidelines for using criccity.in.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: "Terms of Use — CricCity",
    description: "Rules, responsibilities, and guidelines for using criccity.in.",
    url: `${SITE_URL}/terms`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    site: TWITTER_HANDLE,
  },
};

export default function TermsOfUsePage() {
  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Terms of Use" },
        ])) }}
      />
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 pt-4 pb-12 sm:px-6 md:pt-12 lg:px-8">
        <h1 className="text-h2 font-bold text-text-primary mb-2 text-center">Terms of Use</h1>
        <p className="text-text-muted text-sm mb-10 text-center">Last Updated: August 28, 2026</p>

        <p className="text-text-secondary leading-relaxed mb-10">
          Welcome to CricCity (<strong className="text-text-primary">criccity.in</strong>). By accessing
          or using our website, you agree to be bound by these Terms of Use. Please read them
          carefully. If you do not agree to these terms, please do not use CricCity.
        </p>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            1. Acceptance of Terms
          </h2>
          <p className="text-text-secondary leading-relaxed">
            By visiting, browsing, or using any part of criccity.in, you confirm that you are at
            least 13 years of age and agree to comply with these Terms of Use and our{" "}
            <Link href="/privacy-policy" className="text-brand hover:underline">
              Privacy Policy
            </Link>
            . These terms apply to all visitors and users who access the website.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            2. About CricCity
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity is a cricket information website that provides statistics, league coverage,
            team profiles, venue information, fixtures, match results, scorecards, and editorial
            blog content. CricCity is{" "}
            <strong className="text-text-primary">not</strong> a live score provider, sports betting
            platform, or official representative of any cricket board, league, or franchise.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            3. Content Accuracy
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity strives to provide accurate and up-to-date cricket information. However, we
            do not guarantee the completeness or accuracy of any content on our platform. Cricket
            schedules, team squads, statistics, and league details may change without notice.
            Where important decisions depend on this information, we recommend verifying through
            official sources such as the ICC, BCCI, or the respective league&apos;s official channels.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            4. Intellectual Property
          </h2>
          <p className="text-text-secondary leading-relaxed">
            All original content on CricCity — including articles, blog posts, graphics, logos,
            icons, and design elements — is the property of CricCity and is protected under
            applicable copyright and intellectual property laws. You may not reproduce, distribute,
            or republish our content without prior written permission. You are welcome to share
            links to our pages.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            5. User Conduct
          </h2>
          <p className="text-text-secondary leading-relaxed mb-3">
            When using CricCity, you agree not to:
          </p>
          <ul className="text-text-secondary leading-relaxed space-y-2 list-disc list-inside">
            <li>Use the website for any unlawful or fraudulent purpose</li>
            <li>Attempt to hack, disrupt, or damage any part of the platform</li>
            <li>Copy or reproduce our content without permission</li>
            <li>Use automated bots or scrapers to extract data from our site</li>
            <li>Interfere with the normal operation of the website</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            6. Third-Party Links
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity may contain links to third-party websites, including social media platforms
            and official cricket board websites. These links are provided for convenience and
            reference. CricCity is not responsible for the content, privacy practices, or terms
            of any third-party website.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            7. Disclaimer of Warranties
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity is provided on an{" "}
            <strong className="text-text-primary">&quot;as is&quot; and &quot;as available&quot;</strong> basis
            without any warranties of any kind, either express or implied. We do not warrant that
            the website will be uninterrupted, error-free, or free of harmful components. Your use
            of the platform is at your own risk.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            8. Limitation of Liability
          </h2>
          <p className="text-text-secondary leading-relaxed">
            To the fullest extent permitted by law, CricCity shall not be liable for any direct,
            indirect, incidental, or consequential damages arising from your use of the website,
            reliance on any content, or inability to access the platform.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            9. Privacy
          </h2>
          <p className="text-text-secondary leading-relaxed">
            Your use of CricCity is also governed by our{" "}
            <Link href="/privacy-policy" className="text-brand hover:underline">
              Privacy Policy
            </Link>
            , which explains how we collect and use information. Please review it to understand
            our data practices.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            10. Modifications to Terms
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity reserves the right to update or modify these Terms of Use at any time.
            Changes will be effective immediately upon posting on this page with an updated date.
            Continued use of the website after any changes constitutes your acceptance of the
            revised terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            11. Governing Law
          </h2>
          <p className="text-text-secondary leading-relaxed">
            These Terms of Use shall be governed by and construed in accordance with the laws of
            India. Any disputes arising from the use of CricCity shall be subject to the
            exclusive jurisdiction of the courts located in Telangana, India.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            12. Contact Us
          </h2>
          <p className="text-text-secondary leading-relaxed">
            If you have any questions about these Terms of Use, please contact us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-brand hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </article>

      <Footer />
    </PageWrapper>
  );
}
