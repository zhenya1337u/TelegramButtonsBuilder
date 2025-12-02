import { useState } from "react";
import { Send } from "lucide-react";
import { MessageEditor } from "@/components/MessageEditor";
import { TelegramPreview } from "@/components/TelegramPreview";
import { CodeGeneratorDialog } from "@/components/CodeGeneratorDialog";
import type { MessageConfig, ParseMode, CodeLibrary, KeyboardRow } from "@shared/schema";
import { useHistory } from "@/hooks/useHistory";

export default function Home() {
  const [messageText, setMessageText] = useState("");
  const [parseMode, setParseMode] = useState<ParseMode>("HTML");
  const [imageUrl, setImageUrl] = useState("");
  const { 
    state: keyboard, 
    set: setKeyboard, 
    undo: undoKeyboard, 
    redo: redoKeyboard, 
    canUndo: canUndoKeyboard, 
    canRedo: canRedoKeyboard 
  } = useHistory<KeyboardRow[]>([]);
  const [codeLibrary, setCodeLibrary] = useState<CodeLibrary>("aiogram 3.x");
  const [showCodeDialog, setShowCodeDialog] = useState(false);

  const messageConfig: MessageConfig = {
    text: messageText,
    parseMode,
    imageUrl: imageUrl.trim() || undefined,
    keyboard,
    library: codeLibrary,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Send className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">
                Telegram Message Builder
              </h1>
              <p className="text-sm text-muted-foreground">
                Create beautiful messages for your Telegram bots
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[60fr_40fr] gap-6">
          {/* Left Panel - Message Editor */}
          <div className="space-y-6">
            <MessageEditor
              messageText={messageText}
              setMessageText={setMessageText}
              parseMode={parseMode}
              setParseMode={setParseMode}
              imageUrl={imageUrl}
              setImageUrl={setImageUrl}
              keyboard={keyboard}
              setKeyboard={setKeyboard}
              codeLibrary={codeLibrary}
              setCodeLibrary={setCodeLibrary}
              onGenerateCode={() => setShowCodeDialog(true)}
              undoKeyboard={undoKeyboard}
              redoKeyboard={redoKeyboard}
              canUndoKeyboard={canUndoKeyboard}
              canRedoKeyboard={canRedoKeyboard}
            />
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:sticky lg:top-4 h-fit">
            <TelegramPreview
              text={messageText}
              parseMode={parseMode}
              imageUrl={imageUrl}
              keyboard={keyboard}
            />
          </div>
        </div>
      </div>

      {/* Code Generator Dialog */}
      <CodeGeneratorDialog
        open={showCodeDialog}
        onOpenChange={setShowCodeDialog}
        config={messageConfig}
      />
    </div>
  );
}
