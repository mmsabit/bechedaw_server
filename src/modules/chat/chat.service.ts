import { GoogleGenAI } from "@google/genai";
import { ObjectId } from "mongodb";
import {
    chatCollection,
    type ChatConversation,
} from "./chat.model.ts";
import { listingCollection } from "../listing/listing.model.ts";

export interface ChatInput {
    message: string;
    conversationId?: string;
    userId?: string;
    systemInstruction?: string;
}

export interface ChatResponse {
    conversationId: string;
    interactionId?: string;
    message: string;
    listings: ListingRecommendation[];
}

export interface ListingRecommendation {
    _id: string;
    title: string;
    description: string;
    category: string;
    price: number;
    condition: string;
    images: string;
    location: string;
    stock: number;
}

const BASE_SYSTEM_INSTRUCTION = `You are the Bechedaw shopping assistant.
Recommend only ACTIVE listings with stock greater than zero from the supplied listing data.
Never invent products, prices, locations, availability, or seller details.
Use the listing ID only to identify the exact listing.
Be concise and helpful. Compare relevant options and mention price, condition, location, and stock.
If the supplied listings do not match the request, say that clearly and suggest a nearby category or a different budget.
Do not expose seller email addresses or other private information.`;

const getAvailableListings = async (): Promise<ListingRecommendation[]> => {
    const listings = await listingCollection
        .find({
            status: "ACTIVE",
            stock: { $gt: 0 },
        })
        .sort({ _id: -1 })
        .limit(100)
        .toArray();

    return listings.map((listing) => ({
        _id: listing._id.toHexString(),
        title: listing.title,
        description: listing.description,
        category: listing.category,
        price: listing.price,
        condition: listing.condition,
        images: listing.images,
        location: listing.location,
        stock: listing.stock,
    }));
};

const buildListingContext = (listings: ListingRecommendation[]) => {
    if (listings.length === 0) {
        return "AVAILABLE ACTIVE LISTINGS:\nNo active listings with stock are currently available.";
    }

    return `AVAILABLE ACTIVE LISTINGS:\n${JSON.stringify(listings)}`;
};

const getGemini = () => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured");
    }
    return new GoogleGenAI({ apiKey });
};

const getModel = () => {
    const model = process.env.GEMINI_MODEL?.trim();
    if (!model) {
        throw new Error("GEMINI_MODEL is not configured");
    }
    return model;
};

const findConversation = async (conversationId?: string) => {
    if (!conversationId || !ObjectId.isValid(conversationId)) {
        return null;
    }
    return chatCollection.findOne({ _id: new ObjectId(conversationId) });
};

const generateMessage = async (input: ChatInput): Promise<ChatResponse> => {
    const ai = getGemini();
    const conversation = await findConversation(input.conversationId);
    const listings = await getAvailableListings();
    const listingContext = buildListingContext(listings);
    const modelInput = `${listingContext}\n\nUSER REQUEST:\n${input.message}`;
    const interaction = await ai.interactions.create({
        model: getModel(),
        input: modelInput,
        store: true,
        system_instruction: BASE_SYSTEM_INSTRUCTION,
        ...(conversation?.interactionId
            ? { previous_interaction_id: conversation.interactionId }
            : {}),
    });

    const responseText = interaction.output_text?.trim() ?? "";
    if (!responseText) {
        throw new Error("Gemini returned an empty response");
    }

    const now = new Date();
    const userMessage = {
        role: "user" as const,
        content: input.message,
        createdAt: now,
    };
    const assistantMessage = {
        role: "assistant" as const,
        content: responseText,
        createdAt: now,
    };

    let savedConversation: ChatConversation;
    if (conversation) {
        savedConversation = await chatCollection.findOneAndUpdate(
            { _id: conversation._id },
            {
                $set: {
                    interactionId: interaction.id,
                    updatedAt: now,
                    ...(input.userId ? { userId: input.userId } : {}),
                },
                $push: { messages: { $each: [userMessage, assistantMessage] } },
            },
            { returnDocument: "after" },
        ) as ChatConversation;
    } else {
        savedConversation = {
            _id: new ObjectId(),
            ...(input.userId ? { userId: input.userId } : {}),
            interactionId: interaction.id,
            messages: [userMessage, assistantMessage],
            createdAt: now,
            updatedAt: now,
        };
        await chatCollection.insertOne(savedConversation);
    }

    return {
        conversationId: savedConversation._id.toHexString(),
        interactionId: interaction.id,
        message: responseText,
        listings,
    };
};

const streamMessage = async (
    input: ChatInput,
): Promise<{
    conversationId: string;
    stream: AsyncGenerator<string, void, unknown>;
}> => {
    const ai = getGemini();
    const conversation = await findConversation(input.conversationId);
    const listings = await getAvailableListings();
    const listingContext = buildListingContext(listings);
    const modelInput = `${listingContext}\n\nUSER REQUEST:\n${input.message}`;
    const now = new Date();
    const conversationId = conversation?._id.toHexString() ?? new ObjectId().toHexString();
    const stream = await ai.interactions.create({
        model: getModel(),
        input: modelInput,
        store: true,
        stream: true,
        system_instruction: BASE_SYSTEM_INSTRUCTION,
        ...(conversation?.interactionId
            ? { previous_interaction_id: conversation.interactionId }
            : {}),
    });

    const wrappedStream = (async function* () {
        let responseText = "";
        let interactionId: string | undefined;

        try {
            for await (const event of stream) {
                if (
                    event.event_type === "step.delta"
                    && event.delta.type === "text"
                ) {
                    responseText += event.delta.text;
                    yield event.delta.text;
                }

                if (event.event_type === "interaction.completed") {
                    interactionId = event.interaction.id;
                }
            }

            if (!responseText.trim()) {
                throw new Error("Gemini returned an empty response");
            }

            const completedAt = new Date();
            const userMessage = {
                role: "user" as const,
                content: input.message,
                createdAt: now,
            };
            const assistantMessage = {
                role: "assistant" as const,
                content: responseText,
                createdAt: completedAt,
            };

            if (conversation) {
                await chatCollection.updateOne(
                    { _id: conversation._id },
                    {
                        $set: {
                            ...(interactionId ? { interactionId } : {}),
                            updatedAt: completedAt,
                            ...(input.userId ? { userId: input.userId } : {}),
                        },
                        $push: { messages: { $each: [userMessage, assistantMessage] } },
                    },
                );
            } else {
                await chatCollection.insertOne({
                    _id: new ObjectId(conversationId),
                    ...(input.userId ? { userId: input.userId } : {}),
                    ...(interactionId ? { interactionId } : {}),
                    messages: [userMessage, assistantMessage],
                    createdAt: now,
                    updatedAt: completedAt,
                });
            }
        } finally {
            // The stream is consumed here so the conversation is saved after completion.
        }
    })();

    return { conversationId, stream: wrappedStream };
};

const getConversation = async (
    conversationId: string,
): Promise<ChatConversation | null> => {
    if (!ObjectId.isValid(conversationId)) {
        return null;
    }
    return chatCollection.findOne({ _id: new ObjectId(conversationId) });
};

const deleteConversation = async (conversationId: string): Promise<boolean> => {
    if (!ObjectId.isValid(conversationId)) {
        return false;
    }
    const result = await chatCollection.deleteOne({
        _id: new ObjectId(conversationId),
    });
    return result.deletedCount === 1;
};

export default {
    generateMessage,
    streamMessage,
    getConversation,
    deleteConversation,
};