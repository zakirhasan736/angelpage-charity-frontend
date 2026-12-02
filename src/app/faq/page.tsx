import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Mail, ShoppingBag } from 'lucide-react';
import SeoTrail from '@/components/seo/SeoTrail';
import FaqBrowser from '@/components/info/FaqBrowser';
import { ALL_FAQS, FAQ_GROUPS } from '@/lib/faqGroups';
import { pageMetadata } from '@/lib/siteSeo';
import '@/components/info/info.css';

const title = 'Angelpage FAQ: Buying, Selling and Giving';
const description =
  'Straight answers about Angelpage: how charity shares work, paying and delivery, listing items, payouts, charity storefronts, your account and cookies.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: '/faq',
  keywords: [
    'Angelpage FAQ',
    'charity marketplace',
    'sell pre-loved for charity',
    'Angelpage USA Canada UK',
    'how Angelpage works',
  ],
});

const crumbs = [
  { name: 'Home', path: '/' },
  { name: 'FAQ', path: '/faq' },
];

const HELP = [
  {
    icon: BookOpen,
    title: 'How it works',
    text: 'The whole journey, from listing to the charity getting paid.',
    href: '/how-it-works',
    cta: 'Read the guide',
  },
  {
    icon: ShoppingBag,
    title: 'Start shopping',
    text: 'Every item shows how much of its price goes to charity.',
    href: '/product',
    cta: 'Browse items',
  },
  {
    icon: Mail,
    title: 'Still stuck?',
    text: 'Send us a message and we’ll reply within two working days.',
    href: '/contact',
    cta: 'Contact us',
  },
];

export default function FaqPage() {
  return (
    <>
      <SeoTrail
        crumbs={crumbs}
        title={title}
        description={description}
        faqs={ALL_FAQS}
        hideNav
      />
      <header className="ap-info-hero">
        <div className="custom-container pt-12 pb-12 sm:pt-8 sm:pb-8">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#8A888C]">
            <Link href="/" className="hover:text-[#611192]">
              Home
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span>FAQ</span>
          </nav>
          <h1 className="ap-display mt-4 text-[54px] leading-[1.06] text-[#0B0112] md:text-[44px] sm:text-[34px]">
            Questions? <span className="ap-info-accent">Answered.</span>
          </h1>
          <p className="mt-4 max-w-[600px] text-[16px] leading-relaxed text-[#4A4452]">
            Everything about buying, selling and giving on Angelpage: payments,
            delivery, charity splits, storefronts and your account.
          </p>
        </div>
      </header>

      <div className="custom-container py-12 sm:py-8">
        <FaqBrowser groups={FAQ_GROUPS} />
      </div>

      <section className="custom-container pb-20 sm:pb-14">
        <div className="grid grid-cols-3 gap-4 md:grid-cols-1">
          {HELP.map(({ icon: Icon, title: t, text, href, cta }) => (
            <Link
              key={href}
              href={href}
              className="ap-info-card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-28px_rgba(59,5,92,0.4)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2E8F8] text-[#611192]">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="mt-4 font-primary text-[21px] text-[#0B0112]">
                {t}
              </span>
              <span className="mt-1.5 text-[14px] leading-relaxed text-[#5D5866]">
                {text}
              </span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#611192]">
                {cta}{' '}
                <ArrowRight
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
