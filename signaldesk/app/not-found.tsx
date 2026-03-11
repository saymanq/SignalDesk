import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-16">
      <Card>
        <p className="text-xs uppercase tracking-[0.28em] text-signal-200/70">
          Missing Incident
        </p>
        <CardTitle className="mt-4 text-5xl">Nothing to investigate here.</CardTitle>
        <CardDescription className="mt-4 text-base">
          The route you requested does not exist in the current local snapshot.
        </CardDescription>
        <div className="mt-8">
          <Link href="/">
            <Button>Return to dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
