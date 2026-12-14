import { cn } from "@/lib/utils";

interface PageHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  id?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeading({
  eyebrow,
  title,
  description,
  id,
  actions,
  className,
}: PageHeadingProps) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-end justify-between gap-5",
        className,
      )}
    >
      <div className="flex max-w-2xl flex-col gap-2.5">
        {eyebrow ? (
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-primary uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1
          id={id}
          className="font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-[46px]"
        >
          {title}
        </h1>
        {description ? (
          <div className="text-base text-muted-foreground sm:text-[17px]">
            {description}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
