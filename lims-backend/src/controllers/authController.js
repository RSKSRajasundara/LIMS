const authService = require('../services/authService');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });
  } catch (error) {
    // Handle duplicate username/email gracefully (service check or DB unique constraint)
    const isDuplicateUser =
      error?.message === 'User with this username or email already exists' ||
      error?.code === 'P2002' || // Prisma unique constraint error
      /unique constraint/i.test(error?.message || '');

    if (isDuplicateUser) {
      // Try to extract which field(s) caused the unique constraint error
      let conflictMsg = 'Cannot get registered: Username or email already exists.';
      const target = (error?.meta?.target || error?.meta?.fields || []).join(',').toLowerCase();
      if (target?.includes('username')) conflictMsg = 'Cannot get registered: Username already exists.';
      else if (target?.includes('email')) conflictMsg = 'Cannot get registered: Email already exists.';

      return res.status(409).json({
        success: false,
        message: conflictMsg
      });
    }
    
    throw error; // Let error middleware handle other errors
  }
});



// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await authService.authenticateUser(username, password);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
});



// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});



// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getUserProfile(req.user.id);
  
  res.status(200).json({
    success: true,
    data: { user }
  });
});



// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.id, currentPassword, newPassword);
    
    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = {
  register,
  login,
  logout,
  getProfile,
  changePassword
};