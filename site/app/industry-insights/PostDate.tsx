import type { BlogPost } from "@/lib/blog";

// Legacy posts store local wall time without an offset. Preserve their
// calendar day regardless of which time zone the build machine uses.
const formatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function PostDate({ post }: { post: BlogPost }) {
  const date = post.dateModified || post.date;
  return (
    <time dateTime={date}>
      {post.dateModified && "Updated "}{formatter.format(new Date(date.slice(0, 10)))}
    </time>
  );
}
