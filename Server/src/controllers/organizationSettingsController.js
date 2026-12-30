const OrganizationSettings = require("../models/OrganizationSettings");
const organizationSetiings = require("../models/OrganizationSettings");

const getOrgSettings = async (request , response) => {
    try{
        const settings = await OrganizationSettings.findOne({
            organization : request.user.organization
        });

        if(!settings){
            return response.status(404).json({
                message : "Organization Settings Not found!",
            });
        }

        return response.status(200).json({
            message: "Organization Settings fetched Successfully!",
            settings,
        })

    }catch(err){
        return resposne.status(500).json({
            message:"Server Error",
            error:err.message,
        })
    }
}

const updateWeeklyOffDays = async (request , response) => {
    try {
        const { weeklyOffDays } = request.body;

        const isValid =
            (Array.isArray(weeklyOffDays) &&
             weeklyOffDays.length === 1 &&
             weeklyOffDays[0] === "Sunday") ||

            (Array.isArray(weeklyOffDays) &&
             weeklyOffDays.length === 2 &&
             weeklyOffDays.includes("Saturday") &&
             weeklyOffDays.includes("Sunday"));

        if (!isValid) {
            return response.status(400).json({
                message: "Select either Sunday only or Saturday and Sunday!"
            });
        }

        const settings = await OrganizationSettings.findOneAndUpdate(
            { organization: request.user.organization },
            { weeklyOffDays },
            { new: true, upsert: true, runValidators: true }
        );

        return response.status(200).json({
            message: "Weekly off settings updated successfully!",
            settings
        });

    }catch(err){
        return response.status(500).json({
            message : "Server Error!",
            error:err.message ,
        });
    }
}

module.exports = {getOrgSettings , updateWeeklyOffDays};