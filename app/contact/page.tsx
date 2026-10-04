import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { SITE_URL, SITE_NAME, SOCIAL_URLS, TWITTER_HANDLE, CONTACT_EMAIL, DEFAULT_OG_IMAGE } from "@/lib/constants";
import { breadcrumbJsonLd } from "@/lib/seo";
import { ContactForm } from "./contact-form";
export const revalidate = 1728000

export const metadata: Metadata = {
  title: "Contact Us | CricCity",
  description:
    "Get in touch with CricCity. For feedback, data corrections, questions, or partnership enquiries.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact CricCity",
    description: "Get in touch with CricCity for feedback, data corrections, or enquiries.",
    url: `${SITE_URL}/contact`,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Contact CricCity",
    description: "Get in touch with CricCity for feedback, data corrections, or enquiries.",
    site: TWITTER_HANDLE,
  },
};

export default function ContactPage() {
  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Contact" },
        ])) }}
      />
      <Navbar />

      <article className="flex-1 mx-auto max-w-3xl w-full px-4 pt-4 pb-12 sm:px-6 md:pt-12 lg:px-8">
        <h1 className="text-h2 font-bold text-text-primary mb-2 text-center">Contact Us</h1>
        <p className="text-text-secondary leading-relaxed mb-10 text-center">
          Have a question, found an error, or want to get in touch? We&apos;d like to hear from you.
        </p>

        <ContactForm />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-12">
          <div className="border border-border rounded-lg p-6 hover:border-brand transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-text-primary font-semibold mb-1">General Enquiries</h2>
            <p className="text-text-secondary text-sm mb-3">
              Questions, feedback, or anything else.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand text-sm hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <div className="border border-border rounded-lg p-6 hover:border-brand transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-text-primary font-semibold mb-1">Data Corrections</h2>
            <p className="text-text-secondary text-sm mb-3">
              Spotted incorrect stats, a wrong team name, or missing information? Let us know.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand text-sm hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <div className="border border-border rounded-lg p-6 hover:border-brand transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-text-primary font-semibold mb-1">Copyright Concerns</h2>
            <p className="text-text-secondary text-sm mb-3">
              If you believe any content on CricCity infringes your rights, please contact us.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand text-sm hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <div className="border border-border rounded-lg p-6 hover:border-brand transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-text-primary font-semibold mb-1">Partnerships</h2>
            <p className="text-text-secondary text-sm mb-3">
              Interested in collaborating or working together? We&apos;re open to conversations.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand text-sm hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        <div className="border border-border rounded-lg p-6 mb-12">
          <h2 className="text-text-primary font-semibold mb-4">Find Us On</h2>
          <div className="flex flex-wrap gap-4">
            <a
              href={SOCIAL_URLS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
              </svg>
              Instagram
            </a>
            <a
              href={SOCIAL_URLS.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              X (Twitter)
            </a>
            <a
              href={SOCIAL_URLS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              YouTube
            </a>
            <a
              href={SOCIAL_URLS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
              Facebook
            </a>
            <a
              href={SOCIAL_URLS.reddit}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
              </svg>
              Reddit
            </a>
          </div>
        </div>

        <div className="border border-brand bg-brand-subtle rounded-lg p-5">
          <p className="text-text-secondary text-sm leading-relaxed">
            We aim to respond to all emails within a few business days. For quicker responses,
            reaching out via{" "}
            <a
              href={SOCIAL_URLS.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline"
            >
              {TWITTER_HANDLE} on X
            </a>{" "}
            is usually faster.
          </p>
        </div>
      </article>

      <Footer />
    </PageWrapper>
  );
}
