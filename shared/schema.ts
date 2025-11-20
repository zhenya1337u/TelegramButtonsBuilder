import { z } from "zod";

// Button types for inline keyboard
export const buttonTypeSchema = z.enum(["callback", "url"]);
export type ButtonType = z.infer<typeof buttonTypeSchema>;

// Inline keyboard button
export const inlineButtonSchema = z.object({
  id: z.string(),
  text: z.string().min(1, "Button text is required"),
  type: buttonTypeSchema,
  value: z.string().min(1, "Button value is required"),
  isWide: z.boolean().optional(),
});
export type InlineButton = z.infer<typeof inlineButtonSchema>;

// Inline keyboard row
export const keyboardRowSchema = z.object({
  id: z.string(),
  buttons: z.array(inlineButtonSchema),
});
export type KeyboardRow = z.infer<typeof keyboardRowSchema>;

// Parse mode for message formatting
export const parseModeSchema = z.enum(["HTML", "MarkdownV2"]);
export type ParseMode = z.infer<typeof parseModeSchema>;

// Code generation library
export const codeLibrarySchema = z.enum(["aiogram 3.x", "pyTelegramBotAPI"]);
export type CodeLibrary = z.infer<typeof codeLibrarySchema>;

// Complete message configuration
export const messageConfigSchema = z.object({
  text: z.string(),
  parseMode: parseModeSchema,
  imageUrl: z.string().optional(),
  keyboard: z.array(keyboardRowSchema),
  library: codeLibrarySchema,
});
export type MessageConfig = z.infer<typeof messageConfigSchema>;
