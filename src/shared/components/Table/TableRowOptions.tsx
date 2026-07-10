import { Edit, Eye, Trash } from "lucide-react";

type options = "edit" | "delete" | "view";
interface TableRowOptionsProps {
  onEdit: () => void;
  onDelete?: () => void;
  onView?: () => void;
  activeOption: options[];
}
export const TableRowOptions: React.FC<TableRowOptionsProps> = ({
  onEdit,
  onDelete,
  onView,
  activeOption,
}) => {
  return (
    <div className="flex items-center justify-center space-x-2">
      {activeOption.includes("view") && (
        <button
          className="rounded-full bg-primary-soft p-2 text-xs text-primary hover:bg-primary hover:text-primary-fg transition-colors"
          onClick={onView}
        >
          <Eye />
        </button>
      )}
      {activeOption.includes("edit") && (
        <button
          className="rounded-full bg-success-bg p-2 text-xs text-success hover:bg-success hover:text-white transition-colors"
          onClick={onEdit}
        >
          <Edit />
        </button>
      )}
      {activeOption.includes("delete") && (
        <button
          className="rounded-full bg-danger-bg p-2 text-xs text-danger hover:bg-danger hover:text-white transition-colors"
          onClick={onDelete}
        >
          <Trash />
        </button>
      )}
    </div>
  );
};
