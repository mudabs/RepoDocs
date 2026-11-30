import Link from "next/link";

import { SITE_NAME } from "~/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto border-[hsl(var(--border))] pt-4 pb-9 sm:border-t sm:py-4 lg:px-8 dark:border-[hsl(var(--border))]">
      <div className="container mx-auto flex h-8 max-w-4xl items-center justify-center">
        <span className="text-base font-medium text-black sm:text-sm dark:text-neutral-100">
          {SITE_NAME}
          <span className="mx-2 text-black dark:text-neutral-100">/</span>
          <Link href="/self-host" className="neo-link hover:underline">
            Self-host
          </Link>
          <span className="mx-2 text-black dark:text-neutral-100">/</span>
          <Link href="/advertise" className="neo-link hover:underline">
            Advertise
          </Link>
        </span>
      </div>
    </footer>
  );
}
