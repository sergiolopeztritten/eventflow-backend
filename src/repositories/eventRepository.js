const Event = require('../models/Event');

const EventRepository = {
  async create(data) {
    const event = new Event(data);
    return event.save();
  },

  async findAll({ status, categoryId, organizerId, search, page = 1, limit = 10 } = {}) {
    const query = {};

    if (status) query.status = status;
    if (categoryId) query.category = categoryId;
    if (organizerId) query.organizer = organizerId;
    if (search) query.title = { $regex: search, $options: 'i' };

    const skip = (page - 1) * limit;
    const total = await Event.countDocuments(query);

    const events = await Event.find(query)
      .populate('category', 'name color')
      .populate('organizer', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(Number(limit));

    return { events, total, page: Number(page), limit: Number(limit) };
  },

  async findById(id) {
    return Event.findById(id)
      .populate('category', 'name color description')
      .populate('organizer', 'name email');
  },

  async updateById(id, data) {
    return Event.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('category', 'name color')
      .populate('organizer', 'name email');
  },

  async deleteById(id) {
    return Event.findByIdAndDelete(id);
  },

  async countByCategory(categoryId) {
    return Event.countDocuments({ category: categoryId });
  },
};

module.exports = EventRepository;
