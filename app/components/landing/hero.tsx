import { Link } from "react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Layers,
  MessageSquare,
  NotebookPen,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import type { CatalogueStats } from "~/modules/landing/index.server";

const COURSE_FEATURES = [
  {
    icon: Layers,
    title: "Structured modules",
    body: "Lessons in order, from the first concept to a finished project.",
  },
  {
    icon: CheckCircle2,
    title: "Quizzes that check you",
    body: "Find the gaps before you move on, not after.",
  },
  {
    icon: BarChart3,
    title: "Progress you can see",
    body: "Pick up exactly where you stopped, on any device.",
  },
  {
    icon: NotebookPen,
    title: "Notes beside every lesson",
    body: "Write while you watch; your notes stay with the lesson.",
  },
  {
    icon: MessageSquare,
    title: "Ask the instructor",
    body: "Questions go to the person who wrote the course.",
  },
];

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many;
}

function HeroStats({ stats }: { stats: CatalogueStats }) {
  const figures = [
    { value: stats.courses, label: plural(stats.courses, "course", "courses") },
    { value: stats.lessons, label: plural(stats.lessons, "lesson", "lessons") },
    {
      value: stats.instructors,
      label: plural(stats.instructors, "instructor", "instructors"),
    },
  ];
  return (
    <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-8">
      {figures.map((figure) => (
        <div key={figure.label} className="flex flex-col-reverse">
          <dt className="text-sm text-muted-foreground">{figure.label}</dt>
          <dd className="text-3xl font-bold tracking-tight">{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function HeroActions({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <Button asChild size="lg">
        <Link to="/courses">
          Browse Courses
          <ArrowRight className="ml-2 size-4" />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        {signedIn ? (
          <Link to="/dashboard">Go to Dashboard</Link>
        ) : (
          <Link to="/signup">Create a free account</Link>
        )}
      </Button>
    </div>
  );
}

function CourseFeaturesPanel() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Every course comes with
      </p>
      <ul className="mt-6 space-y-5">
        {COURSE_FEATURES.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{title}</p>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero({
  stats,
  signedIn,
}: {
  stats: CatalogueStats;
  signedIn: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Self-paced courses for developers
          </p>
          <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">
            Learn to code,
            <br />
            <span className="text-muted-foreground">at your own pace.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Structured courses built by experienced instructors. Track your
            progress, take quizzes, and build real-world skills on your own
            schedule.
          </p>
          <HeroActions signedIn={signedIn} />
          <HeroStats stats={stats} />
        </div>
        <CourseFeaturesPanel />
      </div>
    </section>
  );
}
