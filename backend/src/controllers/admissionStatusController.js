const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.updateAdmissionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remarks } = req.body;

        const allowedStatus = ["PENDING", "APPROVED", "REJECTED"];
        if (!allowedStatus.includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        // 1️⃣ Update admission status
        const updated = await prisma.admissionApplication.update({
            where: { id: Number(id) },
            data: {
                status,
                remarks
            }
        });

        // if approved → create student profile
        if (status === "APPROVED") {

            const existingStudent = await prisma.studentProfile.findFirst({
                where: {
                    name: updated.fullName,
                    program: updated.program
                }
            });

            if (!existingStudent) {
                await prisma.studentProfile.create({
                    data: {
                        name: updated.fullName,
                        program: updated.program,
                        area: updated.area,
                        status: "ACTIVE"
                    }
                });
            }
        }


        // 3️⃣ Send response LAST
        res.json({
            message: "Admission status updated successfully",
            application: updated
        });

    } catch (err) {
        console.error("Update Admission Status Error:", err);
        res.status(500).json({ error: err.message });
    }
};
