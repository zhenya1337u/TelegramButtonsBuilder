import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import type { ParseMode, KeyboardRow } from "@shared/schema";
import { formatMessageText } from "@/lib/formatters";

interface TelegramPreviewProps {
  text: string;
  parseMode: ParseMode;
  imageUrl?: string;
  keyboard: KeyboardRow[];
}

export function TelegramPreview({ text, parseMode, imageUrl, keyboard }: TelegramPreviewProps) {
  const formattedText = formatMessageText(text, parseMode);
  const hasImage = imageUrl && imageUrl.trim().length > 0;

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-muted-foreground" />
          <Label className="text-lg font-medium">Preview</Label>
        </div>

        <p className="text-sm text-muted-foreground">
          How your message will look in Telegram
        </p>

        {/* Telegram-style Preview */}
        <div className="bg-[#0e1621] p-6 rounded-lg min-h-[400px] flex items-start justify-center">
          <div className="max-w-sm w-full">
            {/* Message Bubble */}
            <div className="bg-[#182533] rounded-lg overflow-hidden shadow-lg">
              {/* Image */}
              {hasImage && (
                <div className="relative bg-muted/10">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-auto max-h-80 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Text Content */}
              {text.trim() && (
                <div className="p-4">
                  <div
                    className="text-[15px] leading-[1.3125] text-white break-words whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{ __html: formattedText }}
                    data-testid="preview-message-text"
                  />
                </div>
              )}

              {/* Empty State */}
              {!text.trim() && !hasImage && (
                <div className="p-8 text-center text-gray-400 text-sm">
                  Your message preview will appear here
                </div>
              )}

              {/* Inline Keyboard */}
              {keyboard.length > 0 && (
                <div className="p-2 space-y-1" data-testid="preview-keyboard">
                  {keyboard.map((row, rowIndex) => (
                    row.buttons.length > 0 && (
                      <div key={row.id} className="flex gap-1">
                        {row.buttons.map((button) => (
                          <button
                            key={button.id}
                            className="flex-1 bg-[#2b5278] hover:bg-[#3a6a94] transition-colors text-white text-sm font-medium py-2 px-4 rounded-md text-center"
                            data-testid={`preview-button-${button.id}`}
                          >
                            {button.text}
                          </button>
                        ))}
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>

            {/* Telegram UI Elements */}
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <span>12:34</span>
              <span>✓✓</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
