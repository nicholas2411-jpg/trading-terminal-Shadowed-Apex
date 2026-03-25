import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAllLearnTopics } from "@/lib/learn/topics";

export default function LearnIndexPage() {
  const topics = getAllLearnTopics();

  return (
    <div>
      <h1 className="font-mono text-2xl font-bold tracking-tight text-[var(--terminal-text)]">
        Learn
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--terminal-muted)]">
        Beginner-friendly guides to help you understand markets, assets, and
        trading concepts.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/${topic.slug}`}
            className="block outline-none transition-[transform,box-shadow] hover:z-10 focus-visible:ring-2 focus-visible:ring-[var(--terminal-accent)]"
          >
            <Card className="h-full transition-colors hover:border-[var(--terminal-accent)]/50">
              <CardHeader>
                <CardTitle className="text-[var(--terminal-text)]">
                  {topic.title}
                </CardTitle>
                <CardDescription>{topic.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-accent)]">
                  Read article →
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
