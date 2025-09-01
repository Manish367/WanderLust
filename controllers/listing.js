const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// module.exports.index = async (req, res) => {
//   let { category } = req.query;
//   let allListings;
//   if (category && category !== "All") {
//     allListings = await Listing.find({ category });
//   } else {
//     allListings = await Listing.find({});
//   }
//   res.render("listings/index", { allListings, selectedCategory: category || "All" });
//   // const allListings = await Listing.find({});
//   // res.render("listings/index", { allListings });
// };


module.exports.index = async (req, res) => {
  const { search, category } = req.query;
  let filter = {};

  if (search && search.trim() !== "") {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { country: { $regex: search, $options: "i" } }
    ];
  }

  if (category && category !== "" && category !== "All") {
    filter.category = category;
  }

  const allListings = await Listing.find(filter);
  res.render("listings/index", {
    allListings,
    selectedCategory: category || "",
    search,
    showSearch: true
  });
};


module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  id = id.trim(); //
  const listing = await Listing.findById(id) // nested populate to show review author
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing does not exist");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show", { listing });
};

module.exports.createListing = async (req, res, next) => {
  // const { title, description, image, price, location, country} = req.body;
  // let result = listingSchema.validate(req.body);
  // console.log(result);
  // if (result.error) {
  //     throw new ExpressError(400, result.error);
  // }

  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();

  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id; // it fix the error when a new user creates a listing and the name of the user is shown in the show page
  newListing.image = { url, filename };
  newListing.geometry = response.body.features[0].geometry;

  let savedListing = await newListing.save();
  console.log(savedListing);
  req.flash("success", "New Listing Created Successfully!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  res.render("listings/edit", {
    listing,
    originalImageUrl: listing.image?.url || "/images/default.jpg", // fallback if no image
  });

  // let originalImageUrl = listing.image.url;
  // originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_300,h_200");
  // res.render("listing/edit", {listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);

  // Remove image from req.body.listing if no new file is uploaded
  if (!req.file && req.body.listing.image) {
    delete req.body.listing.image;
  }

  // Update other fields except image
  Object.assign(listing, req.body.listing);

  // Only update image if a new file is uploaded
  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename
    };
  }

  await listing.save();
  req.flash("success", "Listing Updated Successfully!");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted Successfully!");
  res.redirect("/listings");
};
