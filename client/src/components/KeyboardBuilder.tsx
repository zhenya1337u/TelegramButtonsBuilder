import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Keyboard } from "lucide-react";
import { ButtonEditDialog } from "./ButtonEditDialog";
import type { KeyboardRow, InlineButton } from "@shared/schema";
import { nanoid } from "nanoid";

interface KeyboardBuilderProps {
  keyboard: KeyboardRow[];
  setKeyboard: (keyboard: KeyboardRow[]) => void;
}

export function KeyboardBuilder({ keyboard, setKeyboard }: KeyboardBuilderProps) {
  const [editingButton, setEditingButton] = useState<{ rowId: string; button: InlineButton } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const addRow = () => {
    const newRow: KeyboardRow = {
      id: nanoid(),
      buttons: [],
    };
    setKeyboard([...keyboard, newRow]);
  };

  const removeLastRow = () => {
    if (keyboard.length > 0) {
      setKeyboard(keyboard.slice(0, -1));
    }
  };

  const addButtonToRow = (rowId: string) => {
    const newButton: InlineButton = {
      id: nanoid(),
      text: "New Button",
      type: "callback",
      value: "button_data",
    };
    setEditingButton({ rowId, button: newButton });
    setIsDialogOpen(true);
  };

  const editButton = (rowId: string, button: InlineButton) => {
    setEditingButton({ rowId, button });
    setIsDialogOpen(true);
  };

  const saveButton = (button: InlineButton) => {
    if (!editingButton) return;

    const { rowId } = editingButton;
    const updatedKeyboard = keyboard.map((row) => {
      if (row.id === rowId) {
        const existingIndex = row.buttons.findIndex((b) => b.id === button.id);
        if (existingIndex >= 0) {
          // Update existing button
          const newButtons = [...row.buttons];
          newButtons[existingIndex] = button;
          return { ...row, buttons: newButtons };
        } else {
          // Add new button
          return { ...row, buttons: [...row.buttons, button] };
        }
      }
      return row;
    });
    setKeyboard(updatedKeyboard);
    setIsDialogOpen(false);
    setEditingButton(null);
  };

  const deleteButton = (rowId: string, buttonId: string) => {
    const updatedKeyboard = keyboard.map((row) => {
      if (row.id === rowId) {
        return { ...row, buttons: row.buttons.filter((b) => b.id !== buttonId) };
      }
      return row;
    });
    setKeyboard(updatedKeyboard);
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
            Build interactive buttons for your message
          </p>

          {/* Keyboard Rows */}
          <div className="space-y-2" data-testid="keyboard-rows">
            {keyboard.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-md border-2 border-dashed">
                No keyboard buttons yet. Add a row to get started.
              </div>
            ) : (
              keyboard.map((row, rowIndex) => (
                <div
                  key={row.id}
                  className="flex items-center gap-2 p-3 bg-muted/30 rounded-md"
                  data-testid={`keyboard-row-${rowIndex}`}
                >
                  <span className="text-sm text-muted-foreground min-w-[60px]">
                    Row {rowIndex + 1}:
                  </span>
                  
                  <div className="flex flex-wrap gap-2 flex-1">
                    {row.buttons.map((button) => (
                      <Badge
                        key={button.id}
                        variant="secondary"
                        className="cursor-pointer hover-elevate group relative pr-8"
                        onClick={() => editButton(row.id, button)}
                        data-testid={`button-${button.id}`}
                      >
                        <span>{button.text}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteButton(row.id, button.id);
                          }}
                          className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`button-delete-${button.id}`}
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </button>
                      </Badge>
                    ))}
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2"
                      onClick={() => addButtonToRow(row.id)}
                      data-testid={`button-add-to-row-${rowIndex}`}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Row Controls */}
          <div className="flex gap-2">
            <Button
              onClick={addRow}
              variant="outline"
              className="flex-1"
              data-testid="button-add-row"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Row
            </Button>
            
            <Button
              onClick={removeLastRow}
              variant="outline"
              disabled={keyboard.length === 0}
              data-testid="button-remove-row"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Remove Last
            </Button>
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
