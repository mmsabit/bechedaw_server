import type { Request, Response } from 'express';
import catService from './cat.service.ts';

const getAllCategories = async (_req: Request, res: Response) => {
    try {
        const categories = await catService.getAllCategories();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to load categories',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

const getCategoryById = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const category = await catService.getCategoryById(id);

        if (!category) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to load category',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

const createCategory = async (req: Request, res: Response) => {
    try {
        if (!req.body.category_name) {
            res.status(400).json({ message: 'category_name is required' });
            return;
        }

        const category = await catService.createCategory({
            category_name: req.body.category_name,
        });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create category',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

const updateCategory = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const category = await catService.updateCategory(id, req.body);

        if (!category) {
            res.status(404).json({ message: 'Category not found or category_name is missing' });
            return;
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update category',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

const deleteCategory = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const deleted = await catService.deleteCategory(id);

        if (!deleted) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }

        res.status(200).json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete category',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

export default {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};