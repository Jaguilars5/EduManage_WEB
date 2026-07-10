import { memo, useCallback, useState } from "react";

import { AlertShowcase } from "./components/AlertShowcase";
import { BadgeShowcase } from "./components/BadgeShowcase";
import { ButtonShowcase } from "./components/ButtonShowcase";
import { CardPanelShowcase } from "./components/CardPanelShowcase";
import { CheckboxRadioSwitchShowcase } from "./components/CheckboxRadioSwitchShowcase";
import { ColorTokens } from "./components/ColorTokens";
import { DashboardShowcase } from "./components/DashboardShowcase";
import { DesignSystemSidebar } from "./components/DesignSystemSidebar";
import { DropdownShowcase } from "./components/DropdownShowcase";
import { FormShowcase } from "./components/FormShowcase";
import { InputShowcase } from "./components/InputShowcase";
import { ModalShowcase } from "./components/ModalShowcase";
import { PaginationShowcase } from "./components/PaginationShowcase";
import { SelectShowcase } from "./components/SelectShowcase";
import { SpacingTokens } from "./components/SpacingTokens";
import { TableShowcase } from "./components/TableShowcase";
import { TextareaShowcase } from "./components/TextareaShowcase";
import { TypographyTokens } from "./components/TypographyTokens";

const SECTIONS = [
  { id: "tokens", label: "Tokens" },
  { id: "buttons", label: "Botones" },
  { id: "inputs", label: "Inputs" },
  { id: "selects", label: "Selects" },
  { id: "textarea", label: "Textarea" },
  { id: "checkbox-radio-switch", label: "Checkbox / Radio / Switch" },
  { id: "badges", label: "Badges" },
  { id: "alerts", label: "Alerts / Toasts" },
  { id: "tables", label: "Tablas" },
  { id: "modals", label: "Modales" },
  { id: "pagination", label: "Paginacion" },
  { id: "dropdowns", label: "Dropdowns" },
  { id: "cards-panels", label: "Cards / Paneles" },
  { id: "forms", label: "Formularios" },
  { id: "dashboard", label: "Dashboard" },
] as const;

const SECTION_COMPONENTS: Record<string, () => React.ReactNode> = {
  tokens: () => (
    <>
      <ColorTokens />
      <TypographyTokens />
      <SpacingTokens />
    </>
  ),
  buttons: () => <ButtonShowcase />,
  inputs: () => <InputShowcase />,
  selects: () => <SelectShowcase />,
  textarea: () => <TextareaShowcase />,
  "checkbox-radio-switch": () => <CheckboxRadioSwitchShowcase />,
  badges: () => <BadgeShowcase />,
  alerts: () => <AlertShowcase />,
  tables: () => <TableShowcase />,
  modals: () => <ModalShowcase />,
  pagination: () => <PaginationShowcase />,
  dropdowns: () => <DropdownShowcase />,
  "cards-panels": () => <CardPanelShowcase />,
  forms: () => <FormShowcase />,
  dashboard: () => <DashboardShowcase />,
};

function DesignSystemPageInner() {
  const [activeSection, setActiveSection] = useState("tokens");
  const onSectionChange = useCallback((id: string) => {
    setActiveSection(id);
  }, []);

  const ActiveComponent =
    SECTION_COMPONENTS[activeSection] ?? SECTION_COMPONENTS.tokens;

  return (
    <div className="flex h-full overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
      <DesignSystemSidebar
        sections={SECTIONS}
        activeSection={activeSection}
        onSectionChange={onSectionChange}
      />
      <div className="flex-1 overflow-y-auto p-6">
        <ActiveComponent />
      </div>
    </div>
  );
}

export const DesignSystemPage = memo(DesignSystemPageInner);
