import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  HandHeart,
  HeartHandshake,
  Leaf,
  PackageCheck,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import { CHARITY_SHARE_PERCENT } from '@/constants/brand';
import '@/components/info/info.css';

const FACTS = [
  {
    value: `Up to ${CHARITY_SHARE_PERCENT}%`,
    label: 'of each price can go to charity',
  },
  { value: '10%', label: 'platform fee, the same on every sale' },
  { value: '3', label: 'countries: USA, Canada and the UK' },
  { value: '11', label: 'shop categories, from fashion to electronics' },
];

const STEPS = [
  {
    icon: Tag,
    title: 'A seller lists an item',
    text: 'Photos, a price, and the charity it supports. The seller chooses how much of the sale that charity gets.',
  },
  {
    icon: ShoppingBag,
    title: 'A shopper buys it',
    text: 'Every listing shows exactly how much of its price goes to charity, so the giving is part of the decision.',
  },
  {
    icon: PackageCheck,
    title: 'The item is delivered',
    text: 'Payment is held until it arrives as described. Buyers are protected; nobody is paid for an item that didn’t turn up.',
  },
  {
    icon: HeartHandshake,
    title: 'The charity is paid',
    text: 'The charity’s share goes to the cause on the tag, and the seller receives the rest of their share.',
  },
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: 'Transparent by design',
    text: 'The charity amount is on every card, every product page and every receipt. No small print, no guessing.',
  },
  {
    icon: Recycle,
    title: 'Second life, first choice',
    text: 'Pre-loved shopping keeps good things in use and out of landfill. We make it the easy option.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe for everyone',
    text: 'Verified charities, payments held until delivery, and card details that never touch our servers.',
  },
  {
    icon: Leaf,
    title: 'Small charities welcome',
    text: 'A free storefront gives local and micro charities the online shop they rarely have the budget to build.',
  },
];

