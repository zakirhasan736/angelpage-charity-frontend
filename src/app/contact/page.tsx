'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import {
  ArrowRight,
  Check,
  Clock,
  HandHeart,
  Loader2,
  Mail,
  Megaphone,
  PackageSearch,
  Send,
  Store,
} from 'lucide-react';
import { ToastService } from '@/components/elements/notifications/ToastService';
import '@/components/info/info.css';

const TOPICS = [
  {
    id: 'order',
    label: 'An order',
    icon: PackageSearch,
    hint: 'Add your order number so we can find it straight away.',
  },
  {
    id: 'selling',
    label: 'Selling',
    icon: Store,
    hint: 'Listings, charity splits, payouts.',
  },
  {
    id: 'charity',
    label: 'Charity partnership',
    icon: HandHeart,
    hint: 'Joining Angelpage, storefronts, appeals and events.',
  },
  {
    id: 'press',
    label: 'Press & partners',
    icon: Megaphone,
    hint: 'Media, brand partnerships and corporate giving.',
  },
  {
    id: 'other',
    label: 'Something else',
    icon: Mail,
    hint: 'Anything we haven’t covered.',
  },
];

const QUICK = [
  { q: 'When is the seller paid?', href: '/faq' },
  { q: 'How much of a sale goes to charity?', href: '/faq' },
  { q: 'How does my charity join?', href: '/faq' },
  { q: 'How long does delivery take?', href: '/faq' },
];

