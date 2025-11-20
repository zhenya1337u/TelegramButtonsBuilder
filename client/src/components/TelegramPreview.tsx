import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ParseMode, KeyboardRow } from "@shared/schema";
import { formatMessageText } from "@/lib/formatters";

interface TelegramPreviewProps {
  text: string;
  parseMode: ParseMode;
  imageUrl?: string;
  keyboard: KeyboardRow[];
}

export function TelegramPreview({ text, parseMode, imageUrl, keyboard }: TelegramPreviewProps) {
  const [imageError, setImageError] = useState(false);
  const formattedText = formatMessageText(text, parseMode);
  const hasImage = imageUrl && imageUrl.trim().length > 0;

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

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
              <AnimatePresence>
                {hasImage && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={itemVariants}
                    className="relative bg-muted/10"
                  >
                    {imageError ? (
                      <div className="flex items-center justify-center h-40 text-red-400 bg-gray-700/50">
                        <span className="text-sm">Image failed to load. Please check the URL.</span>
                      </div>
                    ) : (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-auto max-h-80 object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          setImageError(true);
                        }}
                        onLoad={() => setImageError(false)}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {text.trim() && (
                  <motion.div
                    key="text-preview"
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={itemVariants}
                    className="p-4"
                  >
                    <div
                      className="text-[15px] leading-[1.3125] text-white break-words whitespace-pre-wrap"
                      dangerouslySetInnerHTML={{ __html: formattedText }}
                      data-testid="preview-message-text"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {!text.trim() && !hasImage && (
                <div className="p-8 text-center text-gray-400 text-sm">
                  Your message preview will appear here
                </div>
              )}

              {keyboard.length > 0 && (
                <div className="p-2 space-y-1" data-testid="preview-keyboard">
                  <AnimatePresence>
                    {keyboard.map((row) => (
                      row.buttons.length > 0 && (
                        <motion.div
                          key={row.id}
                          initial="hidden"
                          animate="visible"
                          exit="hidden"
                          variants={itemVariants}
                          className="flex gap-1"
                        >
                          {row.buttons.map((button) => (
                            <motion.button
                              key={button.id}
                              className="flex-1 bg-[#2b5278] hover:bg-[#3a6a94] transition-colors text-white text-sm font-medium py-2 px-4 rounded-md text-center"
                              data-testid={`preview-button-${button.id}`}
                              layout
                            >
                              {button.text}
                            </motion.button>
                          ))}
                        </motion.div>
                      )
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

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
