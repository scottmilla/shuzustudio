/** A small soft-edged label for woods, finishes and so on */
export default function Tag({ children, tone = "night" }: { children: React.ReactNode; tone?: "night" | "paper" }) {
  const styles =
    tone === "night"
      ? "border-cream/25 bg-cream/8 text-cream/90"
      : "border-ink/20 bg-cream/60 text-ink/85";
  return (
    <span className={`inline-block rounded-[1rem_.6rem_1.1rem_.7rem] border px-3 py-1 text-sm backdrop-blur-sm ${styles}`}>
      {children}
    </span>
  );
}
