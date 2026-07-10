import { memo } from "react";

export const CheckboxRadioSwitchShowcase = memo(
  function CheckboxRadioSwitchShowcase() {
    return (
      <section className="mb-10">
        <h2 className="text-xl font-bold text-text mb-6">
          Checkbox / Radio / Switch
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              Checkbox
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="size-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-text">Checked</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="size-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-text">Unchecked</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled
                  className="size-4 rounded border-slate-300 text-primary opacity-60"
                />
                <span className="text-sm text-text-muted">Disabled</span>
              </label>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              Radio
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="radio-demo"
                  defaultChecked
                  className="size-4 border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-text">Selected</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="radio-demo"
                  className="size-4 border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-text">Unselected</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  disabled
                  className="size-4 border-slate-300 text-primary opacity-60"
                />
                <span className="text-sm text-text-muted">Disabled</span>
              </label>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              Toggle
            </h3>
            <div className="space-y-4">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-primary rounded-full peer after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
                <span className="ms-2 text-sm text-text">Active</span>
              </label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-9 h-5 bg-muted rounded-full peer after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-surface after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
                <span className="ms-2 text-sm text-text">Inactive</span>
              </label>
              <label className="relative inline-flex items-center cursor-not-allowed">
                <input type="checkbox" disabled className="sr-only peer" />
                <div className="w-9 h-5 bg-muted rounded-full peer after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-surface after:rounded-full after:h-4 after:w-4 after:transition-all opacity-60" />
                <span className="ms-2 text-sm text-text-muted">Disabled</span>
              </label>
            </div>
          </div>
        </div>
      </section>
    );
  },
);
