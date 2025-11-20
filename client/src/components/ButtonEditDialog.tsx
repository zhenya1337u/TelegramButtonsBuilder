import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import type { InlineButton, ButtonType } from "@shared/schema";

interface ButtonEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  button: InlineButton | null;
  onSave: (button: InlineButton) => void;
}

export function ButtonEditDialog({ open, onOpenChange, button, onSave }: ButtonEditDialogProps) {
  const [text, setText] = useState("");
  const [type, setType] = useState<ButtonType>("callback");
  const [value, setValue] = useState("");
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    if (button) {
      setText(button.text);
      setType(button.type);
      setValue(button.value);
      setIsWide(button.isWide || false);
    } else {
      setText("");
      setType("callback");
      setValue("");
      setIsWide(false);
    }
  }, [button, open]);

  const handleSave = () => {
    if (!button) return;
    
    const updatedButton: InlineButton = {
      ...button,
      text: text.trim() || "Button",
      type,
      value: value.trim() || (type === "callback" ? "data" : "https://example.com"),
      isWide,
    };
    onSave(updatedButton);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-button-edit">
        <DialogHeader>
          <DialogTitle>Configure Button</DialogTitle>
          <DialogDescription>
            Set the text and action for this inline keyboard button
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Button Text */}
          <div className="space-y-2">
            <Label htmlFor="button-text">Button Text</Label>
            <Input
              id="button-text"
              data-testid="input-button-text"
              placeholder="Click me"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={100}
            />
          </div>

          {/* Button Type */}
          <div className="space-y-3">
            <Label>Button Type</Label>
            <RadioGroup value={type} onValueChange={(value) => setType(value as ButtonType)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="callback" id="callback" data-testid="radio-callback" />
                <Label htmlFor="callback" className="font-normal cursor-pointer">
                  Callback Data
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="url" id="url" data-testid="radio-url" />
                <Label htmlFor="url" className="font-normal cursor-pointer">
                  URL
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Button Value */}
          <div className="space-y-2">
            <Label htmlFor="button-value">
              {type === "callback" ? "Callback Data" : "URL"}
            </Label>
            <Input
              id="button-value"
              data-testid="input-button-value"
              placeholder={
                type === "callback" 
                  ? "button_clicked_123" 
                  : "https://example.com"
              }
              value={value}
              onChange={(e) => setValue(e.target.value)}
              maxLength={type === "callback" ? 64 : 2000}
            />
            {type === "callback" && (
              <p className="text-sm text-muted-foreground">
                Max 64 bytes for callback data
              </p>
            )}
          </div>
          
          {/* Full Width */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="full-width" className="font-medium">
                Full Width Button
              </Label>
              <p className="text-sm text-muted-foreground">
                Display this button on its own row.
              </p>
            </div>
            <Switch
              id="full-width"
              checked={isWide}
              onCheckedChange={setIsWide}
              data-testid="switch-full-width"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!text.trim() || !value.trim()}
            data-testid="button-save"
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
