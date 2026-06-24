const CategoryService = require('../services/categoryService');

const CategoryController = {
  async getAll(req, res, next) {
    try {
      const categories = await CategoryService.getAll();
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const category = await CategoryService.getById(req.params.id);
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { name, description, color } = req.body;
      const category = await CategoryService.create({ name, description, color }, req.user.id);
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { name, description, color } = req.body;
      const category = await CategoryService.update(
        req.params.id,
        { name, description, color },
        req.user.id
      );
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await CategoryService.remove(req.params.id, req.user.id);
      res.json({ success: true, message: 'Categoría eliminada exitosamente' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = CategoryController;
