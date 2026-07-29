import { useFormik } from "formik";
import { Eye, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  checkboxClassname,
  filterSelectClassname,
  inputClassname,
  selectClassname,
  tableClassname,
  tableColumnsClassname,
  tableFirstColumnClassname,
} from "@app/styles/styles";
import { selectUserPermissions } from "@features/auth/auth.slice";
import { Badge } from "@shared/components/Badge";
import { DetailRow } from "@shared/components/DetailRow";
import { ErrorsInForm } from "@shared/components/ErrorsInForm";
import {
  CustomCheckbox,
  CustomInput,
  CustomSelect,
  CustomTextArea,
  SearchInput,
} from "@shared/components/Form";
import { Pagination } from "@shared/components/Pagination";
import { CustomTable } from "@shared/components/Table";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";
import {
  unwrapMutation,
  type SubmitErrorState,
  type ValidationErrors,
} from "@shared/utils/validationErrors";

import { CATALOG_CONFIGS } from "./catalogs.constants";
import { catalogService } from "./catalogs.service";
import { useCatalogController } from "./hooks/useCatalogController";

import type { TableColumnProps } from "@shared/components/Table";
import type { SelectOptionT } from "@shared/components/Form/CustomSelect/CustomSelectProps";
import type {
  CatalogEntityT,
  CatalogFormValuesT,
  CatalogKeyT,
  CatalogListParamsT,
  CatalogOrderingT,
} from "./catalogs.types";

const orderingOptions: { label: string; value: CatalogOrderingT }[] = [
  { label: "Nombre (A-Z)", value: "name" },
  { label: "Nombre (Z-A)", value: "-name" },
  { label: "Código (A-Z)", value: "code" },
  { label: "Código (Z-A)", value: "-code" },
];

const parishTypeOptions: SelectOptionT[] = [
  { label: "Urbana", value: "URBANA" },
  { label: "Rural", value: "RURAL" },
];

const textareaClassname = {
  container: "w-full",
  label: "block text-sm font-medium text-text mb-1.5",
  input:
    "block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text shadow-sm transition focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-muted",
  error: "mt-1 text-xs text-danger",
};

const getFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    code: "Código",
    name: "Nombre",
    description: "Descripción",
    parish_type: "Tipo de parroquia",
    city: "Ciudad",
    non_field_errors: "Error general",
  };
  return labels[field] || field;
};

interface CatalogPageProps {
  catalogKey: CatalogKeyT;
}

