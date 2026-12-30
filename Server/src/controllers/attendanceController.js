const Attendance = require("../models/Attendance");
const Organization = require("../models/Organization");
const OrganizationSettings = require("../models/OrganizationSettings");
const User = require("../models/User");

const getMyAttendanceHistory = async (req, res) => {
    try {
        const attendances = await Attendance.find({
            employee: req.user.id,
            organization: req.user.organization
        }).sort({ date: -1 });

        return res.status(200).json({
            message: "Attendance history fetched successfully",
            totalRecords: attendances.length,
            attendances
        });
    } catch (error) {
        return res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};

const getOrganizationAttendance = async (req, res) => {
    try {
        const organizationId = req.user.organization;
        const organization = await Organization.findById(organizationId);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found"
            });
        }

        const settings = await OrganizationSettings.findOne({
            organization: organizationId
        });

        if (!settings) {
            return res.status(404).json({
                message: "Organization settings not found"
            });
        }

        if (
            !organization.workingHours?.endTime ||
            !Array.isArray(organization.workingDays) ||
            !Array.isArray(settings.weeklyOffDays)
        ) {
            return res.status(500).json({
                message: "Organization working hours or working days are not configured"
            });
        }

        const [endHour, endMinute] = organization.workingHours.endTime
            .split(":")
            .map(Number);
        const hasValidEndTime =
            /^\d{2}:\d{2}$/.test(organization.workingHours.endTime) &&
            endHour >= 0 &&
            endHour <= 23 &&
            endMinute >= 0 &&
            endMinute <= 59;

        if (!hasValidEndTime) {
            return res.status(500).json({
                message: "Organization working-hours end time is invalid"
            });
        }

        const employees = await User.find({
            organization: organizationId,
            role: "EMPLOYEE"
        }).select("_id");

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const employeeIds = employees.map((employee) => employee._id);
        if (employeeIds.length > 0) {
            await Attendance.bulkWrite(
                employeeIds.map((employeeId) => ({
                    updateOne: {
                        filter: {
                            employee: employeeId,
                            organization: organizationId,
                            date: today
                        },
                        update: {
                            $setOnInsert: {
                                employee: employeeId,
                                organization: organizationId,
                                date: today,
                                status: "Not Marked",
                                checkIn: null
                            }
                        },
                        upsert: true
                    }
                }))
            );
        }

        const dayName = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ][today.getDay()];
        const isWorkingDay =
            organization.workingDays.includes(dayName) &&
            !settings.weeklyOffDays.includes(dayName);

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const endMinutes = endHour * 60 + endMinute;

        if (isWorkingDay && currentMinutes >= endMinutes && employeeIds.length > 0) {
            await Attendance.updateMany(
                {
                    employee: { $in: employeeIds },
                    organization: organizationId,
                    date: today,
                    status: "Not Marked",
                    checkIn: null
                },
                {
                    $set: { status: "Absent" }
                }
            );
        }

        const attendances = await Attendance.find({
            employee: { $in: employeeIds },
            organization: organizationId,
            date: today
        }).populate("employee", "name email");

        return res.status(200).json({
            message: "Today's attendance fetched successfully",
            date: today,
            employeeCount: employees.length,
            recordCount: attendances.length,
            attendances
        });
    } catch (error) {
        return res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};

const checkIn = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const organizationId = req.user.organization;

        const organization = await Organization.findById(organizationId);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found"
            });
        }

        const now = new Date();

        // Today's date (midnight)
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        // Check existing attendance
        let attendance = await Attendance.findOne({
            employee: employeeId,
            organization: organizationId,
            date: today
        });

        if (attendance && attendance.status === "Leave") {
            return res.status(400).json({
                message: "You are on approved leave today"
            });
        }

        if (attendance && attendance.checkIn) {
            return res.status(400).json({
                message: "Attendance already marked"
            });
        }

        // Organization working hours
        const [startHour, startMinute] =
            organization.workingHours.startTime.split(":").map(Number);

        const [endHour, endMinute] =
            organization.workingHours.endTime.split(":").map(Number);

        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const startMinutes = startHour * 60 + startMinute;
        const endMinutes = endHour * 60 + endMinute;

        // Check whether working hours have ended
        if (currentMinutes >= endMinutes) {
            return res.status(400).json({
                message: "Working hours have ended. Check-in is closed."
            });
        }

        // Determine attendance status
        const status =
            currentMinutes > startMinutes + 30
                ? "Late"
                : "Present";

        // Create or update attendance
        if (!attendance) {
            attendance = new Attendance({
                employee: employeeId,
                organization: organizationId,
                date: today,
                status,
                checkIn: now
            });
        } else {
            attendance.status = status;
            attendance.checkIn = now;
        }

        await attendance.save();

        return res.status(200).json({
            message: "Attendance marked successfully",
            attendance
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};

module.exports = {
    checkIn,
    getMyAttendanceHistory,
    getOrganizationAttendance
};