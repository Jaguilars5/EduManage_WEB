import { AlertCircle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { _addToastFn, _getNextId } from "./toastUtils";

import type { ToastVariantT } from "./toastUtils";
interface ToastItemProps {
  message: string;
  variant: ToastVariantT;
  onDismiss: () => void;
}

const VARIANT_STYLES: Record<
  ToastVariantT,
  { container: string; icon: typeof Info }
> = {
  success: {
    container: "border-success/30 bg-success-bg text-success",
    icon: CheckCircle2,
  },
  error: {
    container: "border-danger/30 bg-danger-bg text-danger",
    icon: XCircle,
  },
  info: { container: "border-info/30 bg-info-bg text-info", icon: Info },
  warning: {
    container: "border-warning/30 bg-warning-bg text-warning",
    icon: AlertCircle,
  },
};

function ToastItem({ message, variant, onDismiss }: ToastItemProps) {
  const styles = VARIANT_STYLES[variant];
  const Icon = styles.icon;

  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm ${styles.container}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 rounded p-0.5 opacity-60 transition hover:opacity-100"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const [items, setItems] = useState<
    { id: number; message: string; variant: ToastVariantT }[]
  >([]);

  const add = useCallback((message: string, variant: ToastVariantT) => {
    const id = _getNextId();
    setItems((prev) => [...prev, { id, message, variant }]);
  }, []);

  useEffect(() => {
    _addToastFn(add);
    return () => _addToastFn(null);
  }, [add]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {items.map((item) => (
        <ToastItem
          key={item.id}
          message={item.message}
          variant={item.variant}
          onDismiss={() => dismiss(item.id)}
        />
      ))}
    </div>
  );
}
