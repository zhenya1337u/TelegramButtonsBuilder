import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { nanoid } from "nanoid";

import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Keyboard, LayoutGrid } from "lucide-react";

import { DroppableRow } from "./dnd/DroppableRow";
import { DraggableButton } from "./dnd/DraggableButton";
import { ButtonEditDialog } from "./ButtonEditDialog";
import { templates, type TemplateName } from "@/lib/templates";

import type { KeyboardRow, InlineButton } from "@shared/schema";

interface KeyboardBuilderProps {
  keyboard: KeyboardRow[];
  setKeyboard: (keyboard: KeyboardRow[]) => void;
}

export function KeyboardBuilder({ keyboard, setKeyboard }: KeyboardBuilderProps) {
  const [editingButton, setEditingButton] = useState<{ rowId: string; button: InlineButton } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeButton, setActiveButton] = useState<InlineButton | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const addRow = () => {
    const newRow: KeyboardRow = { id: nanoid(), buttons: [] };
    setKeyboard([...keyboard, newRow]);
  };

  const removeRow = (rowId: string) => {
    setKeyboard(keyboard.filter((row) => row.id !== rowId));
  };

  const addButtonToRow = (rowId: string) => {
    const newButton: InlineButton = {
      id: nanoid(),
      text: "New Button",
      type: "callback",
      value: "button_data",
      isWide: false,
    };
    setEditingButton({ rowId, button: newButton });
    setIsDialogOpen(true);
  };

  const addTemplate = (templateName: TemplateName) => {
    const templateGenerator = templates[templateName];
    if (templateGenerator) {
      const newRows = templateGenerator();
      setKeyboard([...keyboard, ...newRows]);
    }
  };

  const editButton = (rowId: string, button: InlineButton) => {
    setEditingButton({ rowId, button });
    setIsDialogOpen(true);
  };

  const saveButton = (button: InlineButton) => {
    if (!editingButton) return;
    const { rowId, button: originalButton } = editingButton;

    let tempKeyboard = [...keyboard];

    // First, update or add the button in its current row
    let isNewButton = true;
    tempKeyboard = tempKeyboard.map(row => {
      if (row.id === rowId) {
        const existingIndex = row.buttons.findIndex(b => b.id === button.id);
        if (existingIndex > -1) {
          isNewButton = false;
          const newButtons = [...row.buttons];
          newButtons[existingIndex] = button;
          return { ...row, buttons: newButtons };
        } else {
          return { ...row, buttons: [...row.buttons, button] };
        }
      }
      return row;
    });
    
    // If the button is marked as wide, move it to its own row.
    if (button.isWide) {
      let buttonToMove: InlineButton | undefined;
      let originalRowIndex = -1;

      tempKeyboard = tempKeyboard.map((row, index) => {
        const btnIdx = row.buttons.findIndex(b => b.id === button.id);
        if (btnIdx > -1) {
          originalRowIndex = index;
          [buttonToMove] = row.buttons.splice(btnIdx, 1);
        }
        return row;
      });

      if (buttonToMove) {
        const newRow: KeyboardRow = { id: nanoid(), buttons: [buttonToMove] };
        // If it was a new button in an existing row or it was not alone in its original row
        if (isNewButton || tempKeyboard[originalRowIndex].buttons.length > 0) {
            tempKeyboard.splice(originalRowIndex + 1, 0, newRow);
        } else { // It was already alone, just update it in place
            tempKeyboard[originalRowIndex] = newRow;
        }
      }
    }
    
    // Clean up any empty rows that might have been created
    tempKeyboard = tempKeyboard.filter(row => row.buttons.length > 0 || row.id === rowId);
    tempKeyboard = tempKeyboard.filter(row => row.buttons.length > 0);


    setKeyboard(tempKeyboard);
    setIsDialogOpen(false);
    setEditingButton(null);
  };

  const deleteButton = (rowId: string, buttonId: string) => {
    let tempKeyboard = keyboard.map((row) => {
      if (row.id === rowId) {
        return { ...row, buttons: row.buttons.filter((b) => b.id !== buttonId) };
      }
      return row;
    });
    // remove empty rows
    tempKeyboard = tempKeyboard.filter(row => row.buttons.length > 0);
    setKeyboard(tempKeyboard);
  };

  function findRow(buttonId: string): KeyboardRow | undefined {
    return keyboard.find(row => row.buttons.some(button => button.id === buttonId));
  }
  
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const row = findRow(active.id as string);
    const button = row?.buttons.find(b => b.id === active.id);
    if(button) {
      setActiveButton(button);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveButton(null);
    if (!over || !active.id) return;
  
    const activeRow = findRow(active.id as string);
    // Find over row, whether it's the row itself or a button within the row
    const overRow = keyboard.find(r => r.id === over.id || r.buttons.some(b => b.id === over.id));
  
    if (!activeRow || !overRow) return;
  
    const activeButton = activeRow.buttons.find(b => b.id === active.id);
    if (!activeButton) return;
  
    // --- Validation Rules ---
    // 1. Don't allow dropping a wide button on a row that is not empty
    if (activeButton.isWide && overRow.buttons.length > 0 && overRow.id !== activeRow.id) {
      return;
    }
    // 2. Don't allow dropping a normal button on a row with a wide button
    if (!activeButton.isWide && overRow.buttons.some(b => b.isWide)) {
      return;
    }
  
    let newKeyboard = [...keyboard];
  
    // Moving to a different row
    if (activeRow.id !== overRow.id) {
      const activeRowIndex = newKeyboard.findIndex(r => r.id === activeRow.id);
      const overRowIndex = newKeyboard.findIndex(r => r.id === overRow.id);
      const overButtonIndex = overRow.buttons.findIndex(b => b.id === over.id);
      const overIndex = overButtonIndex !== -1 ? overButtonIndex : overRow.buttons.length;
      
      const [movedButton] = newKeyboard[activeRowIndex].buttons.splice(newKeyboard[activeRowIndex].buttons.findIndex(b => b.id === active.id), 1);
      newKeyboard[overRowIndex].buttons.splice(overIndex, 0, movedButton);
      
      // Remove empty rows
      newKeyboard = newKeyboard.filter(r => r.buttons.length > 0);

    } else { // Moving within the same row
      const oldIndex = activeRow.buttons.findIndex(b => b.id === active.id);
      const newIndex = overRow.buttons.findIndex(b => b.id === over.id);
      if (oldIndex !== newIndex) {
        newKeyboard[newKeyboard.findIndex(r => r.id === activeRow.id)].buttons = arrayMove(activeRow.buttons, oldIndex, newIndex);
      }
    }
    setKeyboard(newKeyboard);
  };
  

  return (
    <>
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-muted-foreground" />
            <Label className="text-lg font-medium">Inline Keyboard</Label>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Build interactive buttons for your message. Drag and drop to arrange.
          </p>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="space-y-2" data-testid="keyboard-rows">
              {keyboard.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-md border-2 border-dashed">
                  No keyboard buttons yet. Add a row to get started.
                </div>
              ) : (
                keyboard.map((row, rowIndex) => (
                  <div key={row.id} className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground min-w-[60px]">
                      Row {rowIndex + 1}:
                    </span>
                    <div className="flex-1">
                      <DroppableRow
                        row={row}
                        onEditButton={(button) => editButton(row.id, button)}
                        onDeleteButton={(buttonId) => deleteButton(row.id, buttonId)}
                        onAddButton={() => addButtonToRow(row.id)}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRow(row.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
            <DragOverlay>
              {activeButton ? <DraggableButton button={activeButton} onEdit={() => {}} onDelete={() => {}} /> : null}
            </DragOverlay>
          </DndContext>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={addRow}
              variant="outline"
              className="flex-1"
              data-testid="button-add-row"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Row
            </Button>
          </div>

          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-muted-foreground" />
                <Label className="text-lg font-medium">Templates</Label>
            </div>
            <div className="flex flex-wrap gap-2">
                {(Object.keys(templates) as TemplateName[]).map(name => (
                    <Button key={name} variant="outline" size="sm" onClick={() => addTemplate(name)}>
                        {name}
                    </Button>
                ))}
            </div>
          </div>

        </div>
      </Card>

      <ButtonEditDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        button={editingButton?.button || null}
        onSave={saveButton}
      />
    </>
  );
}