export default function CatalogPage({ catalogKey }: CatalogPageProps) {
  const config = CATALOG_CONFIGS[catalogKey];
  const permissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(permissions, config.permissions.CREATE);
  const canEdit = hasPermission(permissions, config.permissions.UPDATE);
  const canDelete = hasPermission(permissions, config.permissions.DELETE);
  const {
    items,
    totalCount,
    isLoading,
    loadItems,
    createItem,
    updateItem,
    deleteItem,
  } = useCatalogController(catalogKey);

  const [cityOptions, setCityOptions] = useState<SelectOptionT[]>([]);
  const [viewingItem, setViewingItem] = useState<CatalogEntityT | null>(null);
  const [editingItem, setEditingItem] = useState<CatalogEntityT | null>(null);
  const [deletingItem, setDeletingItem] = useState<CatalogEntityT | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submitErrors, setSubmitErrors] = useState<SubmitErrorState>({
    general: [],
    validation: {},
  });

  const isEdit = !!editingItem;

  useEffect(() => {
    if (!config.hasCity) return;
    catalogService
      .list("cities", { page: 1, pageSize: 200, isActive: true })
      .then((result) =>
        setCityOptions(
          result.items.map((city) => ({
            label: city.name,
            value: city.id,
          })),
        ),
      )
      .catch(() => setCityOptions([]));
  }, [config.hasCity]);

  const openForm = useCallback((item?: CatalogEntityT) => {
    setEditingItem(item ?? null);
    setSubmitErrors({ general: [], validation: {} });
    setIsFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setEditingItem(null);
    setSubmitErrors({ general: [], validation: {} });
    setIsFormOpen(false);
  }, []);

  const getInitialValues = (): CatalogFormValuesT => ({
    code: editingItem?.code ?? "",
    name: editingItem?.name ?? "",
    description: editingItem?.description ?? "",
    parish_type: editingItem?.parish_type ?? "URBANA",
    city: editingItem?.city ? String(editingItem.city) : "",
    is_active: editingItem?.is_active ?? true,
  });

  const validate = (values: CatalogFormValuesT) => {
    const errors: ValidationErrors = {};
    if (!values.code.trim()) errors.code = "El código es obligatorio";
    if (!values.name.trim()) errors.name = "El nombre es obligatorio";
    if (config.hasParishType && !values.parish_type) {
      errors.parish_type = "El tipo de parroquia es obligatorio";
    }
    if (config.hasCity && !values.city) {
      errors.city = "La ciudad es obligatoria";
    }
    return errors;
  };

  const formik = useFormik<CatalogFormValuesT>({
    initialValues: getInitialValues(),
    enableReinitialize: true,
    validate,
    onSubmit: async (values) => {
      setSubmitErrors({ general: [], validation: {} });
      const payload: Partial<CatalogFormValuesT> = {
        code: values.code.trim(),
        name: values.name.trim(),
        is_active: values.is_active,
      };
      if (config.hasDescription) {
        payload.description = values.description.trim();
      }
      if (config.hasParishType) {
        payload.parish_type = values.parish_type;
      }
      if (config.hasCity) {
        payload.city = values.city;
      }

      const response = editingItem
        ? await unwrapMutation(
            { key: catalogKey, id: editingItem.id, data: payload },
            updateItem,
          )
        : await unwrapMutation({ key: catalogKey, data: payload }, createItem);

      if (response.ok) {
        closeForm();
        return;
      }
      setSubmitErrors(response.errors);
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            {config.title}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {config.description}
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => openForm()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="size-4" />
            Nuevo {config.singular}
          </button>
        )}
      </div>

      <CatalogTable
        catalogKey={catalogKey}
        items={items}
        totalCount={totalCount}
        isLoading={isLoading}
        loadItems={loadItems}
        onEdit={openForm}
        onView={setViewingItem}
        onDelete={setDeletingItem}
        cityOptions={cityOptions}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeForm} />
          <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-text">
                  {isEdit ? `Editar ${config.singular}` : `Nuevo ${config.singular}`}
                </h3>
                <p className="mt-0.5 text-sm text-text-secondary">
                  {isEdit ? "Actualice los datos del catálogo" : "Complete los datos del catálogo"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              >
                <X className="size-5" />
              </button>
            </div>

            {(submitErrors.general.length > 0 ||
              Object.keys(submitErrors.validation).length > 0) && (
              <ErrorsInForm
                submitErrors={submitErrors}
                getFieldLabel={getFieldLabel}
              />
            )}

            <form onSubmit={formik.handleSubmit} className="space-y-4 p-5">
              <CustomInput
                label="Código"
                name="code"
                placeholder="Código único"
                value={formik.values.code}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="text"
                error={formik.touched.code ? formik.errors.code : undefined}
                className={inputClassname}
              />
              <CustomInput
                label="Nombre"
                name="name"
                placeholder={`Nombre de ${config.singular.toLowerCase()}`}
                value={formik.values.name}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="text"
                error={formik.touched.name ? formik.errors.name : undefined}
                className={inputClassname}
              />
              {config.hasParishType && (
                <CustomSelect
                  label="Tipo de parroquia"
                  name="parish_type"
                  value={formik.values.parish_type}
                  options={parishTypeOptions}
                  onChange={(option) =>
                    formik.setFieldValue("parish_type", option.value)
                  }
                  error={
                    formik.touched.parish_type
                      ? formik.errors.parish_type
                      : undefined
                  }
                  className={selectClassname}
                />
              )}
              {config.hasCity && (
                <CustomSelect
                  label="Ciudad"
                  name="city"
                  value={formik.values.city}
                  options={cityOptions}
                  onChange={(option) =>
                    formik.setFieldValue("city", String(option.value))
                  }
                  error={formik.touched.city ? formik.errors.city : undefined}
                  className={selectClassname}
                />
              )}
              {config.hasDescription && (
                <CustomTextArea
                  label="Descripción"
                  name="description"
                  placeholder="Descripción opcional"
                  value={formik.values.description}
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  rows={3}
                  error={
                    formik.touched.description
                      ? formik.errors.description
                      : undefined
                  }
                  className={textareaClassname}
                />
              )}
              {isEdit && (
                <CustomCheckbox
                  name="is_active"
                  checked={formik.values.is_active}
                  onChange={(event) =>
                    formik.setFieldValue("is_active", event.target.checked)
                  }
                  label="Activo"
                  className={checkboxClassname}
                />
              )}
              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {formik.isSubmitting ? "Guardando..." : isEdit ? "Actualizar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CatalogViewModal
        item={viewingItem}
        catalogKey={catalogKey}
        cityOptions={cityOptions}
        onClose={() => setViewingItem(null)}
      />
      <CatalogDeleteModal
        item={deletingItem}
        singular={config.singular}
        onClose={() => setDeletingItem(null)}
        onDelete={deleteItem}
      />
    </div>
  );
}

