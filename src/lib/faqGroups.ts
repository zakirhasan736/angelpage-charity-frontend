import type { FaqItem } from '@/lib/seoSchema';
import { SITE_FAQS } from '@/lib/seoSchema';

export type FaqGroup = {
  id: string;
  title: string;
  description: string;
  items: FaqItem[];
};

/** Every answer on /faq, grouped. The first group reuses the homepage FAQs. */
export const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'basics',
    title: 'Angelpage basics',
    description: 'What Angelpage is and where it works.',
    items: [
      SITE_FAQS[0],
      SITE_FAQS[1],
      SITE_FAQS[6],
      {
        question: 'Do I need an account to shop?',
        answer:
          'No. You can browse and check out as a guest with just your email address. An account lets you save favourites, track orders in one place, keep addresses for next time, post reels and list items.',
      },
      {
        question: 'Is Angelpage free to use?',
        answer:
          'Browsing, buying and listing are free. When an item sells, Angelpage keeps a 10% platform fee to run the marketplace, and the rest is split between the charity and the seller as the seller chose.',
      },
    ],
  },
  {
    id: 'buying',
    title: 'Buying',
    description: 'Paying, delivery and what happens after you order.',
    items: [
      {
        question: 'How do I pay?',
        answer:
          'Checkout is card payment through Stripe. Your card details go straight to Stripe and are never stored by Angelpage.',
      },
      {
        question: 'When is the seller paid?',
        answer:
          'Your payment is held until your item arrives as described. Only then are the seller and the charity paid, which protects you if something goes wrong.',
      },
      {
        question: 'How long does delivery take?',
        answer:
          'Tracked shipping usually takes 5 to 7 business days. Some sellers offer local pickup or hand delivery instead; the product page shows which options an item has before you buy.',
      },
      {
        question: 'Something is wrong with my order. What do I do?',
        answer:
          'Contact us from the contact page with your order number. Because payment is held until delivery, we can step in before the seller and charity are paid.',
      },
      {
        question: 'What are items marked "Buy on eBay" or "Buy on Amazon"?',
        answer:
          'These are partner listings. They open on the partner site, where you pay and the partner delivers, and their own returns policy applies. A click still supports Angelpage’s charity partners.',
      },
      SITE_FAQS[4],
    ],
  },
  {
    id: 'selling',
    title: 'Selling',
    description: 'Listing items and choosing your charity split.',
    items: [
      SITE_FAQS[3],
      {
        question: 'How do I list an item?',
        answer:
          'Tap "Sell an item", add a few photos, a title, price, condition and size, then choose the charity your sale supports and how much of it goes to them. Your listing is reviewed and goes live in the shop.',
      },
      {
        question: 'How much of my sale goes to charity?',
        answer:
          'You choose. Up to 90% of the price can go to the charity you pick; the 10% platform fee is fixed, and anything you don’t give to charity is yours.',
      },
      {
        question: 'How do I get paid?',
        answer:
          'Your share is paid out once the buyer’s item has arrived. Set up your payout details from your account dashboard.',
      },
      {
        question: 'What can’t I sell?',
        answer:
          'Anything unsafe, counterfeit, recalled or illegal, and items that aren’t yours to sell. Listings must show the real item with honest photos and condition.',
      },
    ],
  },
  {
    id: 'charities',
    title: 'Charities',
    description: 'Storefronts, verification and how charities are paid.',
    items: [
      SITE_FAQS[2],
      {
        question: 'How does my charity join Angelpage?',
        answer:
          'Register as a charity with your registration number. Once we have verified it, you get your own storefront, where you can sell donated stock and supporters can list items for you.',
      },
      {
        question: 'How are charities verified?',
        answer:
          'We check each charity against its official registration before its storefront goes live. Verified charities show a "Verified" badge.',
      },
      {
        question: 'Can a charity run appeals and events?',
        answer:
          'Yes. Charities can publish donation appeals, votes and live sessions on the Events page, and share reels with the community.',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account and privacy',
    description: 'Your account, data and cookie choices.',
    items: [
      {
        question: 'How do I save favourites?',
        answer:
          'Sign in and tap the heart on any item or charity. Your favourites are kept on the Favourites page and in the count in the header.',
      },
      {
        question: 'Can I post reels?',
        answer:
          'Anyone can watch reels and see likes and comments. To post a reel, like or comment, sign in or create a free account.',
      },
      SITE_FAQS[5],
      {
        question: 'How do I delete my account or my data?',
        answer:
          'Contact us from the contact page using the email on your account and we’ll take care of it. The privacy policy explains what we keep and why.',
      },
    ],
  },
];

export const ALL_FAQS: FaqItem[] = FAQ_GROUPS.flatMap(g => g.items);
