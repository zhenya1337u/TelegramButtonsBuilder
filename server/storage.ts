// This application is client-side only and doesn't require backend storage
// All state is managed in the React components

export interface IStorage {
  // No storage methods needed for this client-side application
}

export class MemStorage implements IStorage {
  constructor() {
    // No storage needed
  }
}

export const storage = new MemStorage();
