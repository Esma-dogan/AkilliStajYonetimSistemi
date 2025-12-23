import { User } from '../models/index.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateTokens } from '../utils/jwt.js';

export const registerUser = async (userData) => {
  // Check if user exists
  const existingUser = await User.findOne({ where: { email: userData.email } });
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Check if studentId is unique (if provided)
  if (userData.studentId) {
    const existingStudent = await User.findOne({ where: { studentId: userData.studentId } });
    if (existingStudent) {
      throw new Error('Student ID already exists');
    }
  }

  // Hash password
  const hashedPassword = await hashPassword(userData.password);

  // Create user
  const user = await User.create({
    ...userData,
    password: hashedPassword,
    isApproved: userData.role === 'student' ? true : false // Students auto-approved
  });

  // Generate tokens
  const tokens = generateTokens(user);

  // Save refresh token
  await user.update({ refreshToken: tokens.refreshToken });

  // Remove sensitive data
  const userResponse = user.toJSON();
  delete userResponse.password;
  delete userResponse.refreshToken;

  return {
    user: userResponse,
    ...tokens
  };
};

export const loginUser = async (email, password) => {
  // Find user
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error('Account is deactivated');
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Update last login
  await user.update({ lastLogin: new Date() });

  // Generate tokens
  const tokens = generateTokens(user);

  // Save refresh token
  await user.update({ refreshToken: tokens.refreshToken });

  // Remove sensitive data
  const userResponse = user.toJSON();
  delete userResponse.password;
  delete userResponse.refreshToken;

  return {
    user: userResponse,
    ...tokens
  };
};

export const refreshToken = async (refreshToken) => {
  // Find user by refresh token
  const user = await User.findOne({ where: { refreshToken } });
  if (!user) {
    throw new Error('Invalid refresh token');
  }

  // Generate new tokens
  const tokens = generateTokens(user);

  // Update refresh token
  await user.update({ refreshToken: tokens.refreshToken });

  return tokens;
};

export const logoutUser = async (userId) => {
  await User.update(
    { refreshToken: null },
    { where: { id: userId } }
  );
};

