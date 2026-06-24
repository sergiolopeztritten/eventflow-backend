const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const UserRepository = require('../repositories/userRepository');
const { generateToken } = require('../utils/jwt');
const { sendVerificationEmail, sendWelcomeEmail } = require('../utils/email');

const SALT_ROUNDS = 12;
const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

const AuthService = {
  async register({ name, email, password }) {
    const existing = await UserRepository.findByEmail(email);
    if (existing) {
      const err = new Error('El email ya está registrado');
      err.statusCode = 409;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const verificationToken = uuidv4();
    const verificationTokenExpires = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

    const user = await UserRepository.create({
      name,
      email,
      password: hashedPassword,
      verificationToken,
      verificationTokenExpires,
    });

    await sendVerificationEmail(email, name, verificationToken);

    return {
      id: user._id,
      name: user.name,
      email: user.email,
    };
  },

  async verifyEmail(token) {
    const user = await UserRepository.findByVerificationToken(token);
    if (!user) {
      const err = new Error('Token inválido o expirado');
      err.statusCode = 400;
      throw err;
    }

    await UserRepository.updateById(user._id, {
      isVerified: true,
      verificationToken: null,
      verificationTokenExpires: null,
    });

    await sendWelcomeEmail(user.email, user.name);

    return { message: 'Cuenta verificada exitosamente' };
  },

  async login({ email, password }) {
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Credenciales inválidas');
      err.statusCode = 401;
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const err = new Error('Credenciales inválidas');
      err.statusCode = 401;
      throw err;
    }

    if (!user.isVerified) {
      const err = new Error('Debés verificar tu cuenta por email antes de iniciar sesión');
      err.statusCode = 403;
      throw err;
    }

    const token = generateToken({ id: user._id.toString() });

    return {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    };
  },

  async getProfile(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      const err = new Error('Usuario no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return user;
  },
};

module.exports = AuthService;
