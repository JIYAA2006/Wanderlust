const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
// // const ExpressError = require("../utils/ExpressError.js");
// // const {listingSchema} = require("../schema.js");
const Listing = require("../models/listing.js");
const listings = require("../controllers/listings.js");
const {isLoggedIn , isOwner , validateListing} = require("../views/middleware.js");
const multer = require('multer');
const {storage} = require('../cloudConfig.js');
const upload = multer({ storage });

const listingController = require("../controllers/listings.js");

//index & create route
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single('listing[image]'), (req, res, next) => {
        if (req.file) {
            const imageUrl = typeof req.file.path === 'string' ? req.file.path : (typeof req.file.location === 'string' ? req.file.location : '');
            req.body.listing.image = {
                url: imageUrl,
                filename: req.file.filename.toString()
            };
        }
        next();
    }, validateListing, wrapAsync(listingController.createListing));

//New Route
router.get("/new", isLoggedIn , listingController.renderNewForm);


//show , update , delete
router.route("/:id")
      .get( wrapAsync(listingController.showListing))
      .put( isLoggedIn , isOwner , upload.single("listing[image]"),validateListing, wrapAsync(listingController.updateListing))
        
      .delete(isLoggedIn , isOwner , wrapAsync(listingController.destroyListing));


//Show Route

// router.get("/testnavbar", (req, res) => {
//   res.render("listings/testnavbar.ejs", { layout: "layouts/boilerplate" });
// });


// Edit Route
router.get("/:id/edit", isLoggedIn ,  isOwner , wrapAsync(listingController.renderEditForm));

module.exports = router;


// ____________________________________________________________________________________________________________________

// const express = require('express');
// const router = express.Router();
// const wrapAsync = require("../utils/wrapAsync.js");
// // const ExpressError = require("../utils/ExpressError.js");
// // const {listingSchema} = require("../schema.js");
// const Listing = require("../models/listing.js");
// const listings = require("../controllers/listings.js");
// const {isLoggedIn , isOwner , validateListing} = require("../views/middleware.js");
// const multer = require('multer');
// const {storage} = require('../cloudConfig.js');
// const upload = multer({ storage });


// const listingController = require("../controllers/listings.js");

// //index & create route
// router.route("/")
//     .get(wrapAsync(listingController.index))
//     .post(isLoggedIn, upload.single('listing[image]'), (req, res, next) => {
//         if (req.file) {
//             const imageUrl = typeof req.file.path === 'string' ? req.file.path : (typeof req.file.location === 'string' ? req.file.location : '');
//             req.body.listing.image = {
//                 url: imageUrl,
//                 filename: req.file.filename.toString()
//             };
//         }
//         next();
//     }, validateListing, wrapAsync(listingController.createListing));

// //New Route
// router.get("/new", isLoggedIn , listingController.renderNewForm);


// //show , update , delete
// router.route("/:id")
//      .get( wrapAsync(listingController.showListing))
//       .put( isLoggedIn , isOwner , validateListing, wrapAsync(listingController.updateListing))
//       .delete(isLoggedIn , isOwner , wrapAsync(listingController.destroyListing));


// //Show Route

// // router.get("/testnavbar", (req, res) => {
// //   res.render("listings/testnavbar.ejs", { layout: "layouts/boilerplate" });
// // });


// // Edit Route
// router.get("/:id/edit", isLoggedIn ,  isOwner , wrapAsync(listingController.renderEditForm));

// module.exports = router;
