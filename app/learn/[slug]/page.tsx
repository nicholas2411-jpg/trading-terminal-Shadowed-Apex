import Link from "next/link";
import { ArticleBody } from "@/components/learn/ArticleBody";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAllLearnTopics, getLearnTopicBySlug } from "@/lib/learn/topics";

type LearnArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllLearnTopics().map((t) => ({ slug: t.slug }));
}

export default async function LearnArticlePage({ params }: LearnArticlePageProps) {
  const { slug } = await params;
  const topic = getLearnTopicBySlug(slug);

  if (!topic) {
    return (
      <div className="max-w-lg">
        <h1 className="font-mono text-xl font-semibold text-[var(--terminal-text)]">
          Topic not found
        </h1>
        <p className="mt-2 text-sm text-[var(--terminal-muted)]">
          There is no article for “{slug}”. Return to the Learn overview to pick
          a topic.
        </p>
        <Link
          href="/learn"
          className="mt-4 inline-block font-mono text-xs font-semibold uppercase tracking-wide text-[var(--terminal-accent)] hover:underline"
        >
          ← Back to Learn
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/learn"
        className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] hover:text-[var(--terminal-accent)]"
      >
        ← All topics
      </Link>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-lg normal-case tracking-normal text-[var(--terminal-text)]">
            {topic.title}
          </CardTitle>
          <CardDescription className="text-base">
            {topic.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ArticleBody blocks={topic.blocks} />
        </CardContent>
      </Card>
    </div>
  );
}
