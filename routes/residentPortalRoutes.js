const express = require("express");
const Notification = require("../models/Notification");

const Bill = require("../models/Bill");

const Maintenance = require("../models/Maintenance");
const Resident = require("../models/Resident");
const Apartment = require("../models/Apartment");

const router = express.Router();

/* CHECK LOGIN */

router.use((req,res,next)=>{

    /* CHƯA LOGIN */

    if(!req.session.user){

        return res.redirect("/login");

    }

    /* KHÔNG PHẢI RESIDENT */

    if(req.session.user.role !== "resident"){

    }

    next();

});

/* DASHBOARD */

router.get(
    "/resident/dashboard",
    async(req,res)=>{

        try{

            const resident =
            await Resident.findOne({

                email:req.session.user.email

            });

            const bills =
            await Bill.find({

                apartment:
                resident.apartment

            })
            .sort({createdAt:-1})
            .limit(5);

            const notifications =
            await Notification.find()
            .sort({createdAt:-1})
            .limit(5);

            const maintenance =
            await Maintenance.find({

                residentEmail:
                resident.email

            });

            let outstanding = 0;

            bills.forEach(bill=>{

                if(
                    bill.status !== "paid"
                ){

                    outstanding +=
                    bill.total || 0;

                }

            });

            res.render(
                "resident/residentDashboard",
                {

                    page:"dashboard",

                    user:req.session.user,

                    resident,

                    bills,

                    notifications,

                    maintenance,

                    outstanding

                }

            );

        }catch(error){

            console.log(error);

            res.send(
                "Lỗi dashboard"
            );

        }

});
/* NOTIFICATIONS */

router.get("/resident/notifications", async(req,res)=>{

    let resident =
    await Resident.findOne({

        email:req.session.user.email

    });

    const notifications =
    await Notification.find()
    .sort({createdAt:-1});

    res.render("resident/residentNotifications",{

        page:"notifications",

        user:req.session.user,

        resident,

        notifications

    });

});

/* BILLS */

router.get("/resident/bills", async(req,res)=>{

    let resident =
    await Resident.findOne({

        email:req.session.user.email

    });

    if(!resident){

        resident = {

            fullName:req.session.user.fullName,

            apartment:""

        };

    }

    const bills =
    await Bill.find({

        apartmentCode:resident.apartment

    });

    let outstanding = 0;

    let paid = 0;

    bills.forEach(bill=>{

        if(
            bill.status === "unpaid" ||
            bill.status === "overdue"
        ){

            outstanding += bill.total;

        }

        if(bill.status === "paid"){

            paid += bill.total;

        }

    });

    res.render("resident/residentBills",{

        page:"bills",

        user:req.session.user,

        resident,

        bills,

        outstanding,

        paid

    });

});
/* MAINTENANCE */

router.get("/resident/maintenance", async(req,res)=>{

    let resident =
    await Resident.findOne({

        email:req.session.user.email

    });

    if(!resident){

        resident = {

            fullName:req.session.user.fullName

        };

    }

    const requests = await Maintenance.find({

        residentName:
        resident.fullName

    });

    res.render("resident/residentMaintenance",{

        page:"maintenance",

        user:req.session.user,

        resident,

        requests

    });

});

/* ADD MAINTENANCE */

/* ADD MAINTENANCE */

router.post(
    "/resident/maintenance/add",
    async(req,res)=>{

        try{

            console.log(req.body);

            const resident =
            await Resident.findOne({

                email:req.session.user.email

            });

            if(!resident){

                return res.send(
                    "Không tìm thấy cư dân"
                );

            }

            await Maintenance.create({

                title:req.body.title,

                category:req.body.category,

                description:req.body.description,

                priority:req.body.priority,

                status:"pending",

                residentName:
                resident.fullName,

                apartment:
                resident.apartment

            });

            res.redirect(
                "/resident/maintenance"
            );

        }catch(error){

            console.log(error.message);

            res.send(
                "Lỗi gửi yêu cầu bảo trì"
            );

        }

});

/* PROFILE */

router.get("/resident/profile", async(req,res)=>{

    let resident =
    await Resident.findOne({

        email:req.session.user.email

    });

    if(!resident){

        resident = {

            fullName:req.session.user.fullName,

            apartment:"N/A",

            email:req.session.user.email,

            phone:"N/A",

            ownership:"Cư dân"

        };

    }

    const apartment =
    await Apartment.findOne({

        code:resident.apartment

    });

    res.render("resident/residentProfile",{

        page:"profile",

        user:req.session.user,

        resident,

        apartment

    });

});

module.exports = router;