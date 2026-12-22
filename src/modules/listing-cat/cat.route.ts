import { Router } from 'express';
import catController from './cat.controller.ts';

export const catRouter = Router();

catRouter.get('/', catController.getAllCategories);
catRouter.get('/:id', catController.getCategoryById);
catRouter.post('/', catController.createCategory);
catRouter.patch('/:id', catController.updateCategory);
catRouter.delete('/:id', catController.deleteCategory);