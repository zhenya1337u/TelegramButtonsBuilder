import type { MessageConfig } from "@shared/schema";

/**
 * Generate Python code for Telegram bot based on configuration
 */
export function generatePythonCode(config: MessageConfig): string {
  const { text, parseMode, imageUrl, keyboard, library } = config;
  
  if (library === "aiogram 3.x") {
    return generateAiogramCode(text, parseMode, imageUrl, keyboard);
  } else {
    return generateTelebotCode(text, parseMode, imageUrl, keyboard);
  }
}

function generateAiogramCode(
  text: string,
  parseMode: string,
  imageUrl: string | undefined,
  keyboard: any[]
): string {
  const hasKeyboard = keyboard.length > 0 && keyboard.some(row => row.buttons.length > 0);
  const hasImage = imageUrl && imageUrl.trim().length > 0;
  
  let code = `from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton

bot = Bot(token="YOUR_BOT_TOKEN")
dp = Dispatcher()

@dp.message(Command("start"))
async def send_message(message: types.Message):
`;

  // Build keyboard if needed
  if (hasKeyboard) {
    code += `    # Build inline keyboard\n`;
    code += `    keyboard = InlineKeyboardMarkup(inline_keyboard=[\n`;
    
    keyboard.forEach((row, rowIndex) => {
      if (row.buttons.length > 0) {
        code += `        [\n`;
        row.buttons.forEach((button: any) => {
          if (button.type === "callback") {
            code += `            InlineKeyboardButton(text="${escapeString(button.text)}", callback_data="${escapeString(button.value)}"),\n`;
          } else {
            code += `            InlineKeyboardButton(text="${escapeString(button.text)}", url="${escapeString(button.value)}"),\n`;
          }
        });
        code += `        ],\n`;
      }
    });
    
    code += `    ])\n\n`;
  }

  // Send message
  if (hasImage) {
    code += `    # Send photo with caption\n`;
    code += `    await message.answer_photo(\n`;
    code += `        photo="${escapeString(imageUrl || '')}",\n`;
    if (text.trim()) {
      code += `        caption="${escapeString(text)}",\n`;
      code += `        parse_mode="${parseMode}",\n`;
    }
    if (hasKeyboard) {
      code += `        reply_markup=keyboard\n`;
    }
    code += `    )\n`;
  } else {
    code += `    # Send text message\n`;
    code += `    await message.answer(\n`;
    code += `        text="${escapeString(text)}",\n`;
    code += `        parse_mode="${parseMode}",\n`;
    if (hasKeyboard) {
      code += `        reply_markup=keyboard\n`;
    }
    code += `    )\n`;
  }

  code += `
if __name__ == "__main__":
    import asyncio
    asyncio.run(dp.start_polling(bot))
`;

  return code;
}

function generateTelebotCode(
  text: string,
  parseMode: string,
  imageUrl: string | undefined,
  keyboard: any[]
): string {
  const hasKeyboard = keyboard.length > 0 && keyboard.some(row => row.buttons.length > 0);
  const hasImage = imageUrl && imageUrl.trim().length > 0;
  
  let code = `import telebot
from telebot.types import InlineKeyboardMarkup, InlineKeyboardButton

bot = telebot.TeleBot("YOUR_BOT_TOKEN")

@bot.message_handler(commands=['start'])
def send_message(message):
`;

  // Build keyboard if needed
  if (hasKeyboard) {
    code += `    # Build inline keyboard\n`;
    code += `    keyboard = InlineKeyboardMarkup()\n`;
    
    keyboard.forEach((row, rowIndex) => {
      if (row.buttons.length > 0) {
        code += `    keyboard.row(\n`;
        row.buttons.forEach((button: any, buttonIndex: number) => {
          if (button.type === "callback") {
            code += `        InlineKeyboardButton("${escapeString(button.text)}", callback_data="${escapeString(button.value)}")`;
          } else {
            code += `        InlineKeyboardButton("${escapeString(button.text)}", url="${escapeString(button.value)}")`;
          }
          if (buttonIndex < row.buttons.length - 1) {
            code += `,\n`;
          } else {
            code += `\n`;
          }
        });
        code += `    )\n`;
      }
    });
    
    code += `\n`;
  }

  // Send message
  if (hasImage) {
    code += `    # Send photo with caption\n`;
    code += `    bot.send_photo(\n`;
    code += `        message.chat.id,\n`;
    code += `        photo="${escapeString(imageUrl || '')}",\n`;
    if (text.trim()) {
      code += `        caption="${escapeString(text)}",\n`;
      code += `        parse_mode="${parseMode}",\n`;
    }
    if (hasKeyboard) {
      code += `        reply_markup=keyboard\n`;
    }
    code += `    )\n`;
  } else {
    code += `    # Send text message\n`;
    code += `    bot.send_message(\n`;
    code += `        message.chat.id,\n`;
    code += `        text="${escapeString(text)}",\n`;
    code += `        parse_mode="${parseMode}",\n`;
    if (hasKeyboard) {
      code += `        reply_markup=keyboard\n`;
    }
    code += `    )\n`;
  }

  code += `
if __name__ == "__main__":
    bot.polling()
`;

  return code;
}

function escapeString(str: string): string {
  return str
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t");
}
