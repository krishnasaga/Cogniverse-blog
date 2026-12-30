import { shortDate } from '@/lib/date';
import type { Post } from '@/lib/posts';

export function CardStrip({ post }: { post: Post }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line px-6 py-[11px] text-[14px]">
      <span className="font-semibold text-topic">{post.category}</span>
      <time dateTime={post.date} className="text-muted">{shortDate(post.date)}</time>
    </div>
  );
}
