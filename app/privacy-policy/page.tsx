import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { SITE_URL, SITE_NAME, CONTACT_EMAIL, DEFAULT_OG_IMAGE, TWITTER_HANDLE } from "@/lib/constants";
import { breadcrumbJsonLd } from "@/lib/seo";
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "Privacy Policy | CricCity",
  description:
    "Read CricCity's Privacy Policy to understand how we collect, use, and protect your information when you visit criccity.in.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
  openGraph: {
    title: "Privacy Policy — CricCity",
    description: "How CricCity collects, uses, and protects your information.",
    url: `${SITE_URL}/privacy-policy`,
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

export default function PrivacyPolicyPage() {
  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Privacy Policy" },
        ])) }}
      />
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 pt-4 pb-12 sm:px-6 md:pt-12 lg:px-8">
        <h1 className="text-h2 font-bold text-text-primary mb-2 text-center">Privacy Policy</h1>
        <p className="text-text-muted text-sm mb-10 text-center">Last Updated: August 28, 2026</p>

        <p className="text-text-secondary leading-relaxed mb-10">
          Welcome to CricCity (<strong className="text-text-primary">criccity.in</strong>). Your privacy
          matters to us. This Privacy Policy explains what information we collect, how we use it,
          and the choices you have.
        </p>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            1. Information We Collect
          </h2>
          <p className="text-text-secondary leading-relaxed mb-3">
            CricCity collects limited, mostly non-personal information to operate and improve the
            website:
          </p>

          <h3 className="text-text-primary font-semibold mt-4 mb-2">Analytics Data</h3>
          <p className="text-text-secondary leading-relaxed mb-2">
            When you visit CricCity with analytics cookies enabled, we collect usage data through
            Google Analytics and Vercel Analytics, including:
          </p>
          <ul className="text-text-secondary leading-relaxed space-y-1.5 list-disc list-inside mb-3">
            <li>Pages visited and time spent on each page</li>
            <li>Browser type and version</li>
            <li>Device type (mobile, desktop, tablet)</li>
            <li>Referring URLs</li>
            <li>General geographic location (country/city level, not precise location)</li>
          </ul>
          <p className="text-text-secondary leading-relaxed">
            Google Analytics data collection only occurs when you grant analytics consent through
            our cookie consent banner. Vercel Analytics collects anonymous, aggregated usage data
            in production.
          </p>

          <h3 className="text-text-primary font-semibold mt-4 mb-2">Search Queries</h3>
          <p className="text-text-secondary leading-relaxed">
            When you use the site search feature, your search queries are sent to our server to
            return results. We do not log or store individual search queries on our servers. Your
            recent searches are stored locally in your browser (localStorage) for convenience and
            are not transmitted to us.
          </p>

          <h3 className="text-text-primary font-semibold mt-4 mb-2">Contact Information</h3>
          <p className="text-text-secondary leading-relaxed">
            If you contact us by email, we receive the information you choose to provide (such as
            your email address and message content). This is used solely to respond to your enquiry.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            2. Cookies & Local Storage
          </h2>
          <p className="text-text-secondary leading-relaxed mb-3">
            CricCity uses cookies and browser local storage in the following ways:
          </p>
          <ul className="text-text-secondary leading-relaxed space-y-2 list-disc list-inside">
            <li>
              <strong className="text-text-primary">Cookie consent preferences</strong> — Your
              cookie choices (accept, reject, or custom preferences) are stored in your
              browser&apos;s localStorage so we can respect your decision on future visits.
            </li>
            <li>
              <strong className="text-text-primary">Recent searches</strong> — Your last few
              search queries are stored in localStorage for quick access. This data stays in
              your browser and is not sent to our servers.
            </li>
            <li>
              <strong className="text-text-primary">Google Analytics cookies</strong> — When you
              consent to analytics, Google Analytics sets cookies to distinguish unique visitors
              and track usage patterns. You can opt out through our cookie consent banner or
              your browser settings.
            </li>
          </ul>
          <p className="text-text-secondary leading-relaxed mt-3">
            You can manage your cookie preferences at any time using the &quot;Cookie
            Preferences&quot; button in the website footer, or by clearing your browser data.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            3. How We Use Your Information
          </h2>
          <ul className="text-text-secondary leading-relaxed space-y-2 list-disc list-inside">
            <li>To understand how visitors use the website and improve our content</li>
            <li>To identify which pages and features are most useful</li>
            <li>To respond to messages sent to our contact email</li>
            <li>To maintain and improve website performance</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            4. Third-Party Services
          </h2>
          <p className="text-text-secondary leading-relaxed mb-3">
            CricCity uses the following third-party services:
          </p>
          <ul className="text-text-secondary leading-relaxed space-y-2 list-disc list-inside">
            <li>
              <strong className="text-text-primary">Google Analytics</strong> — For website
              traffic analysis. Google may use this data in accordance with their own privacy
              policy. You can opt out via our cookie consent banner or visit{" "}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand hover:underline"
              >
                Google Analytics Opt-out
              </a>
              .
            </li>
            <li>
              <strong className="text-text-primary">Vercel</strong> — Our website hosting
              provider. Vercel may collect standard server logs (IP addresses, request
              timestamps) as part of its hosting infrastructure.
            </li>
            <li>
              <strong className="text-text-primary">Supabase</strong> — Our database provider,
              used to store cricket data (leagues, teams, players, venues, matches, statistics).
              Supabase does not store any personal user data on our behalf.
            </li>
          </ul>
          <p className="text-text-secondary leading-relaxed mt-3">
            We do not sell, trade, or share your personal information with third parties for
            marketing purposes.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            5. Third-Party Links
          </h2>
          <p className="text-text-secondary leading-relaxed">
            Our website may contain links to external websites, including social media platforms
            and official cricket organisation websites. CricCity is not responsible for the
            privacy practices or content of these third-party sites. We encourage you to review
            their privacy policies.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            6. Data Security
          </h2>
          <p className="text-text-secondary leading-relaxed">
            We take reasonable measures to protect the information associated with CricCity.
            Our website is served over HTTPS. However, no method of transmission over the
            internet is completely secure, and we cannot guarantee absolute security of any
            data.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            7. Children&apos;s Privacy
          </h2>
          <p className="text-text-secondary leading-relaxed">
            CricCity is not directed at children under the age of 13. We do not knowingly collect
            personal information from children. If you believe a child has provided us with
            personal information, please contact us and we will take steps to remove it.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            8. Your Rights
          </h2>
          <p className="text-text-secondary leading-relaxed">
            You can control analytics cookies through our cookie consent banner or your browser
            settings. You can clear locally stored data (recent searches, consent preferences)
            by clearing your browser&apos;s site data. If you have contacted us by email and wish
            to request deletion of your correspondence, please email us and we will accommodate
            your request.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            9. Changes to This Policy
          </h2>
          <p className="text-text-secondary leading-relaxed">
            We may update this Privacy Policy from time to time. Any updates will be posted on
            this page with a revised date. We encourage you to review this page periodically.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-text-primary mb-3 border-l-4 border-brand pl-3">
            10. Contact Us
          </h2>
          <p className="text-text-secondary leading-relaxed">
            If you have any questions about this Privacy Policy, please contact us at{" "}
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
