import { nanoid } from "nanoid";
import type { KeyboardRow } from "@shared/schema";

export const templates = {
  "1x1": (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "Button", type: "callback", value: "button_1" },
      ],
    },
  ],
  "2x1": (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "Button 1", type: "callback", value: "button_1" },
        { id: nanoid(), text: "Button 2", type: "callback", value: "button_2" },
      ],
    },
  ],
  "3x1": (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "Button 1", type: "callback", value: "button_1" },
        { id: nanoid(), text: "Button 2", type: "callback", value: "button_2" },
        { id: nanoid(), text: "Button 3", type: "callback", value: "button_3" },
      ],
    },
  ],
  "back/menu": (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "Back", type: "callback", value: "back" },
        { id: nanoid(), text: "Menu", type: "callback", value: "menu" },
      ],
    },
  ],
  pagination: (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "◀️ Prev", type: "callback", value: "prev_page" },
        { id: nanoid(), text: "Next ▶️", type: "callback", value: "next_page" },
      ],
    },
  ],
  catalog: (): KeyboardRow[] => [
    {
      id: nanoid(),
      buttons: [
        { id: nanoid(), text: "Product 1", type: "callback", value: "product_1" },
        { id: nanoid(), text: "Product 2", type: "callback", value: "product_2" },
      ],
    },
    {
        id: nanoid(),
        buttons: [
          { id: nanoid(), text: "Product 3", type: "callback", value: "product_3" },
          { id: nanoid(), text: "Product 4", type: "callback", value: "product_4" },
        ],
    },
  ],
};

export type TemplateName = keyof typeof templates;
