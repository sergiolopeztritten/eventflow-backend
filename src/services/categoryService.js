const CategoryRepository = require('../repositories/categoryRepository');
const EventRepository = require('../repositories/eventRepository');

const CategoryService = {
  async getAll() {
    return CategoryRepository.findAll();
  },

  async getById(id) {
    const category = await CategoryRepository.findById(id);
    if (!category) {
      const err = new Error('Categoría no encontrada');
      err.statusCode = 404;
      throw err;
    }
    return category;
  },

  async create({ name, description, color }, userId) {
    const existing = await CategoryRepository.findByName(name);
    if (existing) {
      const err = new Error('Ya existe una categoría con ese nombre');
      err.statusCode = 409;
      throw err;
    }
    return CategoryRepository.create({ name, description, color, createdBy: userId });
  },

  async update(id, { name, description, color }, userId) {
    const category = await CategoryRepository.findById(id);
    if (!category) {
      const err = new Error('Categoría no encontrada');
      err.statusCode = 404;
      throw err;
    }

    // Solo el creador puede editar
    if (category.createdBy._id.toString() !== userId) {
      const err = new Error('No tenés permiso para editar esta categoría');
      err.statusCode = 403;
      throw err;
    }

    if (name && name !== category.name) {
      const existing = await CategoryRepository.findByName(name);
      if (existing && existing._id.toString() !== id) {
        const err = new Error('Ya existe una categoría con ese nombre');
        err.statusCode = 409;
        throw err;
      }
    }

    return CategoryRepository.updateById(id, { name, description, color });
  },

  async remove(id, userId) {
    const category = await CategoryRepository.findById(id);
    if (!category) {
      const err = new Error('Categoría no encontrada');
      err.statusCode = 404;
      throw err;
    }

    if (category.createdBy._id.toString() !== userId) {
      const err = new Error('No tenés permiso para eliminar esta categoría');
      err.statusCode = 403;
      throw err;
    }

    const eventCount = await EventRepository.countByCategory(id);
    if (eventCount > 0) {
      const err = new Error(
        `No se puede eliminar: hay ${eventCount} evento(s) asociado(s) a esta categoría`
      );
      err.statusCode = 409;
      throw err;
    }

    return CategoryRepository.deleteById(id);
  },
};

module.exports = CategoryService;
