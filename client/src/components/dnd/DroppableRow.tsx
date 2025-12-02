import { useDroppable } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { AnimatePresence } from "framer-motion";
import { DraggableButton } from "./DraggableButton";
import { Plus } from "lucide-react";
import type { KeyboardRow, InlineButton } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DroppableRowProps {
  row: KeyboardRow;
  onEditButton: (button: InlineButton) => void;
  onDeleteButton: (buttonId: string) => void;
  onAddButton: () => void;
}

export function DroppableRow({ row, onEditButton, onDeleteButton, onAddButton }: DroppableRowProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: row.id,
    disabled: row.buttons.some(b => b.isWide),
  });

  const isWideRow = row.buttons.some(b => b.isWide);

  return (
    <SortableContext id={row.id} items={row.buttons.map(b => b.id)} strategy={horizontalListSortingStrategy}>
      <div
        ref={setNodeRef}
        className={cn(
            "flex items-center gap-2 p-3 bg-muted/30 rounded-md min-h-[70px] transition-colors",
            isOver && "bg-primary/10"
        )}
      >
        <div className="flex flex-wrap gap-2 flex-1">
          <AnimatePresence>
            {row.buttons.map((button) => (
              <DraggableButton
                key={button.id}
                button={button}
                onEdit={() => onEditButton(button)}
                onDelete={() => onDeleteButton(button.id)}
              />
            ))}
          </AnimatePresence>
          {!isWideRow && (
            <Button
              size="sm"
              variant="ghost"
              className="h-9 px-2"
              onClick={onAddButton}
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </SortableContext>
  );
}
