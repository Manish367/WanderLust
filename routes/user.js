const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");


router.route("/signup")
.get(userController.renderSignupForm)
.post(
  wrapAsync(userController.signup)
);



router.route("/login")
.get(userController.renderLoginForm)
.post( 
  saveRedirectUrl, 
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.login
);


router.get("/logout", userController.logout);


// Start Google login
router.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Callback after Google login
router.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  (req, res) => {
    if (req.user.isNewUser) {
      req.flash("success", "Welcome to Wanderlust!");
    } else {
      req.flash("success", "Welcome back to Wanderlust!");
    }

    // Use redirect from middleware
    const redirectUrl = res.locals.redirectUrl || "/listings";
    delete req.session.redirectUrl; // cleanup session

    res.redirect(redirectUrl);
  }
);



// router.get("/signup", userController.renderSignupForm);

// router.post(
//   "/signup",
//   wrapAsync(userController.signup)
// );


// router.get("/login", userController.renderLoginForm);


// router.post(
//   "/login", 
//   saveRedirectUrl, 
//   passport.authenticate("local", {
//     failureRedirect: "/login",
//     failureFlash: true,
//   }),
//   userController.login
// );

module.exports = router;
