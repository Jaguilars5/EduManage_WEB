import { memo } from "react";

interface Section {
  readonly id: string;
  readonly label: string;
}

interface DesignSystemSidebarProps {
  sections: readonly Section[];
  activeSection: string;
  onSectionChange: (id: string) => void;
}

export const DesignSystemSidebar = memo(function DesignSystemSidebar({
  sections,
  activeSection,
  onSectionChange,
}: DesignSystemSidebarProps) {
  return (
    <nav
      className="w-56 shrink-0 border-r border-border bg-surface overflow-y-auto"
      aria-label="Design System sections"
    >
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-bold text-text uppercase tracking-wider">
          Design System
        </h2>
      </div>
      <ul className="p-2 space-y-1">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <li key={section.id}>
              <button
                onClick={() => onSectionChange(section.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-primary-soft text-primary font-medium"
                    : "text-text-secondary hover:bg-muted hover:text-text"
                }`}
                aria-current={isActive ? "true" : undefined}
              >
                {section.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
