import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import type { InlineButton } from "@shared/schema";
import { cn } from "@/lib/utils";

interface DraggableButtonProps {
  button: InlineButton;
  onEdit: () => void;
  onDelete: () => void;
}

export function DraggableButton({ button, onEdit, onDelete }: DraggableButtonProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: button.id, disabled: button.isWide });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : "auto",
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 group",
        button.isWide && "w-full flex-grow"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className={cn(
          "cursor-grab touch-none p-2",
          button.isWide && "cursor-not-allowed"
        )}
      >
        <GripVertical className="w-5 h-5 text-muted-foreground" />
      </div>

      <button
        onClick={onEdit}
        className="flex-1 bg-[#2b5278] hover:bg-[#3a6a94] transition-colors text-white text-sm font-medium py-2 px-4 rounded-md text-center"
      >
        {button.text}
      </button>

      <button
        onClick={onDelete}
        className="p-2 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 className="w-4 h-4 text-destructive" />
      </button>
    </div>
  );
}
