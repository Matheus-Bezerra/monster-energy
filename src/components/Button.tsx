import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { EXTERNAL } from "@/data/links";

type Variant = "primary" | "ghost";
type Size = "md" | "sm";

const base =
  "relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-pill font-sans font-extrabold tracking-button whitespace-nowrap uppercase transition-[transform,color] duration-[250ms] active:scale-[.97] " +
  "before:absolute before:inset-0 before:-z-10 before:translate-y-[101%] before:bg-fg before:transition-transform before:duration-[450ms] before:ease-out-expo hover:before:translate-y-0 hover:text-bg focus-visible:before:translate-y-0 focus-visible:text-bg";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on",
  ghost: "border-[1.5px] border-fg/40 text-fg",
};

const sizes: Record<Size, string> = {
  md: "h-[54px] px-[26px] text-[13.5px]",
  sm: "h-11 px-5 text-xs",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

/** Link interno (next/link) ou âncora na mesma página. */
export function ButtonLink({
  variant,
  size,
  className,
  children,
  external,
  ...rest
}: Common & { external?: boolean } & Omit<ComponentProps<typeof Link>, "className">) {
  if (external) {
    return (
      <a className={buttonClass(variant, size, className)} href={String(rest.href)} {...EXTERNAL}>
        {children}
      </a>
    );
  }
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...rest
}: Common & Omit<ComponentProps<"button">, "className">) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

/** Botão redondo (setas anterior/próximo). */
export function RoundButton({
  className = "",
  children,
  type = "button",
  ...rest
}: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={`grid size-14 shrink-0 place-items-center rounded-full border-[1.5px] border-fg/30 transition-colors duration-300 hover:bg-fg hover:text-bg ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`size-[22px] fill-none stroke-current stroke-2 ${className}`}
    >
      <path d={d} />
    </svg>
  );
}

export const ICONS = {
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 8h16M4 16h16",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
} as const;
