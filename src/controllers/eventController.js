const EventService = require('../services/eventService');

const EventController = {
  async getAll(req, res, next) {
    try {
      const { status, category, organizer, search, page, limit } = req.query;
      const result = await EventService.getAll({
        status,
        categoryId: category,
        organizerId: organizer,
        search,
        page,
        limit,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const event = await EventService.getById(req.params.id);
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const event = await EventService.create(req.body, req.user.id);
      res.status(201).json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const event = await EventService.update(req.params.id, req.body, req.user.id);
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await EventService.remove(req.params.id, req.user.id);
      res.json({ success: true, message: 'Evento eliminado exitosamente' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = EventController;
