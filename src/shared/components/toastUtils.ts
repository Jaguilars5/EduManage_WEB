export type ToastVariantT = "success" | "error" | "info" | "warning";

let toastIdCounter = 0;
let addToastFn: ((message: string, variant: ToastVariantT) => void) | null =
  null;

export function toast(message: string, variant: ToastVariantT = "info") {
  addToastFn?.(message, variant);
}

export const _addToastFn = (fn: typeof addToastFn) => {
  addToastFn = fn;
};

export const _getNextId = (): number => ++toastIdCounter;