const AUDIENCES = [
  {
    icon: ShoppingBag,
    title: 'Shoppers',
    text: 'Find quality pre-loved fashion, homeware, books and more, and see your purchase fund a cause.',
    href: '/product',
    cta: 'Start shopping',
  },
  {
    icon: Tag,
    title: 'Sellers',
    text: 'Clear out what you no longer use, choose a charity and a split, and turn clutter into support.',
    href: '/product/post-product',
    cta: 'Sell an item',
  },
  {
    icon: Store,
    title: 'Charities',
    text: 'Open a storefront, sell donated stock, invite supporters to list for you, and run appeals and events.',
    href: '/auth/register',
    cta: 'Register your charity',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* hero */}
      <header className="ap-info-hero overflow-hidden">
        <div className="custom-container grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-12 pt-12 pb-14 md:grid-cols-1 md:gap-8 sm:pt-8 sm:pb-10">
          <div>
            <nav aria-label="Breadcrumb" className="text-[13px] text-[#8A888C]">
              <Link href="/" className="hover:text-[#611192]">
                Home
              </Link>
              <span className="mx-2" aria-hidden>
                /
              </span>
              <span>About us</span>
            </nav>
            <h1 className="ap-display mt-4 text-[58px] leading-[1.04] text-[#0B0112] md:text-[46px] sm:text-[36px]">
              Sellers are donors.
              <br />
              <span className="ap-info-accent">Buyers are givers.</span>
            </h1>
            <p className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-[#4A4452] sm:text-[15px]">
              Angelpage is the charity marketplace. People buy and sell
              pre-loved goods, and most of every sale reaches a verified
              charity, chosen by the seller and shown on the tag.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/product"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#611192] px-6 text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(97,17,146,0.8)] hover:bg-[#3B055C]"
              >
                Shop for good <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-[#3B055C] ring-1 ring-[#DDD0E6] hover:ring-[#611192]"
              >
                How it works
              </Link>
            </div>
          </div>
          <div className="relative grid h-[440px] grid-cols-2 grid-rows-2 gap-4 md:h-[380px] sm:h-[300px] sm:gap-3">
            <div className="relative row-span-2 overflow-hidden rounded-[999px_999px_28px_28px] bg-[#EFE7F4]">
              <Image
                src="/demo/events/demo-winter-coat-drive.webp"
                alt="Volunteers sorting donated winter coats"
                fill
                priority
                sizes="(max-width: 991px) 50vw, 300px"
                className="object-cover"
              />
            </div>
            <div className="relative overflow-hidden rounded-[28px] bg-[#EFE7F4]">
              <Image
                src="/demo/events/demo-community-garden.webp"
                alt="Neighbours working in a community garden"
                fill
                sizes="(max-width: 991px) 50vw, 300px"
                className="object-cover"
              />
            </div>
            <div className="relative overflow-hidden rounded-[28px] bg-[#EFE7F4]">
              <Image
                src="/demo/events/demo-adoption-day.webp"
                alt="A rescue dog waiting for a new home"
                fill
                sizes="(max-width: 991px) 50vw, 300px"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-[30%] flex items-center gap-3 rounded-[20px] bg-white p-3 pr-5 shadow-[0_20px_40px_-18px_rgba(59,5,92,0.5)] ring-1 ring-[#EFE7F4] sm:left-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#611192] text-white">
                <HandHeart className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block font-primary text-[22px] leading-none text-[#0B0112]">
                  Up to {CHARITY_SHARE_PERCENT}%
                </span>
                <span className="text-[12px] text-[#6B6573]">
                  of each sale to charity
                </span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* facts */}
      <section
        className="custom-container pt-14 sm:pt-10"
        aria-label="Angelpage in numbers"
      >
        <dl className="grid grid-cols-4 overflow-hidden rounded-[24px] ring-1 ring-[#ECE6F0] md:grid-cols-2">
          {FACTS.map(f => (
            <div
              key={f.label}
              className="bg-white p-6 [&:not(:last-child)]:border-r [&:not(:last-child)]:border-[#F0EBF3] md:border-b md:border-[#F0EBF3] sm:p-5"
            >
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block font-primary text-[38px] leading-none text-[#611192] sm:text-[30px]">
                  {f.value}
                </span>
                <span className="mt-2 block text-[14px] text-[#5D5866]">
                  {f.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* story */}
      <section className="custom-container grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-14 py-20 md:grid-cols-1 md:gap-6 sm:py-12">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.18em] text-[#611192] uppercase">
            Our story
          </p>
          <h2 className="mt-3 font-primary text-[40px] leading-[1.12] text-[#0B0112] sm:text-[30px]">
            Turning clutter into charity, and shopping into support
          </h2>
        </div>
        <div className="space-y-4 text-[16px] leading-[1.8] text-[#3D3845]">
          <p>
            Charity shops do vital work, but they are limited by space, opening
            hours and who happens to walk past. Meanwhile, most of us have
            wardrobes and cupboards full of good things we no longer use, and
            the hassle of donating them in person means they stay there.
          </p>
          <p>
            Angelpage brings the charity shop online. Anyone can list an item
            from home and choose the cause it supports. Charities of every size
            get a storefront without building a website. And shoppers can see,
            on every item, exactly how much of their money goes to charity.
          </p>
          <p>
            The result is a marketplace where every sale does two good things at
            once: a pre-loved item gets a second life, and a cause gets the
            funding it needs.
          </p>
        </div>
      </section>

      {/* how money flows */}
      <section className="bg-[#FBF8FD] py-20 sm:py-12">
        <div className="custom-container">
          <p className="text-[12px] font-semibold tracking-[0.18em] text-[#611192] uppercase">
            How a sale becomes support
          </p>
          <h2 className="mt-3 max-w-[640px] font-primary text-[40px] leading-[1.12] text-[#0B0112] sm:text-[30px]">
            Four steps, one clear split
          </h2>
          <ol className="mt-10 grid grid-cols-4 gap-4 lg:grid-cols-2 sm:grid-cols-1">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="ap-info-card relative p-6">
                <span
                  className="absolute top-5 right-6 font-primary text-[42px] leading-none text-[#EDE3F4]"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#611192] text-white">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-[17px] font-semibold text-[#0B0112]">
                  {title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#5D5866]">
                  {text}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-[24px] bg-white p-6 ring-1 ring-[#ECE6F0] sm:p-5">
            <p className="text-[14px] font-semibold text-[#0B0112]">
              Example: a $50 item, with the seller giving the maximum
            </p>
            <div
              className="mt-3 flex h-3 gap-[2px] overflow-hidden rounded-full"
              role="img"
              aria-label="Charity $45, platform fee $5"
            >
              <span className="bg-[#611192]" style={{ width: '90%' }} />
              <span className="bg-[#D9C7E6]" style={{ width: '10%' }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[#4A4452]">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#611192]" />{' '}
                Charity $45.00
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D9C7E6]" />{' '}
                Angelpage fee $5.00
              </span>
              <span className="text-[#8A888C]">
                Sellers can also keep part of the price; the card always shows
                the charity amount.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* values */}
      <section className="custom-container py-20 sm:py-12">
        <p className="text-[12px] font-semibold tracking-[0.18em] text-[#611192] uppercase">
          What we believe
        </p>
        <h2 className="mt-3 font-primary text-[40px] leading-[1.12] text-[#0B0112] sm:text-[30px]">
          Giving should be easy, visible and safe
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-1">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ap-info-card flex gap-4 p-6 sm:p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F2E8F8] text-[#611192]">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-[17px] font-semibold text-[#0B0112]">
                  {title}
                </span>
                <span className="mt-1.5 block text-[14.5px] leading-relaxed text-[#5D5866]">
                  {text}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* audiences */}
      <section className="custom-container pb-20 sm:pb-14">
        <div className="ap-info-dark rounded-[32px] p-10 sm:rounded-[24px] sm:p-6">
          <p className="text-[12px] font-semibold tracking-[0.18em] text-white/70 uppercase">
            Join in
          </p>
          <h2 className="mt-3 max-w-[560px] font-primary text-[38px] leading-[1.12] text-white sm:text-[28px]">
            However you take part, a cause gets closer to its goal
          </h2>
          <div className="mt-8 grid grid-cols-3 gap-4 md:grid-cols-1">
            {AUDIENCES.map(({ icon: Icon, title, text, href, cta }) => (
              <Link
                key={title}
                href={href}
                className="group flex flex-col rounded-[22px] bg-white/10 p-6 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/15"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#611192]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="mt-4 font-primary text-[22px] text-white">
                  {title}
                </span>
                <span className="mt-1.5 text-[14px] leading-relaxed text-white/75">
                  {text}
                </span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-white">
                  {cta}{' '}
                  <ArrowRight
                    className="h-4 w-4 transition group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
