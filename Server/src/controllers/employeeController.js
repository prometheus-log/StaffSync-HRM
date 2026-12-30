const User = require("../models/User");

//Get all employees of an organization
const getEmployees = async (request, response) => {
    try {

        const employees = await User.find({
            organization: request.user.organization,
            role: "EMPLOYEE"
        }).select("-password");

        return response.status(200).json({
            message: "Employees fetched successfully!",
            totalEmployees: employees.length,
            employees
        });

    } catch (err) {
        return response.status(500).json({
            message: "Server Error!",
            error: err.message
        });
    }
};

const getEmployeeById = async (request, response) => {
    try {
        const { employeeId } = request.params;

        const employee = await User.findOne({
            _id: employeeId,
            organization: request.user.organization,
            role: "EMPLOYEE"
        }).select("-password");

        if (!employee) {
            return response.status(404).json({
                message: "Employee not found!"
            });
        }

        return response.status(200).json({
            message: "Employee details fetched successfully!",
            employee
        });

    } catch (err) {
        return response.status(500).json({
            message: "Server Error!",
            error: err.message
        });
    }
};

module.exports = { getEmployees , getEmployeeById };