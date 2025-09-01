const express = require("express");
const router = express.Router({ mergeParams : true });
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");


// --> Review POST Route


// app.post("/listings/:id/reviews", validateReview, wrapAsync (async (req, res) => {
//     let listing = await Listing.findById(req.params.id);
//     let newReview = new Review(req.body.review);

//     listing.reviews.push(newReview);

//     await newReview.save();
//     await listing.save();

//     // console.log("New Review Saved Successfully!!!");
//     // res.send("New Review Saved Successfully!!!");

//     res.redirect(`/listings/${listing._id}`);
// })
// );

router.post("/",isLoggedIn, validateReview, wrapAsync(reviewController.createReview));


//--> Delete Review Route
router.delete("/:reviewId",isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;