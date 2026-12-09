import React from 'react';
import Link from 'next/link';
import { Cookie, FileText, Link2, Mail, ShieldCheck } from 'lucide-react';
import LegalToc from './LegalToc';
import './legal.css';

const PAGES = [
  { href: '/privacy-policy', label: 'Privacy policy', icon: ShieldCheck },
  { href: '/cookie-policy', label: 'Cookie policy', icon: Cookie },
  { href: '/terms-of-service', label: 'Terms of use', icon: FileText },
  { href: '/affiliate-disclosure', label: 'Affiliate disclosure', icon: Link2 },
];

/**
 * Shared layout for the legal pages: header band (title, summary, updated
 * date, switcher between the three policies), a sticky "On this page" list
 * built from the section headings, and readable body text. The policy wording
 * itself stays in each page.
 */
export default function LegalPage({
  current,
  title,
  summary,
  updated,
  children,
}: {
  current: string;
  title: string;
  summary: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ap-legal bg-white">
      <header className="ap-legal-hero">
        <div className="custom-container pt-12 pb-10 sm:pt-8 sm:pb-8">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#8A888C]">
            <Link href="/" className="hover:text-[#611192]">
              Home
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span>Legal</span>
          </nav>
          <h1 className="ap-display mt-4 text-[52px] leading-[1.08] text-[#0B0112] md:text-[42px] sm:text-[32px]">
            {title}
          </h1>
          <p className="mt-4 max-w-[640px] text-[16px] leading-relaxed text-[#4A4452] sm:text-[15px]">
            {summary}
          </p>
          <p className="mt-4 text-[13px] text-[#8A888C]">
            Last updated {updated}
          </p>
          <ul className="mt-7 flex flex-wrap gap-2 sm:mt-5">
            {PAGES.map(({ href, label, icon: Icon }) => {
              const on = href === current;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={on ? 'page' : undefined}
                    className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition ${
                      on
                        ? 'bg-[#611192] text-white'
                        : 'bg-white text-[#2A2730] ring-1 ring-[#E6DEEC] hover:text-[#611192] hover:ring-[#611192]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </header>

      <div className="custom-container grid grid-cols-[260px_minmax(0,1fr)] gap-14 pt-12 pb-20 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10 md:grid-cols-1 md:gap-6 md:pt-6 sm:pb-14">
        <aside>
          <LegalToc targetId="legal-article" />
        </aside>
        <div className="min-w-0">
          <article id="legal-article" className="ap-legal-prose max-w-[760px]">
            {children}
          </article>
          <aside className="mt-14 flex max-w-[760px] items-center justify-between gap-5 rounded-[24px] bg-[#F8F5FA] p-6 ring-1 ring-[#EEE8F1] sm:flex-col sm:items-start sm:p-5">
            <div>
              <p className="font-primary text-[20px] text-[#0B0112]">
                Questions about this policy?
              </p>
              <p className="mt-1 text-[14px] text-[#5D5866]">
                Our team replies within two working days.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#611192] px-5 text-[14px] font-semibold text-white transition hover:bg-[#3B055C]"
            >
              <Mail className="h-4 w-4" aria-hidden /> Contact us
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
