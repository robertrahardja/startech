import { useInView } from "../hooks/useInView";
import { ProductText } from "./suite/ProductText";

/** A centred section heading: small label, display title, muted subtitle. */
export function SectionHeader({
  label,
  title,
  subtitle,
}: {
  label: string;
  title: string;
  subtitle: string;
}) {
  const [ref, isInView] = useInView({ threshold: 0.2 });

  return (
    <div
      ref={ref}
      className={`mb-10 text-center sm:mb-14 ${isInView ? "reveal visible" : "reveal"}`}
    >
      <span className="mb-3 inline-block text-[10px] font-medium tracking-[0.2em] uppercase text-st-text-muted">
        {label}
      </span>
      <h2 className="mb-4 text-balance font-display text-2xl tracking-[-0.02em] text-st-text sm:text-3xl md:text-5xl lg:text-6xl">
        <ProductText>{title}</ProductText>
      </h2>
      <p className="mx-auto max-w-3xl text-balance text-[14px] font-normal leading-[1.7] text-st-text-muted/70">
        <ProductText>{subtitle}</ProductText>
      </p>
    </div>
  );
}
