const express = require("express");
const router = express.Router();

const Apartment = require("../models/Apartment");
const Resident = require("../models/Resident");
const Bill = require("../models/Bill");

/* APARTMENTS */
router.get("/api/apartments", async(req,res)=>{
    const data = await Apartment.find();
    res.json(data);
});

/* RESIDENTS */
router.get("/api/residents", async(req,res)=>{
    const data = await Resident.find();
    res.json(data);
});

/* BILLS */
router.get("/api/bills", async(req,res)=>{
    const data = await Bill.find();
    res.json(data);
});

module.exports = router;