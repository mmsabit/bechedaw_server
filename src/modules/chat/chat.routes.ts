import { Router } from "express";
import chatController from "./chat.controller.ts";

export const chatRouter = Router();

chatRouter.post("/ai", chatController.generateMessage);
chatRouter.post("/stream", chatController.streamMessage);
chatRouter.get("/:conversationId", chatController.getConversation);
chatRouter.delete("/:conversationId", chatController.deleteConversation);