interface CatalogTableProps {
  catalogKey: CatalogKeyT;
  items: CatalogEntityT[];
  totalCount: number;
  isLoading: boolean;
  loadItems: (params?: CatalogListParamsT) => void;
  onEdit: (item: CatalogEntityT) => void;
  onView: (item: CatalogEntityT) => void;
  onDelete: (item: CatalogEntityT) => void;
  cityOptions: SelectOptionT[];
  canEdit: boolean;
  canDelete: boolean;
}

function CatalogTable({
  catalogKey,
  items,
  totalCount,
  isLoading,
  loadItems,
  onEdit,
  onView,
  onDelete,
  cityOptions,
  canEdit,
  canDelete,
}: CatalogTableProps) {
  const config = CATALOG_CONFIGS[catalogKey];
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [ordering, setOrdering] = useState<CatalogOrderingT>("name");
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetchData = useCallback(
    (params?: CatalogListParamsT) => loadItems(params),
    [loadItems],
  );

  useEffect(() => {
    fetchData({ page: 1, pageSize, ordering });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cityById = useMemo(
    () => new Map(cityOptions.map((city) => [Number(city.value), city.label])),
    [cityOptions],
  );

  const columns: TableColumnProps<CatalogEntityT>[] = [
    {
      key: "name",
      label: "Nombre",
      className: tableFirstColumnClassname,
      render: (item) => <span>{item.name}</span>,
    },
    {
      key: "code",
      label: "Código",
      className: tableColumnsClassname,
      render: (item) => <span>{item.code}</span>,
    },
  ];

  if (config.hasCity) {
    columns.push({
      key: "city",
      label: "Ciudad",
      className: tableColumnsClassname,
      render: (item) => <span>{cityById.get(Number(item.city)) ?? item.city}</span>,
    });
  }

  if (config.hasParishType) {
    columns.push({
      key: "parish_type",
      label: "Tipo",
      className: tableColumnsClassname,
      render: (item) => <span>{item.parish_type === "RURAL" ? "Rural" : "Urbana"}</span>,
    });
  }

  if (config.hasDescription) {
    columns.push({
      key: "description",
      label: "Descripción",
      className: tableColumnsClassname,
      render: (item) => (
        <span className="line-clamp-1 max-w-60 text-ellipsis">
          {item.description || "-"}
        </span>
      ),
    });
  }

  columns.push({
    key: "is_active",
    label: "Estado",
    className: tableColumnsClassname,
    render: (item) =>
      item.is_active ? (
        <Badge variant="default">Activo</Badge>
      ) : (
        <Badge variant="outline">Inactivo</Badge>
      ),
  });

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearch(value);
    setPage(1);
    setHasSearched(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchData({
        page: 1,
        pageSize,
        ordering,
        search: value || undefined,
      });
    }, 400);
  };

  const handleOrdering = (newOrdering: CatalogOrderingT) => {
    setOrdering(newOrdering);
    setPage(1);
    fetchData({ page: 1, pageSize, ordering: newOrdering, search });
  };

  const hasNextPage = totalCount > page * pageSize;

  return (
    <div className="overflow-visible rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
        <SearchInput
          name="search"
          type="text"
          onChange={handleSearch}
          value={search}
          className="relative min-w-50 flex-1"
          placeholder={config.searchPlaceholder}
        />
        <CustomSelect
          name="ordering"
          label=""
          placeholder="Ordenar por"
          value={ordering}
          options={orderingOptions}
          onChange={(option) =>
            handleOrdering(option.value as CatalogOrderingT)
          }
          className={filterSelectClassname}
        />
      </div>
      <CustomTable<CatalogEntityT>
        data={items}
        columns={columns}
        isLoading={isLoading && items.length === 0}
        emptyMessage={
          hasSearched
            ? "No se encontraron registros con los filtros aplicados"
            : config.emptyMessage
        }
        actionsTitle="Acciones"
        className={tableClassname}
        loadingMessage={`Cargando ${config.title.toLowerCase()}...`}
        rowActions={(item) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(item)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
              title="Ver detalle"
            >
              <Eye className="size-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="inline-flex items-center justify-center rounded-md p-2 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
                title="Editar"
              >
                <Pencil className="size-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="inline-flex items-center justify-center rounded-md p-2 text-danger transition-colors hover:bg-danger-bg hover:text-danger"
                title="Desactivar"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
        )}
      />
      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalCount}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        onPageChange={(newPage) => {
          setPage(newPage);
          fetchData({ page: newPage, pageSize, ordering, search });
        }}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
          fetchData({ page: 1, pageSize: newSize, ordering, search });
        }}
      />
    </div>
  );
}

