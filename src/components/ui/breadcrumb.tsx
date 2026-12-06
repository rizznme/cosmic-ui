import { ChevronRight } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function BreadcrumbRoot({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      className={twMerge(["relative isolate inline-block px-[var(--breadcrumb-padding-x,1rem)] py-[var(--breadcrumb-padding-y,0.625rem)] text-[length:var(--breadcrumb-text-size,inherit)] leading-[var(--breadcrumb-line-height,inherit)] [--color-frame-1-stroke:var(--breadcrumb-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--breadcrumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_5%,transparent))]", className])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["breadcrumb"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      {children}
    </nav>
  );
}

function BreadcrumbList({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <ol className={twMerge(["flex flex-wrap items-center gap-2", className])}>
      {children}
    </ol>
  );
}

function BreadcrumbItem({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return <li className={twMerge(["flex items-center gap-2", className])}>{children}</li>;
}

function BreadcrumbLink({
  href,
  children,
  className,
}: React.PropsWithChildren<{ href: string; className?: string }>) {
  return (
    <a href={href} className={twMerge(["text-foreground/50 hover:text-foreground", className])}>
      {children}
    </a>
  );
}

function BreadcrumbPage({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <span aria-current="page" className={twMerge(["text-foreground", className])}>
      {children}
    </span>
  );
}

function BreadcrumbSeparator({ className }: { className?: string }) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={twMerge(["text-foreground/30", className])}
    >
      <ChevronRight className="size-3.5" />
    </li>
  );
}

export {
  BreadcrumbRoot,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
};
