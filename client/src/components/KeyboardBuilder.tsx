import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  pointerWithin,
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
import { Plus, Trash2, Keyboard, LayoutGrid, Undo, Redo } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";


import { DroppableRow } from "./dnd/DroppableRow";
import { DraggableButton } from "./dnd/DraggableButton";
import { ButtonEditDialog } from "./ButtonEditDialog";
import { templates, type TemplateName } from "@/lib/templates";

import type { KeyboardRow, InlineButton } from "@shared/schema";

interface KeyboardBuilderProps {
  keyboard: KeyboardRow[];
  setKeyboard: (keyboard: KeyboardRow[] | ((current: KeyboardRow[]) => KeyboardRow[])) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function KeyboardBuilder({ keyboard, setKeyboard, undo, redo, canUndo, canRedo }: KeyboardBuilderProps) {
  const [editingButton, setEditingButton] = useState<{ rowId: string; button: InlineButton } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeButton, setActiveButton] = useState<InlineButton | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'z') {
        event.preventDefault();
        undo();
      } else if (event.ctrlKey && (event.key === 'y' || (event.shiftKey && event.key === 'Z'))) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const addRow = () => {
    const newRow: KeyboardRow = { id: nanoid(), buttons: [] };
    setKeyboard((current) => [...current, newRow]);
  };

  const removeRow = (rowId: string) => {
    setKeyboard((current) => current.filter((row) => row.id !== rowId));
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
      setKeyboard((current) => [...current, ...newRows]);
    }
  };

  const editButton = (rowId: string, button: InlineButton) => {
    setEditingButton({ rowId, button });
    setIsDialogOpen(true);
  };

  const saveButton = (button: InlineButton) => {
    if (!editingButton) return;
    const { rowId } = editingButton;
  
    setKeyboard(currentKeyboard => {
      let tempKeyboard = [...currentKeyboard];
  
      // First, update or add the button in its current row
      let isNewButton = true;
      let buttonExists = false;
      tempKeyboard = tempKeyboard.map(row => {
        if (row.id === rowId) {
          const existingIndex = row.buttons.findIndex(b => b.id === button.id);
          if (existingIndex > -1) {
            isNewButton = false;
            buttonExists = true;
            const newButtons = [...row.buttons];
            newButtons[existingIndex] = button;
            return { ...row, buttons: newButtons };
          }
        }
        return row;
      });
  
      // If it's a completely new button, add it.
      if (isNewButton) {
        const targetRowIndex = tempKeyboard.findIndex(r => r.id === rowId);
        if (targetRowIndex > -1) {
          buttonExists = true;
          tempKeyboard[targetRowIndex].buttons.push(button);
        }
      }
  
      // If the button is marked as wide, move it to its own row.
      if (button.isWide && buttonExists) {
        let buttonToMove: InlineButton | undefined;
        let originalRowIndex = -1;
  
        tempKeyboard = tempKeyboard.map((row, index) => {
          const btnIdx = row.buttons.findIndex(b => b.id === button.id);
          if (btnIdx > -1) {
            if (row.buttons.length > 1) { // Only move if it's not already alone
              originalRowIndex = index;
              [buttonToMove] = row.buttons.splice(btnIdx, 1);
            }
          }
          return row;
        });
  
        if (buttonToMove && originalRowIndex > -1) {
          const newRow: KeyboardRow = { id: nanoid(), buttons: [buttonToMove] };
          tempKeyboard.splice(originalRowIndex + 1, 0, newRow);
        }
      }
      
      // Clean up any empty rows that might have been created
      return tempKeyboard.filter(row => row.buttons.length > 0);
    });
  
    setIsDialogOpen(false);
    setEditingButton(null);
  };

  const deleteButton = (rowId: string, buttonId: string) => {
    setKeyboard((current) => {
        let tempKeyboard = current.map((row) => {
            if (row.id === rowId) {
                return { ...row, buttons: row.buttons.filter((b) => b.id !== buttonId) };
            }
            return row;
        });
        // remove empty rows
        return tempKeyboard.filter(row => row.buttons.length > 0);
    });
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
    const overRow = keyboard.find(r => r.id === over.id || r.buttons.some(b => b.id === over.id));
  
    if (!activeRow || !overRow) return;
  
    const activeButton = activeRow.buttons.find(b => b.id === active.id);
    if (!activeButton) return;
  
    if (activeButton.isWide) return; // Wide buttons are not draggable.
    
    if (overRow.buttons.some(b => b.isWide)) {
      return;
    }
  
    setKeyboard(currentKeyboard => {
      let newKeyboard = [...currentKeyboard];
    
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
          const activeRowIndex = newKeyboard.findIndex(r => r.id === activeRow.id);
          newKeyboard[activeRowIndex].buttons = arrayMove(activeRow.buttons, oldIndex, newIndex);
        }
      }
      return newKeyboard;
    });
  };
  

  return (
    <>
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-muted-foreground" />
              <Label className="text-lg font-medium">Inline Keyboard</Label>
            </div>
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo}>
                      <Undo className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Undo (Ctrl+Z)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo}>
                      <Redo className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Redo (Ctrl+Y)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Build interactive buttons for your message. Drag and drop to arrange.
          </p>

          <DndContext
            sensors={sensors}
            collisionDetection={pointerWithin}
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
              className="flex-1 hover:-translate-y-0.5 hover:shadow-md transition-all"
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
                    <Button key={name} variant="outline" size="sm" onClick={() => addTemplate(name)} className="hover:-translate-y-0.5 hover:shadow-md transition-all">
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
