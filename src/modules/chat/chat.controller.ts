import type { Request, Response } from "express";
import chatService from "./chat.service.ts";

const getMessage = (body: Record<string, unknown>): string | null => {
    const message = body.message;
    return typeof message === "string" && message.trim()
        ? message.trim()
        : null;
};

const generateMessage = async (req: Request, res: Response) => {
    try {
        const message = getMessage(req.body);
        if (!message) {
            res.status(400).json({ message: "Message is required" });
            return;
        }

        const conversationId = typeof req.body.conversationId === "string"
            ? req.body.conversationId
            : undefined;
        const userId = typeof req.body.userId === "string"
            ? req.body.userId
            : undefined;
        const systemInstruction = typeof req.body.systemInstruction === "string"
            ? req.body.systemInstruction
            : undefined;

        res.status(200).json(await chatService.generateMessage({
            message,
            conversationId,
            userId,
            systemInstruction,
        }));
    } catch (error) {
        res.status(500).json({
            message: "Failed to generate chat response",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const streamMessage = async (req: Request, res: Response) => {
    try {
        const message = getMessage(req.body);
        if (!message) {
            res.status(400).json({ message: "Message is required" });
            return;
        }

        const conversationId = typeof req.body.conversationId === "string"
            ? req.body.conversationId
            : undefined;
        const userId = typeof req.body.userId === "string"
            ? req.body.userId
            : undefined;
        const systemInstruction = typeof req.body.systemInstruction === "string"
            ? req.body.systemInstruction
            : undefined;

        const result = await chatService.streamMessage({
            message,
            conversationId,
            userId,
            systemInstruction,
        });

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders();
        res.write(`data: ${JSON.stringify({
            conversationId: result.conversationId,
        })}\n\n`);

        try {
            for await (const text of result.stream) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
            res.write("data: [DONE]\n\n");
        } catch (error) {
            res.write(`data: ${JSON.stringify({
                error: error instanceof Error ? error.message : "Unknown error",
            })}\n\n`);
        }

        res.end();
    } catch (error) {
        res.status(500).json({
            message: "Failed to stream chat response",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getConversation = async (req: Request, res: Response) => {
    try {
        const conversationId = Array.isArray(req.params.conversationId)
            ? req.params.conversationId[0]
            : req.params.conversationId;
        const conversation = await chatService.getConversation(conversationId);

        if (!conversation) {
            res.status(404).json({ message: "Conversation not found" });
            return;
        }

        res.status(200).json(conversation);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load conversation",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const deleteConversation = async (req: Request, res: Response) => {
    try {
        const conversationId = Array.isArray(req.params.conversationId)
            ? req.params.conversationId[0]
            : req.params.conversationId;
        const deleted = await chatService.deleteConversation(conversationId);

        if (!deleted) {
            res.status(404).json({ message: "Conversation not found" });
            return;
        }

        res.status(200).json({ message: "Conversation deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete conversation",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

export default {
    generateMessage,
    streamMessage,
    getConversation,
    deleteConversation,
};