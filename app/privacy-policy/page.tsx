import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | CricCity",
  description:
    "Read CricCity&apos;s Privacy Policy to understand how we collect, use, and protect your information when you visit criccity.in.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://criccity.in/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <h1 className="text-4xl font-bold text-black mb-2">Privacy Policy</h1>
        <p className="text-gray-500 text-sm mb-10">Last Updated: June 2026</p>

        <p className="text-gray-700 leading-relaxed mb-10">
          Welcome to CricCity (<strong className="text-black">criccity.in</strong>). Your privacy
          matters to us. This Privacy Policy explains what information we collect, how we use it,
          and your rights as a user of our platform.
        </p>

        {/* Section */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            1. Information We Collect
          </h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            We may collect the following types of non-personal information automatically when you
            visit CricCity:
          </p>
          <ul className="text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
            <li>Browser type and version</li>
            <li>Device type (mobile, desktop, tablet)</li>
            <li>Pages visited and time spent on each page</li>
            <li>Referring URLs and search terms</li>
            <li>General geographic location (country/city level)</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mt-3">
            We do <strong className="text-black">not</strong> collect personally identifiable
            information (PII) such as your name, email, or phone number unless you voluntarily
            provide it (e.g. via our contact form).
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            2. Cookies & Analytics
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity uses cookies and third-party analytics tools (such as Google Analytics) to
            understand how visitors interact with our website. This helps us improve content,
            performance, and user experience. Cookies are small text files stored on your device.
            You can disable cookies through your browser settings at any time, though some features
            of the site may not function properly as a result.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            3. Google AdSense & Advertising
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity may display advertisements through Google AdSense and other advertising
            partners. These services may use cookies and tracking technologies to serve ads
            relevant to your interests based on your browsing activity. Google&apos;s use of
            advertising cookies enables it and its partners to serve ads based on your visit to
            CricCity and other sites on the internet. You can opt out of personalised advertising
            by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-yellow-600 hover:underline"
            >
              Google Ads Settings
            </a>
            .
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            4. Affiliate Links
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity may contain affiliate links to fantasy sports platforms such as Dream11, MPL,
            and My11Circle. If you click on an affiliate link and make a purchase or register, we
            may earn a commission at no additional cost to you. We only link to platforms we
            believe are relevant to our cricket community.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            5. Third-Party Links
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Our website may contain links to external websites including social media platforms,
            cricket boards, and news sources. CricCity is not responsible for the privacy
            practices or content of any third-party websites. We encourage you to review the
            privacy policy of every website you visit.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            6. How We Use Your Information
          </h2>
          <ul className="text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
            <li>To analyse website traffic and improve our content</li>
            <li>To understand which features and articles are most useful</li>
            <li>To serve relevant advertisements through our ad partners</li>
            <li>To respond to messages sent through our contact page</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            7. Data Security
          </h2>
          <p className="text-gray-600 leading-relaxed">
            We take reasonable technical measures to protect the information collected through
            CricCity. However, no method of transmission over the internet is 100% secure. We
            cannot guarantee absolute security of any data transmitted to or from our website.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            8. Children&apos;s Privacy
          </h2>
          <p className="text-gray-600 leading-relaxed">
            CricCity is not directed at children under the age of 13. We do not knowingly collect
            personal information from children. If you believe a child has provided us with
            personal information, please contact us and we will delete it immediately.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            9. Your Rights
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Depending on your location, you may have rights regarding your personal data,
            including the right to access, correct, or request deletion of any information we
            hold about you. To exercise any of these rights, please contact us at the email
            below.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            10. Changes to This Policy
          </h2>
          <p className="text-gray-600 leading-relaxed">
            We may update this Privacy Policy from time to time to reflect changes in our
            practices or for legal reasons. Any updates will be posted on this page with a
            revised date at the top. We encourage you to check this page periodically.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-black mb-3 border-l-4 border-yellow-400 pl-3">
            11. Contact Us
          </h2>
          <p className="text-gray-600 leading-relaxed">
            If you have any questions or concerns about this Privacy Policy, please reach out to
            us at{" "}
            <a
              href="mailto:admincriccity@gmail.com"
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