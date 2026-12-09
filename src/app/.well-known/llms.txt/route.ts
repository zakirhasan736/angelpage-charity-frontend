import { buildLlmsTxt } from '@/lib/llmsContent';

export const revalidate = 3600;

/** Some crawlers look for llms.txt under /.well-known/: serve the same guide. */
export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
