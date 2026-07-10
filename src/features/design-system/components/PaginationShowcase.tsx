import { memo, useCallback, useState } from "react";

function PaginationDemo({ totalPages }: { totalPages: number }) {
  const [currentPage, setCurrentPage] = useState(1);
  const onPrev = useCallback(
    () => setCurrentPage((p) => Math.max(1, p - 1)),
    [],
  );
  const onNext = useCallback(
    () => setCurrentPage((p) => Math.min(totalPages, p + 1)),
    [totalPages],
  );

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav
      className="flex items-center justify-center gap-1"
      aria-label="Paginacion"
    >
      <button
        onClick={onPrev}
        disabled={currentPage === 1}
        className="inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-60 disabled:cursor-not-allowed"
        aria-label="Pagina anterior"
      >
        Anterior
      </button>
      {pages.map((page, idx) =>
        typeof page === "string" ? (
          <span
            key={`ellipsis-${idx}`}
            className="px-2 py-2 text-sm text-slate-400"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              page === currentPage
                ? "bg-primary text-primary-fg"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Pagina ${page}`}
          >
            {page}
          </button>
        ),
      )}
      <button
        onClick={onNext}
        disabled={currentPage === totalPages}
        className="inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-60 disabled:cursor-not-allowed"
        aria-label="Pagina siguiente"
      >
        Siguiente
      </button>
    </nav>
  );
}

export const PaginationShowcase = memo(function PaginationShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-6">Paginacion</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Primera pagina
          </h3>
          <PaginationDemo totalPages={5} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Pagina media
          </h3>
          <PaginationDemo totalPages={10} />
        </div>
      </div>
    </section>
  );
});
