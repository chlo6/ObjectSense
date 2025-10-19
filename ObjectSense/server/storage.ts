import { type StoredObject, type InsertObject } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getObject(id: string): Promise<StoredObject | undefined>;
  getObjectByName(name: string): Promise<StoredObject | undefined>;
  getAllObjects(): Promise<StoredObject[]>;
  createObject(object: InsertObject): Promise<StoredObject>;
  deleteObject(id: string): Promise<boolean>;
  searchObjects(query: string): Promise<StoredObject[]>;
}

export class MemStorage implements IStorage {
  private objects: Map<string, StoredObject>;

  constructor() {
    this.objects = new Map();
  }

  async getObject(id: string): Promise<StoredObject | undefined> {
    return this.objects.get(id);
  }

  async getObjectByName(name: string): Promise<StoredObject | undefined> {
    return Array.from(this.objects.values()).find(
      (obj) => obj.name.toLowerCase() === name.toLowerCase(),
    );
  }

  async getAllObjects(): Promise<StoredObject[]> {
    return Array.from(this.objects.values()).sort((a, b) => b.timestamp - a.timestamp);
  }

  async createObject(insertObject: InsertObject): Promise<StoredObject> {
    const id = randomUUID();
    const object: StoredObject = { ...insertObject, id };
    this.objects.set(id, object);
    return object;
  }

  async deleteObject(id: string): Promise<boolean> {
    return this.objects.delete(id);
  }

  async searchObjects(query: string): Promise<StoredObject[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.objects.values())
      .filter(obj => obj.name.toLowerCase().includes(lowerQuery))
      .sort((a, b) => b.timestamp - a.timestamp);
  }
}

export const storage = new MemStorage();
