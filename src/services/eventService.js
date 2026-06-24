const EventRepository = require('../repositories/eventRepository');
const CategoryRepository = require('../repositories/categoryRepository');

const EventService = {
  async getAll(filters) {
    return EventRepository.findAll(filters);
  },

  async getById(id) {
    const event = await EventRepository.findById(id);
    if (!event) {
      const err = new Error('Evento no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return event;
  },

  async create(data, userId) {
    // Verificar que la categoría existe
    const category = await CategoryRepository.findById(data.categoryId);
    if (!category) {
      const err = new Error('La categoría especificada no existe');
      err.statusCode = 400;
      throw err;
    }

    // Validar fechas
    if (data.endDate && new Date(data.endDate) <= new Date(data.date)) {
      const err = new Error('La fecha de fin debe ser posterior a la fecha de inicio');
      err.statusCode = 400;
      throw err;
    }

    return EventRepository.create({
      title: data.title,
      description: data.description,
      date: data.date,
      endDate: data.endDate,
      location: data.location,
      capacity: data.capacity,
      isPublic: data.isPublic,
      status: data.status || 'published',
      category: data.categoryId,
      organizer: userId,
    });
  },

  async update(id, data, userId) {
    const event = await EventRepository.findById(id);
    if (!event) {
      const err = new Error('Evento no encontrado');
      err.statusCode = 404;
      throw err;
    }

    if (event.organizer._id.toString() !== userId) {
      const err = new Error('No tenés permiso para editar este evento');
      err.statusCode = 403;
      throw err;
    }

    if (data.categoryId) {
      const category = await CategoryRepository.findById(data.categoryId);
      if (!category) {
        const err = new Error('La categoría especificada no existe');
        err.statusCode = 400;
        throw err;
      }
    }

    const startDate = data.date ? new Date(data.date) : event.date;
    const endDate = data.endDate ? new Date(data.endDate) : event.endDate;
    if (endDate && endDate <= startDate) {
      const err = new Error('La fecha de fin debe ser posterior a la fecha de inicio');
      err.statusCode = 400;
      throw err;
    }

    const updateData = {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.date !== undefined && { date: data.date }),
      ...(data.endDate !== undefined && { endDate: data.endDate }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.capacity !== undefined && { capacity: data.capacity }),
      ...(data.isPublic !== undefined && { isPublic: data.isPublic }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.categoryId !== undefined && { category: data.categoryId }),
    };

    return EventRepository.updateById(id, updateData);
  },

  async remove(id, userId) {
    const event = await EventRepository.findById(id);
    if (!event) {
      const err = new Error('Evento no encontrado');
      err.statusCode = 404;
      throw err;
    }

    if (event.organizer._id.toString() !== userId) {
      const err = new Error('No tenés permiso para eliminar este evento');
      err.statusCode = 403;
      throw err;
    }

    return EventRepository.deleteById(id);
  },
};

module.exports = EventService;
