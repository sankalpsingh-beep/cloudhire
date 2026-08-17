const mongoose = require("mongoose");
const Application = require("../models/Application");

// ============================================
// CREATE APPLICATION
// ============================================

const createApplication = async (req, res) => {
  try {
    console.log("Authenticated user:", req.user);

    const userId =
      req.user?.userid ||
      req.user?.userId ||
      req.user?.id ||
      req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID missing from authentication token",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const {
      company,
      role,
      status,
      appliedDate,
      jobUrl,
      notes,
    } = req.body;

    if (!company || !role) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required",
      });
    }

    const application = await Application.create({
      user: userId,
      company,
      role,
      status: status || "Applied",
      appliedDate: appliedDate || new Date(),
      jobUrl,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// ============================================
// GET ALL APPLICATIONS
// ============================================

const getApplications = async (req, res) => {
  try {
    console.log("Authenticated user:", req.user);

    const userId =
      req.user?.userid ||
      req.user?.userId ||
      req.user?.id ||
      req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID missing from authentication token",
      });
    }

    const applications = await Application.find({
      user: userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// ============================================
// UPDATE APPLICATION
// ============================================

const updateApplication = async (req, res) => {
  try {
    console.log("Authenticated user:", req.user);

    const userId =
      req.user?.userid ||
      req.user?.userId ||
      req.user?.id ||
      req.user?._id;

    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID missing from authentication token",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const {
      company,
      role,
      status,
      appliedDate,
      jobUrl,
      notes,
    } = req.body;

    if (!company || !role) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required",
      });
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        user: userId,
      },
      {
        company,
        role,
        status,
        appliedDate,
        jobUrl,
        notes,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// ============================================
// DELETE APPLICATION
// ============================================

const deleteApplication = async (req, res) => {
  try {
    console.log("Authenticated user:", req.user);

    const userId =
      req.user?.userid ||
      req.user?.userId ||
      req.user?.id ||
      req.user?._id;

    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID missing from authentication token",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// ============================================
// EXPORT CONTROLLERS
// ============================================

module.exports = {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
};