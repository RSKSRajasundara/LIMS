const userService = require('../services/userService');

// Create Staff user (Admin or Technician)
const createStaff = async (req, res) => {
  try {
    const staffData = await userService.createStaff(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      data: staffData
    });
  } catch (error) {
    console.error('Create staff error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create staff member'
    });
  }
};

// Get Staff by ID
const getStaffById = async (req, res) => {
  try {
    const { id } = req.params;
    const staff = await userService.getStaffById(id);
    
    res.status(200).json({
      success: true,
      data: staff
    });
  } catch (error) {
    console.error('Get staff error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve staff member'
    });
  }
};

// Update Staff
const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedStaff = await userService.updateStaff(id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      data: updatedStaff
    });
  } catch (error) {
    console.error('Update staff error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update staff member'
    });
  }
};

// Toggle User Status
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedUser = await userService.toggleUserStatus(id);
    
    res.status(200).json({
      success: true,
      message: `User ${updatedUser.status.toLowerCase()} successfully`,
      data: updatedUser
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
};

// Get User by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.getUserById(id);
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user',
      error: error.message // Add this for debugging
    });
  }
};

// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const { role, status, page, limit, search } = req.query;
    const filters = { role, status, page, limit, search };
    
    const result = await userService.getAllUsers(filters);
    
    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Get all users error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users'
    });
  }
};

// Get All Staff
const getAllStaff = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const filters = { page, limit };
    
    const result = await userService.getAllStaff(filters);
    
    res.status(200).json({
      success: true,
      data: result.staff,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Get all staff error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve staff members'
    });
  }
};

// Register Patient
const registerPatient = async (req, res) => {
  try {
    const patientData = await userService.registerPatient(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      data: patientData
    });
  } catch (error) {
    console.error('Register patient error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to register patient'
    });
  }
};

// Get Logged In User
const getLoggedInUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await userService.getLoggedInUser(userId);
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get logged in user error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile'
    });
  }
};

// Update My Profile
const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updatedUser = await userService.updateMyProfile(userId, req.body);
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// Update Any User (Admin only)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent admin from changing their own role or status
    if (id === req.user.id && (req.body.role || req.body.status)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role or status'
      });
    }

    const updatedUser = await userService.updateUser(id, req.body);
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
};

// Delete User
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent admin from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    const deletedUser = await userService.deleteUser(id);
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: deletedUser
    });
  } catch (error) {
    console.error('Delete user error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

// Get All Patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await userService.getAllPatients();
    res.status(200).json({
      success: true,
      data: patients
    });
  } catch (error) {
    console.error('Get all patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve patients'
    });
  }
};


module.exports = {
  createStaff,
  getStaffById,
  updateStaff, 
  updateUser,  
  toggleUserStatus,
  getUserById,
  getAllUsers,
  getAllStaff,
  registerPatient,
  getLoggedInUser,
  updateMyProfile,
  deleteUser,
  getAllPatients 
};