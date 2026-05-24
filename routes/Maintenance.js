const express = require("express");

const router = express.Router();

const Maintenance =
require("../models/Maintenance");

/* DANH SÁCH */

router.get("/maintenance", async(req,res)=>{

    const requests =
    await Maintenance.find()
    .sort({ createdAt:-1 });

    res.render("maintenance",{
        page:"maintenance",
        requests
    });

});

/* THÊM */

router.post("/maintenance/add", async(req,res)=>{

    await Maintenance.create({

        title:req.body.title,

        category:req.body.category,

        description:req.body.description,

        priority:req.body.priority,

        residentName:req.body.residentName,

        apartment:req.body.apartment,

        status:"Pending"

    });

    res.redirect("/maintenance");

});

/* UPDATE STATUS */

router.post("/maintenance/status/:id", async(req,res)=>{

    await Maintenance.findByIdAndUpdate(

        req.params.id,

        {
            status:req.body.status
        }

    );

    res.redirect("/maintenance");

});

/* DELETE */

router.get("/maintenance/delete/:id", async(req,res)=>{

    await Maintenance.findByIdAndDelete(req.params.id);

    res.redirect("/maintenance");

});

module.exports = router;