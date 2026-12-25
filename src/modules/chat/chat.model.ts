import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
    role: ChatRole;
    content: string;
    createdAt: Date;
}

export interface ChatConversation {
    _id: ObjectId;
    userId?: string;
    interactionId?: string;
    messages: ChatMessage[];
    createdAt: Date;
    updatedAt: Date;
}

export const chatCollection = db.collection<ChatConversation>("chat");