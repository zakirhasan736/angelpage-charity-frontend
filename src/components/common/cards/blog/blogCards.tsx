'use client';
import Image from '@/components/common/SafeImage';
import Link from 'next/link';
import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface BlogCardData {
  id: string;
  title: string;
  tag: string;
  description: string;
  image: string;
  date?: string;
  author?: string;
  readMins?: number;
}

interface BlogListProps {
  blogData: BlogCardData[];
  featured?: boolean;
}

export function formatBlogDate(
  value?: string,
  month: 'short' | 'long' = 'short'
) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month,
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

const TAG_LABEL: Record<string, string> = {
  guides: 'Guide',
  stories: 'Story',
  news: 'News',
};
export const TOPIC_LABEL: Record<string, string> = {
  guides: 'Guides',
  stories: 'Stories',
  news: 'News',
};
export const tagLabel = (tag?: string) =>
  tag ? TAG_LABEL[tag.toLowerCase()] || tag : 'Story';

function Byline({
  blog,
  light = false,
}: {
  blog: BlogCardData;
  light?: boolean;
}) {
  const date = formatBlogDate(blog.date);
  const author = blog.author || 'Angelpage Team';
  return (
    <p
      className={`flex items-center gap-2 text-[12.5px] ${light ? 'text-white/75' : 'text-[#6B6573]'}`}
    >
      <span
        aria-hidden
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${light ? 'bg-white/20 text-white' : 'bg-[#F2E8F8] text-[#611192]'}`}
      >
        {author.charAt(0)}
      </span>
      <span
        className={`truncate font-medium ${light ? 'text-white' : 'text-[#2A2730]'}`}
      >
        {author}
      </span>
      {date ? (
        <>
          <span aria-hidden>·</span>
          <span className="shrink-0">{date}</span>
        </>
      ) : null}
    </p>
  );
}

/** Standard story card: photo, topic and read time, title, excerpt, byline. */
export function BlogCard({ blog }: { blog: BlogCardData }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-[#F2E8F8]">
        <Image
          src={blog.image}
          alt=""
          fill
          sizes="(max-width: 767px) 92vw, (max-width: 991px) 45vw, 380px"
          className="object-cover transition duration-700 group-hover:scale-[1.05]"
        />
        <span className="absolute top-3 left-3 inline-flex h-7 items-center rounded-full bg-white/95 px-3 text-[12px] font-semibold text-[#611192] capitalize shadow-sm backdrop-blur">
          {TOPIC_LABEL[(blog.tag || '').toLowerCase()] || blog.tag}
        </span>
        {blog.readMins ? (
          <span className="absolute right-3 bottom-3 inline-flex h-7 items-center rounded-full bg-[#0B0112]/70 px-3 text-[12px] font-medium text-white backdrop-blur">
            {blog.readMins} min read
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <h3 className="line-clamp-2 font-primary text-[22px] leading-[1.25] text-[#0B0112] sm:text-[20px]">
          <Link
            href={`/blog/${blog.id}`}
            className="bg-[linear-gradient(#611192,#611192)] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 after:absolute after:inset-0 group-hover:bg-[length:100%_1.5px]"
          >
            {blog.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-2 text-[14px] leading-relaxed text-[#5D5866]">
          {blog.description}
        </p>
        <div className="mt-auto pt-4">
          <Byline blog={blog} />
        </div>
      </div>
    </article>
  );
}

/** Compact row used in the journal front page list. */
export function BlogMiniCard({ blog, n }: { blog: BlogCardData; n?: number }) {
  return (
    <article className="group relative flex items-center gap-4">
      {typeof n === 'number' ? (
        <span
          className="w-7 shrink-0 font-primary text-[26px] leading-none text-[#D9C7E6]"
          aria-hidden
        >
          {String(n).padStart(2, '0')}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#611192] uppercase">
          {TOPIC_LABEL[(blog.tag || '').toLowerCase()] || blog.tag}
        </p>
        <h3 className="mt-1 line-clamp-2 font-primary text-[18px] leading-snug text-[#0B0112] transition group-hover:text-[#611192]">
          <Link
            href={`/blog/${blog.id}`}
            className="after:absolute after:inset-0"
          >
            {blog.title}
          </Link>
        </h3>
        <p className="mt-1 text-[12px] text-[#8A888C]">
          {formatBlogDate(blog.date)}
          {blog.readMins ? ` · ${blog.readMins} min read` : ''}
        </p>
      </div>
      <span className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-2xl bg-[#F2E8F8]">
        <Image
          src={blog.image}
          alt=""
          fill
          sizes="84px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </span>
    </article>
  );
}

/** Lead story: photo with the text laid over it. */
export function BlogFeatureCard({ blog }: { blog: BlogCardData }) {
  const date = formatBlogDate(blog.date);
  return (
    <article className="group relative isolate flex h-full min-h-[520px] flex-col justify-end overflow-hidden rounded-[30px] bg-[#14021F] md:min-h-[420px] sm:min-h-[400px] sm:rounded-[24px]">
      <Image
        src={blog.image}
        alt=""
        fill
        priority
        sizes="(max-width: 1240px) 100vw, 1200px"
        className="-z-10 object-cover transition duration-1000 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#14021F] via-[#14021F]/55 to-transparent" />
      <div className="flex flex-col items-start gap-5 p-8 sm:p-5">
        <div className="max-w-[640px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 items-center rounded-full bg-white px-2.5 text-[12px] font-semibold text-[#611192]">
              Featured ·{' '}
              {TOPIC_LABEL[(blog.tag || '').toLowerCase()] || blog.tag}
            </span>
            {date ? (
              <span className="text-[12px] text-white/70">{date}</span>
            ) : null}
          </div>
          <h2 className="mt-4 font-primary text-[36px] leading-[1.15] text-white md:text-[30px] sm:text-[24px]">
            <Link
              href={`/blog/${blog.id}`}
              className="after:absolute after:inset-0"
            >
              {blog.title}
            </Link>
          </h2>
          <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-white/75 sm:text-[14px]">
            {blog.description}
          </p>
          <div className="mt-5">
            <Byline blog={blog} light />
          </div>
        </div>
        <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-5 text-[14px] font-semibold text-[#0B0112] transition group-hover:bg-[#F2E8F8]">
          Read the story <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </article>
  );
}

/** Grid of cards; `featured` makes the first one the lead story. */
const BlogList: React.FC<BlogListProps> = ({
  blogData = [],
  featured = false,
}) => {
  const [lead, ...rest] = blogData;
  if (!lead) return null;
  const grid = (items: BlogCardData[]) => (
    <div className="grid grid-cols-3 gap-5 md:grid-cols-2 sm:grid-cols-1">
      {items.map(b => (
        <BlogCard key={b.id} blog={b} />
      ))}
    </div>
  );
  if (!featured) return grid(blogData);
  return (
    <div className="flex flex-col gap-12 sm:gap-8">
      <BlogFeatureCard blog={lead} />
      {rest.length > 0 ? grid(rest) : null}
    </div>
  );
};

export default BlogList;
