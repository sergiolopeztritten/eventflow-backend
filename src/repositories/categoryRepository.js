const Category = require('../models/Category');

const CategoryRepository = {
  async create(data) {
    const category = new Category(data);
    return category.save();
  },

  async findAll() {
    return Category.find().populate('createdBy', 'name email').sort({ name: 1 });
  },

  async findById(id) {
    return Category.findById(id).populate('createdBy', 'name email');
  },

  async findByName(name) {
    return Category.findOne({ name: new RegExp(`^${name}$`, 'i') });
  },

  async updateById(id, data) {
    return Category.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate(
      'createdBy',
      'name email'
    );
  },

  async deleteById(id) {
    return Category.findByIdAndDelete(id);
  },
};

module.exports = CategoryRepository;