export default function ContactPage() {
  const [topic, setTopic] = useState('order');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const current = TOPICS.find(t => t.id === topic) || TOPICS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // The contact endpoint takes these fields; topic and order number lead the message.
      const header = [
        `Topic: ${current.label}`,
        topic === 'order' && orderRef ? `Order: ${orderRef}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/email/contact`, {
        firstName,
        lastName,
        email,
        phone,
        message: `${header}\n\n${message}`,
      });
      setSentTo(email);
      setFirstName('');
      setLastName('');
      setPhone('');
      setOrderRef('');
      setMessage('');
      ToastService.success('Message sent. We’ll reply by email.');
    } catch {
      ToastService.error(
        'We couldn’t send your message. Please try again, or email info@angelpage.org.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white">
      <header className="ap-info-hero">
        <div className="custom-container pt-12 pb-12 sm:pt-8 sm:pb-8">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#8A888C]">
            <Link href="/" className="hover:text-[#611192]">
              Home
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span>Contact</span>
          </nav>
          <h1 className="ap-display mt-4 text-[54px] leading-[1.06] text-[#0B0112] md:text-[44px] sm:text-[34px]">
            We’re here <span className="ap-info-accent">to help.</span>
          </h1>
          <p className="mt-4 max-w-[600px] text-[16px] leading-relaxed text-[#4A4452]">
            Questions about an order, selling for a cause or bringing your
            charity to Angelpage. A real person reads every message.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#4A4452]">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#611192]" aria-hidden /> Reply
              within 2 working days
            </span>
            <a
              href="mailto:info@angelpage.org"
              className="inline-flex items-center gap-2 hover:text-[#611192]"
            >
              <Mail className="h-4 w-4 text-[#611192]" aria-hidden />{' '}
              info@angelpage.org
            </a>
          </div>
        </div>
      </header>

      <div className="custom-container grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-10 py-12 lg:gap-8 md:grid-cols-1 sm:py-8">
        {/* form */}
        <section
          className="ap-info-card p-8 sm:p-5"
          aria-labelledby="contact-form"
        >
          {sentTo ? (
            <div className="py-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#611192] text-white">
                <Check className="h-7 w-7" strokeWidth={3} aria-hidden />
              </span>
              <h2 className="mt-5 font-primary text-[28px] text-[#0B0112]">
                Thanks, your message is on its way
              </h2>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#5D5866]">
                We’ll reply to{' '}
                <strong className="text-[#0B0112]">{sentTo}</strong> within two
                working days.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSentTo('')}
                  className="inline-flex h-11 items-center rounded-full px-5 text-[14px] font-semibold text-[#3B055C] ring-1 ring-[#D9CDE2] hover:ring-[#611192]"
                >
                  Send another message
                </button>
                <Link
                  href="/product"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#611192] px-5 text-[14px] font-semibold text-white hover:bg-[#3B055C]"
                >
                  Keep shopping <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2
                id="contact-form"
                className="font-primary text-[28px] text-[#0B0112] sm:text-[24px]"
              >
                Send us a message
              </h2>

              <fieldset className="mt-6">
                <legend className="text-[14px] font-semibold text-[#0B0112]">
                  What’s it about?
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TOPICS.map(({ id, label, icon: Icon }) => (
                    <label
                      key={id}
                      className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[14px] font-medium ring-1 transition ${topic === id ? 'bg-[#611192] text-white ring-[#611192]' : 'bg-white text-[#2A2730] ring-[#E2DDE5] hover:ring-[#611192]'}`}
                    >
                      <input
                        type="radio"
                        name="topic"
                        value={id}
                        checked={topic === id}
                        onChange={() => setTopic(id)}
                        className="sr-only"
                      />
                      <Icon className="h-4 w-4" aria-hidden /> {label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-[#8A888C]">
                  {current.hint}
                </p>
              </fieldset>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-1">
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                    First name
                  </span>
                  <input
                    className="ap-field"
                    required
                    autoComplete="given-name"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                    Last name
                  </span>
                  <input
                    className="ap-field"
                    required
                    autoComplete="family-name"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                    Email
                  </span>
                  <input
                    className="ap-field"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </label>
                {topic === 'order' ? (
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                      Order number{' '}
                      <span className="text-[#8A888C]">(optional)</span>
                    </span>
                    <input
                      className="ap-field"
                      placeholder="e.g. AP-24817"
                      value={orderRef}
                      onChange={e => setOrderRef(e.target.value)}
                    />
                  </label>
                ) : (
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                      Phone <span className="text-[#8A888C]">(optional)</span>
                    </span>
                    <input
                      className="ap-field"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                    />
                  </label>
                )}
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
                  Message
                </span>
                <textarea
                  className="ap-field"
                  required
                  rows={6}
                  placeholder="Tell us what’s happening and how we can help."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                />
              </label>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-[360px] text-[12.5px] text-[#8A888C]">
                  We use your details only to reply. See our{' '}
                  <Link
                    href="/privacy-policy"
                    className="text-[#611192] underline"
                  >
                    privacy policy
                  </Link>
                  .
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#611192] px-7 text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(97,17,146,0.8)] transition hover:bg-[#3B055C] disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden />
                  )}
                  {loading ? 'Sending…' : 'Send message'}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* side */}
        <aside className="space-y-4">
          <div className="ap-info-dark rounded-[24px] p-7 text-white sm:p-5">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-white/70 uppercase">
              For charities
            </p>
            <p className="mt-2 font-primary text-[24px] leading-snug text-white">
              Open a free storefront for your charity
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-white/75">
              Sell donated stock, let supporters list items for you, and run
              appeals and events, all from one place.
            </p>
            <Link
              href="/auth/register"
              className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[14px] font-semibold text-[#3B055C] hover:bg-[#F2E8F8]"
            >
              Register your charity{' '}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="ap-info-card p-6 sm:p-5">
            <p className="font-primary text-[20px] text-[#0B0112]">
              Quick answers
            </p>
            <ul className="mt-3 divide-y divide-[#F0EBF3]">
              {QUICK.map(item => (
                <li key={item.q}>
                  <Link
                    href={item.href}
                    className="group flex items-center justify-between gap-3 py-3 text-[14.5px] text-[#2A2730] hover:text-[#611192]"
                  >
                    {item.q}
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#B9A9C6] transition group-hover:translate-x-0.5 group-hover:text-[#611192]"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/faq"
              className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#611192]"
            >
              All FAQs <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="ap-info-card p-6 sm:p-5">
            <p className="font-primary text-[20px] text-[#0B0112]">
              Other ways to reach us
            </p>
            <dl className="mt-3 space-y-3 text-[14px]">
              <div>
                <dt className="text-[#8A888C]">General and support</dt>
                <dd>
                  <a
                    href="mailto:info@angelpage.org"
                    className="font-semibold text-[#0B0112] hover:text-[#611192]"
                  >
                    info@angelpage.org
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[#8A888C]">Where we sell</dt>
                <dd className="font-semibold text-[#0B0112]">
                  United States · Canada · United Kingdom
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
