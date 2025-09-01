const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing, saveRedirectUrl } = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    saveRedirectUrl,
    isLoggedIn,
    validateListing,
    upload.single("listing[image]"),
    wrapAsync(listingController.createListing)
  );

// .post( upload.single('listing[image]'), (req, res) => {
//     res.send(req.file);
// })

//-->New Route
router.get("/new",saveRedirectUrl, isLoggedIn, listingController.renderNewForm);

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    saveRedirectUrl,
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(saveRedirectUrl, isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

//--> Edit Route
router.get(
  "/:id/edit",
  saveRedirectUrl,
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

// --> Index Route
// router.get("/", wrapAsync (listingController.index)
// );

//--> Show Route
// it will also show review by populate function
// router.get("/:id", wrapAsync(listingController.showListing));

//--> Create Route
// router.post("/", isLoggedIn, validateListing, wrapAsync(listingController.createListing)
// );

//--> Update Route
// router.put("/:id", isLoggedIn, isOwner, validateListing, wrapAsync (listingController.updateListing)
// );

//--> DELETE Route
// router.delete("/:id", isLoggedIn, isOwner, wrapAsync (listingController.deleteListing)
// );

module.exports = router;