interface CatalogViewModalProps {
  item: CatalogEntityT | null;
  catalogKey: CatalogKeyT;
  cityOptions: SelectOptionT[];
  onClose: () => void;
}

function CatalogViewModal({
  item,
  catalogKey,
  cityOptions,
  onClose,
}: CatalogViewModalProps) {
  const config = CATALOG_CONFIGS[catalogKey];
  const cityName = cityOptions.find(
    (option) => Number(option.value) === Number(item?.city),
  )?.label;

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Detalle de {config.singular}
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Información del registro
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text-secondary"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="space-y-5 p-6">
          <DetailRow icon={<config.icon className="size-4" />} label="Nombre" value={item.name} />
          <DetailRow icon={<config.icon className="size-4" />} label="Código" value={item.code} />
          {config.hasCity && (
            <DetailRow icon={<config.icon className="size-4" />} label="Ciudad" value={cityName ?? String(item.city ?? "-")} />
          )}
          {config.hasParishType && (
            <DetailRow icon={<config.icon className="size-4" />} label="Tipo" value={item.parish_type === "RURAL" ? "Rural" : "Urbana"} />
          )}
          {config.hasDescription && (
            <DetailRow icon={<config.icon className="size-4" />} label="Descripción" value={item.description || "Sin descripción"} />
          )}
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-text-secondary">
              <span className="size-2 rounded-full bg-current" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Estado
              </p>
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium ${item.is_active ? "bg-success-bg text-success" : "bg-muted text-text-secondary"}`}
              >
                {item.is_active ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-muted"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

interface CatalogDeleteModalProps {
  item: CatalogEntityT | null;
  singular: string;
  onClose: () => void;
  onDelete: (id: number) => Promise<unknown>;
}

function CatalogDeleteModal({
  item,
  singular,
  onClose,
  onDelete,
}: CatalogDeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!item) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete(item.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo desactivar");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={!isDeleting ? onClose : undefined}
      />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="text-lg font-semibold text-text">
            Desactivar {singular}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="space-y-3 p-5">
          <p className="text-sm text-text-secondary">
            ¿Desactivar <span className="font-semibold text-text">{item.name}</span>?
          </p>
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-muted disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger disabled:opacity-60"
          >
            {isDeleting ? "Desactivando..." : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
