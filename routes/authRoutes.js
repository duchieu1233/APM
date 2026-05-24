const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Resident = require("../models/Resident");

const router = express.Router();

/* LOGIN PAGE */
router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

/* REGISTER PAGE */
router.get("/register", (req, res) => {
    res.render("register");
});

/* REGISTER */
router.post("/register", async (req, res) => {
    try {

        if (
            !req.body.fullName ||
            !req.body.email ||
            !req.body.password
        ) {
            return res.send("Vui lòng nhập đầy đủ thông tin");
        }

        const existingUser = await User.findOne({
            email: req.body.email
        });

        if (existingUser) {
            return res.send("Email đã tồn tại");
        }

        const hash = await bcrypt.hash(
            req.body.password,
            10
        );

        await User.create({
            fullName: req.body.fullName,
            email: req.body.email,
            password: hash,
            role: "resident"
        });

        await Resident.create({
            fullName: req.body.fullName,
            email: req.body.email,
            phone: "",
            apartment: "",
            ownership: "resident"
        });

        res.redirect("/login");

    } catch (err) {
        console.log(err);
        res.send("Lỗi đăng ký");
    }
});

/* LOGIN */
router.post("/login", async (req, res) => {
    try {

        if (!req.body.email || !req.body.password) {
            return res.render("login", {
                error: "Vui lòng nhập email và mật khẩu"
            });
        }

        const user = await User.findOne({
            email: req.body.email
        });

        if (!user) {
            return res.render("login", {
                error: "Email không tồn tại"
            });
        }

        let match = false;

        if (user.password.startsWith("$2")) {

            match = await bcrypt.compare(
                req.body.password,
                user.password
            );

        } else {

            match =
                req.body.password === user.password;

            if (match) {
                const newHash =
                    await bcrypt.hash(
                        req.body.password,
                        10
                    );

                user.password = newHash;
                await user.save();
            }
        }

        if (!match) {
            return res.render("login", {
                error: "Sai mật khẩu"
            });
        }

        req.session.user = user;

        if (user.role === "admin") {
            return res.redirect("/");
        }

        return res.redirect("/resident/dashboard");

    } catch (err) {
        console.log(err);

        res.render("login", {
            error: "Lỗi đăng nhập"
        });
    }
});

/* LOGOUT */
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});

module.exports = router;