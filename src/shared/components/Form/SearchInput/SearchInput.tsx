import { Search } from "lucide-react";
import { forwardRef } from "react";

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className"
> {
  className?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <div className={`relative w-full ${className}`}>
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Search className="h-4 w-4 text-text-muted" />
        </div>
        <input
          ref={ref}
          className={`block w-full rounded-md border border-border bg-surface py-2 pl-10 pr-3 text-sm placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm`}
          type="search"
          {...props}
        />
      </div>
    );
  },
);

SearchInput.displayName = "SearchInput";
