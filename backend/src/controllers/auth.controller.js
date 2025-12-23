import * as authService from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });
  } catch (error) {
    if (error.message.includes('already exists') || error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    
    res.json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    if (error.message.includes('Invalid') || error.message.includes('deactivated')) {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    const tokens = await authService.refreshToken(refreshToken);
    
    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logoutUser(req.userId);
    
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    // Re-fetch with role-specific includes (advisor/student relationships)
    const { User } = await import('../models/index.js');

    const include = [];

    if (req.userRole === 'student') {
      include.push({
        model: User,
        as: 'advisors',
        through: { attributes: [], where: { isActive: true } },
        required: false,
        where: { isActive: true }
      });
    }

    if (req.userRole === 'advisor') {
      include.push({
        model: User,
        as: 'students',
        through: { attributes: [], where: { isActive: true } },
        required: false,
        where: { isActive: true }
      });
    }

    const freshUser = await User.findByPk(req.userId, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include
    });

    const user = freshUser?.toJSON() || req.user.toJSON();

    // Provide convenience fields for frontend
    if (req.userRole === 'student') {
      const advisor = user?.advisors?.[0] || null;
      user.advisorId = advisor?.id || null;
      user.advisorName = advisor?.name || null;
    }
    if (req.userRole === 'advisor') {
      user.studentsCount = Array.isArray(user.students) ? user.students.length : 0;
    }
    
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

