const User = require('../models/User');

const UserRepository = {
  async create(data) {
    const user = new User(data);
    return user.save();
  },

  async findById(id) {
    return User.findById(id).select('-password -verificationToken -verificationTokenExpires');
  },

  async findByIdWithPassword(id) {
    return User.findById(id);
  },

  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase() });
  },

  async findByVerificationToken(token) {
    return User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() },
    });
  },

  async updateById(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true }).select(
      '-password -verificationToken -verificationTokenExpires'
    );
  },
};

module.exports = UserRepository;
