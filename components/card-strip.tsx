import { shortDate } from '@/lib/date';
import type { Post } from '@/lib/posts';

export function CardStrip({ post }: { post: Post }) {
  return (
    <div className="flex justify-between gap-3 bg-accent px-6 py-[11px] text-[14px] text-white">
      <span className="font-semibold">{post.category}</span>
      <time dateTime={post.date}>{shortDate(post.date)}</time>
    </div>
  );
}
