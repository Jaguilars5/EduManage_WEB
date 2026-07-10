import type { SectionTitleProps } from "../dashboard.types";

export function SectionTitle({
  icon: Icon,
  title,
  iconColor = "text-primary",
}: SectionTitleProps) {
  return (
    <h3 className="flex items-center gap-2 font-bold text-text">
      <Icon className={`size-5 ${iconColor}`} />
      {title}
    </h3>
  );
}
