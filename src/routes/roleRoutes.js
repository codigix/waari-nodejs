// src/routes/roleRoutes.js
const express = require("express");
const RoleManagementController = require("../controllers/admin/roleManagementController.js");

const router = express.Router();

// ---------- Categories & Lists ----------
router.get("/categories", RoleManagementController.getCategories);
router.post("/lists/by-category", RoleManagementController.getListsByCatId);
router.get("/lists/all", RoleManagementController.getAllLists);

// ---------- Roles ----------
router.post("/roles", RoleManagementController.addRoles); // Create role
router.get("/roles", RoleManagementController.listRoles); // List roles
router.post("/roles/get", RoleManagementController.getRoleData); // Get single role by ID
router.put("/roles/update", RoleManagementController.updateRoleData); // Update role
router.get("/roles/dropdown", RoleManagementController.dropdownRoles);

// ---------- Users ----------
router.post("/users", RoleManagementController.addUser); // Create user
router.get("/users", RoleManagementController.listsUser); // List users
router.post("/users/get", RoleManagementController.viewUsersData); // View single user
router.put("/users/update", RoleManagementController.updateUsersData); // Update user
router.patch("/users/status", RoleManagementController.updateUserStatus); // Update status
router.delete("/users", RoleManagementController.deleteUser); // Delete user

// ---------- Auth ----------
router.post("/auth/login", RoleManagementController.userLogin);
router.post("/auth/verify-otp", RoleManagementController.verifyOtp);
router.post("/auth/forget-password", RoleManagementController.forgetPassword);
router.post(
  "/auth/verify-forget-password-otp",
  RoleManagementController.verifyForgetPasswordOtp
);

// ---------- Permissions ----------
router.get("/test-permission", RoleManagementController.testPermission);

module.exports = router;
