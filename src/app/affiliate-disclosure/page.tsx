import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/legal/LegalPage';
import { pageMetadata } from '@/lib/siteSeo';

export const metadata: Metadata = pageMetadata({
  title: 'Affiliate Disclosure',
  description:
    'How Angelpage works with partner stores like eBay and Amazon: which items link out, how we may earn a commission, and how it affects what you pay (it doesn’t).',
  path: '/affiliate-disclosure',
});

export default function AffiliateDisclosurePage() {
  return (
    <LegalPage
      current="/affiliate-disclosure"
      title="Affiliate disclosure"
      summary="Some items on Angelpage are sold by partner stores. Here is how those links work and how Angelpage may earn from them."
      updated="December 2026"
    >
      <section>
        <h2>Two ways items are sold on Angelpage</h2>
        <p>
          <strong>Sold on Angelpage.</strong> You add the item to your basket
          and pay on Angelpage. Checkout is secure, your payment is held until
          the item arrives, and the product page shows how much of the price
          goes to the seller’s chosen charity.
        </p>
        <p>
          <strong>Sold by a partner store.</strong> The button reads “Buy on
          eBay”, “Buy on Amazon” or the name of the seller’s own store. Clicking
          it opens that store in a new tab, where you pay and the store delivers
          your order. These links may be affiliate links.
        </p>

        <h2>What an affiliate link means</h2>
        <p>
          When you buy through an affiliate link, the store may pay Angelpage a
          small commission. It costs you nothing extra: the price is the same as
          going to the store directly.
        </p>
        <p>We take part in affiliate programmes including:</p>
        <ul>
          <li>the eBay Partner Network;</li>
          <li>
            the Amazon Services LLC Associates Program. As an Amazon Associate,
            Angelpage earns from qualifying purchases;
          </li>
          <li>
            direct partnerships with independent sellers and charity shops who
            list their own items and link to their own store.
          </li>
        </ul>

        <h2>Prices, stock and orders on partner stores</h2>
        <p>
          Prices and availability shown on Angelpage for partner items come from
          the store and can change. The price and stock on the store’s own page
          at the time you buy are the ones that apply.
        </p>
        <p>
          Orders placed on a partner store are between you and that store. Their
          delivery, returns and customer service policies apply, and Angelpage’s
          buyer protection covers items bought on Angelpage only.
        </p>

        <h2>How we choose what to show</h2>
        <p>
          We show partner items because we think they’re useful finds for our
          shoppers. Commissions never change the price you pay, and we label
          every partner item with the store it’s sold by, on the card and on the
          product page.
        </p>

        <h2>Questions</h2>
        <p>
          Read more in our <Link href="/terms-of-service">terms of use</Link>{' '}
          and <Link href="/privacy-policy">privacy policy</Link>, or{' '}
          <Link href="/contact">contact us</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
