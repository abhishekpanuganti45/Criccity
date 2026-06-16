import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use | CricCity",
  description:
    "Read CricCity's Terms of Use to understand the rules, responsibilities, and guidelines for using criccity.in.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://criccity.in/terms",
  },
};

export default function TermsOfUsePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <h1 className="text-4xl font-bold text-black mb-2">Terms of Use</h1>
        <p className="text-gray-500 text-sm mb-10">Last Updated: June 2026</p>

        <p className="text-gray-700 leading-relaxed mb-10">
          Welcome to CricCity (<strong className="text-black">criccity.in</strong>). By accessing
          or using our website, you agree to be bound by these Terms of Use. Please read them
          carefully before using our platform. If you do not agree to these terms, please do not
          use CricCity.
        </p>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            1. Acceptance of Terms
          </h2>
          <p className="text-gray-600 leading-relaxed">
            By visiting, browsing, or using any part of criccity.in, you confirm that you are at
            least 13 years of age and agree to comply with these Terms of Use and our Privacy
            Policy. These terms apply to all visitors, users, and anyone who accesses the website.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            2. About CricCity
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity is a cricket fan culture and information platform providing cricket stats,
            league guides, player profiles, fan insights, and community content. CricCity is{" "}
            <strong className="text-black">not</strong> a live score provider, sports betting
            platform, or official representative of any cricket board, league, or franchise.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            3. Intellectual Property
          </h2>
          <p className="text-gray-600 leading-relaxed">
            All content on CricCity — including but not limited to articles, blog posts, graphics,
            logos, icons, stat cards, and design elements — is the property of CricCity and is
            protected under applicable copyright and intellectual property laws. You may not
            reproduce, distribute, or use our content without prior written permission. You are
            welcome to share links to our pages.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            4. User Conduct
          </h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            When using CricCity, you agree not to:
          </p>
          <ul className="text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
            <li>Use the website for any unlawful or fraudulent purpose</li>
            <li>Attempt to hack, scrape, or damage any part of the platform</li>
            <li>Copy or reproduce our content without permission</li>
            <li>Spread misinformation or false cricket-related content</li>
            <li>Harass, abuse, or harm other users or our team</li>
            <li>Use automated bots to access or collect data from our site</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            5. Content Accuracy
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity strives to provide accurate and up-to-date cricket information. However, we
            do not guarantee the completeness or accuracy of any content on our platform. Cricket
            schedules, player availability, stats, and league details may change. Always verify
            critical information through official sources such as BCCI, ICC, or the respective
            league&apos;s official channels.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            6. Third-Party Links & Affiliate Disclaimers
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity may contain links to third-party websites including fantasy sports platforms
            such as Dream11, MPL, and My11Circle. These are affiliate links and we may earn a
            commission if you register or make a purchase through them, at no extra cost to you.
            CricCity is not responsible for the content, privacy practices, or terms of any
            third-party website. Participation in fantasy sports involves financial risk — please
            play responsibly.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            7. Advertising
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity may display advertisements through Google AdSense and other advertising
            networks. These ads are served by third parties and CricCity is not responsible for
            their content. Ad content does not reflect the views or endorsement of CricCity.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            8. Disclaimer of Warranties
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity is provided on an{" "}
            <strong className="text-black">&quot;as is&quot; and &quot;as available&quot;</strong> basis without any
            warranties of any kind, either express or implied. We do not warrant that the website
            will be uninterrupted, error-free, or free of viruses or other harmful components.
            Your use of the platform is entirely at your own risk.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            9. Limitation of Liability
          </h2>
          <p className="text-gray-600 leading-relaxed">
            To the fullest extent permitted by law, CricCity and its team shall not be liable for
            any direct, indirect, incidental, or consequential damages arising from your use of
            the platform, reliance on any content, or inability to access the website. This
            includes any losses related to fantasy sports decisions made based on content found
            on CricCity.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            10. Privacy
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Your use of CricCity is also governed by our{" "}
            <Link href="/privacy-policy" className="text-yellow-600 hover:underline">
              Privacy Policy
            </Link>
            , which is incorporated into these Terms of Use by reference. Please review it to
            understand our data practices.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            11. Modifications to Terms
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity reserves the right to update or modify these Terms of Use at any time
            without prior notice. Changes will be effective immediately upon posting on this page
            with an updated date. Continued use of the website after any changes constitutes your
            acceptance of the new terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            12. Governing Law
          </h2>
          <p className="text-gray-600 leading-relaxed">
            These Terms of Use shall be governed by and construed in accordance with the laws of
            India. Any disputes arising from the use of CricCity shall be subject to the
            exclusive jurisdiction of the courts located in Telangana, India.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            13. Contact Us
          </h2>
          <p className="text-gray-600 leading-relaxed">
            If you have any questions about these Terms of Use, please contact us at{" "}
            <a
              href="mailto:teamcriccity@gmail.com"
              className="text-yellow-600 hover:underline"
            >
              teamcriccity@gmail.com
            </a>
            . We typically respond within 2–3 business days.
          </p>
        </section>
      </article>

      <Footer />
    </main>
  );
}