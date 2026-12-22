import { userCollection, type User } from "../user/user.model.ts";
import { ObjectId } from "mongodb";

const loadAllSeller = async (): Promise<User[]> => {
    const query = userCollection.find({ role: 'seller' });
    return query.toArray();
}

type SellerUpdate = Partial<
    Pick<User, "name" | "email" | "image" | "role" | "isApprovedseller" | "termsAccepted" | "emailVerified">
>;

const updateSeller = async (id: string, update: SellerUpdate): Promise<User | null> => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    const allowedFields: (keyof SellerUpdate)[] = [
        "name",
        "email",
        "image",
        "role",
        "isApprovedseller",
        "termsAccepted",
        "emailVerified",
    ];

    const fieldsToUpdate: Record<string, unknown> = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(update, field)) {
            fieldsToUpdate[field] = update[field];
        }
    }

    if (Object.keys(fieldsToUpdate).length === 0) {
        return null;
    }

    fieldsToUpdate.updatedAt = new Date();

    const result = await userCollection.findOneAndUpdate(
        { _id: new ObjectId(id), role: "seller" },
        { $set: fieldsToUpdate },
        { returnDocument: "after" },
    );

    return result;
}

export default {
    loadAllSeller,
    updateSeller,
}