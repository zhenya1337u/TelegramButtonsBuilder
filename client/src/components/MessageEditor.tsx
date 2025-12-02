import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Code2, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { KeyboardBuilder } from "./KeyboardBuilder";
import type { ParseMode, CodeLibrary, KeyboardRow } from "@shared/schema";

interface MessageEditorProps {
  messageText: string;
  setMessageText: (text: string) => void;
  parseMode: ParseMode;
  setParseMode: (mode: ParseMode) => void;
  imageUrl: string;
  setImageUrl: (url: string) => void;
  keyboard: KeyboardRow[];
  setKeyboard: (keyboard: KeyboardRow[] | ((current: KeyboardRow[]) => KeyboardRow[])) => void;
  codeLibrary: CodeLibrary;
  setCodeLibrary: (library: CodeLibrary) => void;
  onGenerateCode: () => void;
  undoKeyboard: () => void;
  redoKeyboard: () => void;
  canUndoKeyboard: boolean;
  canRedoKeyboard: boolean;
}

export function MessageEditor({
  messageText,
  setMessageText,
  parseMode,
  setParseMode,
  imageUrl,
  setImageUrl,
  keyboard,
  setKeyboard,
  codeLibrary,
  setCodeLibrary,
  onGenerateCode,
  undoKeyboard,
  redoKeyboard,
  canUndoKeyboard,
  canRedoKeyboard,
}: MessageEditorProps) {
  const charCount = messageText.length;
  const maxChars = 4096;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20,
      },
    },
  };

  const glowStyle = {
    boxShadow: "0 0 15px 5px hsl(var(--primary) / 0.2)",
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={cardVariants} style={glowStyle}>
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="message-text" className="text-lg font-medium">
                Message Text
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your message content with formatting
              </p>
            </div>
            
            <Textarea
              id="message-text"
              data-testid="input-message-text"
              placeholder="Enter your message here..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="min-h-48 resize-none text-base"
              maxLength={maxChars}
            />
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">
                {charCount} / {maxChars} characters
              </span>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={cardVariants} style={glowStyle}>
        <Card className="p-6">
          <div className="space-y-4">
            <Label className="text-lg font-medium">Format Mode</Label>
            
            <RadioGroup
              value={parseMode}
              onValueChange={(value) => setParseMode(value as ParseMode)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="HTML" id="html" data-testid="radio-html" />
                <Label htmlFor="html" className="font-normal cursor-pointer">
                  HTML
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="MarkdownV2" id="markdown" data-testid="radio-markdown" />
                <Label htmlFor="markdown" className="font-normal cursor-pointer">
                  MarkdownV2
                </Label>
              </div>
            </RadioGroup>
            
            <div className="text-sm text-muted-foreground bg-muted/50 rounded-md p-3">
              {parseMode === "HTML" ? (
                <p>
                  <strong>HTML:</strong> Use <code className="bg-background px-1 rounded">&lt;b&gt;</code>,{" "}
                  <code className="bg-background px-1 rounded">&lt;i&gt;</code>,{" "}
                  <code className="bg-background px-1 rounded">&lt;code&gt;</code>,{" "}
                  <code className="bg-background px-1 rounded">&lt;a href=""&gt;</code> tags
                </p>
              ) : (
                <p>
                  <strong>MarkdownV2:</strong> Use <code className="bg-background px-1 rounded">*bold*</code>,{" "}
                  <code className="bg-background px-1 rounded">_italic_</code>,{" "}
                  <code className="bg-background px-1 rounded">`code`</code>,{" "}
                  <code className="bg-background px-1 rounded">[link](url)</code>
                </p>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={cardVariants} style={glowStyle}>
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-muted-foreground" />
              <Label htmlFor="image-url" className="text-lg font-medium">
                Media (Optional)
              </Label>
            </div>
            
            <div className="space-y-2">
              <Input
                id="image-url"
                data-testid="input-image-url"
                type="url"
                placeholder="https://example.com/image.jpg or .gif"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Enter a URL to an image or GIF to include in your message
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={cardVariants} style={glowStyle}>
        <KeyboardBuilder 
          keyboard={keyboard} 
          setKeyboard={setKeyboard}
          undo={undoKeyboard}
          redo={redoKeyboard}
          canUndo={canUndoKeyboard}
          canRedo={canRedoKeyboard}
        />
      </motion.div>

      <motion.div variants={cardVariants} style={glowStyle}>
        <Card className="p-6">
          <div className="space-y-4">
            <Label htmlFor="library-select" className="text-lg font-medium">
              Python Library
            </Label>
            
            <Select value={codeLibrary} onValueChange={(value) => setCodeLibrary(value as CodeLibrary)}>
              <SelectTrigger id="library-select" data-testid="select-library">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aiogram 3.x">aiogram 3.x</SelectItem>
                <SelectItem value="pyTelegramBotAPI">pyTelegramBotAPI</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              onClick={onGenerateCode} 
              className="w-full hover:-translate-y-0.5 hover:shadow-md transition-all" 
              size="lg"
              data-testid="button-generate-code"
            >
              <Code2 className="w-4 h-4 mr-2" />
              Generate Code
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
