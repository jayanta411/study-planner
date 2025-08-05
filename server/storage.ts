import { type Goal, type InsertGoal, type Material, type InsertMaterial } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Goals
  getGoal(id: string): Promise<Goal | undefined>;
  getAllGoals(): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;
  
  // Materials
  getMaterial(id: string): Promise<Material | undefined>;
  getMaterialsByGoalId(goalId: string): Promise<Material[]>;
  createMaterial(material: InsertMaterial): Promise<Material>;
  updateMaterial(id: string, updates: Partial<InsertMaterial>): Promise<Material | undefined>;
  deleteMaterial(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private goals: Map<string, Goal>;
  private materials: Map<string, Material>;

  constructor() {
    this.goals = new Map();
    this.materials = new Map();
  }

  // Goals
  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async getAllGoals(): Promise<Goal[]> {
    return Array.from(this.goals.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = {
      ...insertGoal,
      id,
      createdAt: new Date(),
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const existing = this.goals.get(id);
    if (!existing) return undefined;

    const updated: Goal = { ...existing, ...updates };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<boolean> {
    // Also delete associated materials
    const materialsToDelete = Array.from(this.materials.values())
      .filter(material => material.goalId === id);
    
    materialsToDelete.forEach(material => {
      this.materials.delete(material.id);
    });

    return this.goals.delete(id);
  }

  // Materials
  async getMaterial(id: string): Promise<Material | undefined> {
    return this.materials.get(id);
  }

  async getMaterialsByGoalId(goalId: string): Promise<Material[]> {
    return Array.from(this.materials.values())
      .filter(material => material.goalId === goalId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createMaterial(insertMaterial: InsertMaterial): Promise<Material> {
    const id = randomUUID();
    const material: Material = {
      ...insertMaterial,
      id,
      createdAt: new Date(),
    };
    this.materials.set(id, material);
    return material;
  }

  async updateMaterial(id: string, updates: Partial<InsertMaterial>): Promise<Material | undefined> {
    const existing = this.materials.get(id);
    if (!existing) return undefined;

    const updated: Material = { ...existing, ...updates };
    this.materials.set(id, updated);
    return updated;
  }

  async deleteMaterial(id: string): Promise<boolean> {
    return this.materials.delete(id);
  }
}

export const storage = new MemStorage();
