import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTypingEffect } from "@/hooks/useTypingEffect";
import { motion } from "framer-motion";
import type { MessageConfig } from "@shared/schema";
import { generatePythonCode } from "@/lib/codeGenerator";

interface CodeGeneratorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: MessageConfig;
}

export function CodeGeneratorDialog({ open, onOpenChange, config }: CodeGeneratorDialogProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  
  const [generatedCode, setGeneratedCode] = useState('');
  
  useEffect(() => {
    if (open) {
      setGeneratedCode(generatePythonCode(config));
    }
  }, [open, config]);

  const displayedCode = useTypingEffect(generatedCode, 500);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Code copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy manually",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]" data-testid="dialog-code-generator">
        <DialogHeader>
          <DialogTitle className="text-2xl">Generated Code - {config.library}</DialogTitle>
          <DialogDescription>
            Copy this code and use it in your Telegram bot
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Textarea
              value={displayedCode}
              readOnly
              className="font-mono text-sm h-96 resize-none bg-muted"
              data-testid="textarea-generated-code"
            />
          </div>

          <div className="flex gap-2">
            <motion.div className="flex-1" whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleCopy}
                className="w-full"
                data-testid="button-copy-code"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy to Clipboard
                  </>
                )}
              </Button>
            </motion.div>
            
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-close-dialog"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
