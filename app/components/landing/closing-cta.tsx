import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "~/components/ui/button";

export function ClosingCta({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="flex flex-col gap-6 rounded-2xl bg-primary px-8 py-12 text-primary-foreground sm:px-12 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold tracking-tight">
            Start your first lesson today.
          </h2>
          <p className="mt-3 text-primary-foreground/80">
            Pick a course, work through it at your own pace, and come back
            whenever you have an hour.
          </p>
        </div>
        <Button asChild size="lg" variant="secondary" className="shrink-0">
          <Link to={signedIn ? "/courses" : "/signup"}>
            {signedIn ? "Find a course" : "Sign up free"}
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
