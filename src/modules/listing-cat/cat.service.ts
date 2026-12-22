import { ObjectId } from 'mongodb';
import { categoryCollection, type Category } from './cat.model.ts';

type CategoryInput = { category_name: string };

const getAllCategories = async (): Promise<Category[]> => {
    return categoryCollection.find().toArray();
};

const getCategoryById = async (id: string): Promise<Category | null> => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return categoryCollection.findOne({ _id: new ObjectId(id) });
};

const createCategory = async (data: CategoryInput): Promise<Category> => {
    const category: Category = {
        _id: new ObjectId(),
        category_name: data.category_name,
    };

    await categoryCollection.insertOne(category);
    return category;
};

const updateCategory = async (
    id: string,
    data: Partial<CategoryInput>,
): Promise<Category | null> => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    if (!data.category_name) {
        return null;
    }

    return categoryCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { category_name: data.category_name } },
        { returnDocument: 'after' },
    );
};

const deleteCategory = async (id: string): Promise<boolean> => {
    if (!ObjectId.isValid(id)) {
        return false;
    }

    const result = await categoryCollection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount === 1;
};

export default {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};