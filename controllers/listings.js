const Listing = require("../models/listing"); 
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index =  async (req, res) => {
  const { location } = req.query;
  let allListings;
  if (location) {
    try {
      const geoData = await geocodingClient.forwardGeocode({
        query: location,
        limit: 1
      }).send();
      if (!geoData.body.features.length) {
        req.flash("error", "Invalid location");
        return res.redirect("/listings");
      }
      const coordinates = geoData.body.features[0].geometry.coordinates;
      allListings = await Listing.find({
        geometry: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: coordinates
            },
            $maxDistance: 50000 // 50 km radius
          }
        }
      });
    } catch (err) {
      req.flash("error", "Error searching by location");
      return res.redirect("/listings");
    }
  } else {
    allListings = await Listing.find({});
  }
  res.render("listings/index.ejs", { allListings, layout: "layouts/boilerplate" });
} ;

module.exports.renderNewForm =  (req, res) => {
    res.render("listings/new.ejs", { layout: "layouts/boilerplate" });
     // console.log(req.user);                  // user detail will come in terminal
  // if(!req.isAuthenticated()) {
  //   req.flash("error" , "Login required to create a new listing.");
  //   return res.redirect("/login");
  // }
};

module.exports.showListing = async (req, res) => {
      let { id } = req.params;
      
      const listing = await Listing.findById(id)
  .populate({
    path: "reviews",
    populate: {
      path: "author"
    },
  })
  .populate("owner");

      if(!listing){
          req.flash ("error", "Oops! The requested listing does not exist.");
          return res.redirect ("/listings");
      };

      let mapCoordinates = listing.geometry?.coordinates;
      if (
        !Array.isArray(mapCoordinates) ||
        mapCoordinates.length !== 2 ||
        !mapCoordinates.every(Number.isFinite)
      ) {
        mapCoordinates = null;
        const query = [listing.location, listing.country].filter(Boolean).join(", ");
        if (query) {
          try {
            const geoData = await geocodingClient.forwardGeocode({
              query,
              limit: 1
            }).send();
            const coordinates = geoData.body.features[0]?.geometry?.coordinates;
            if (
              Array.isArray(coordinates) &&
              coordinates.length === 2 &&
              coordinates.every(Number.isFinite)
            ) {
              mapCoordinates = coordinates;
            }
          } catch (err) {
            console.warn(`Could not resolve map location for listing ${listing.id}.`);
          }
        }
      }

      console.log(listing);
      res.render("listings/show.ejs", { listing, mapCoordinates, layout: "layouts/boilerplate" });
};

module.exports.createListing = async (req, res , next) => {
  try {
    const geoData = await geocodingClient.forwardGeocode({
      query: req.body.listing.location,
      limit: 1
    }).send();
    if (!geoData.body.features.length) {
      req.flash("error", "Invalid location");
      return res.redirect("/listings/new");
    }
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    if (req.file) {
      newListing.image = { url: req.file.path, filename: req.file.filename };
    }
    newListing.geometry = geoData.body.features[0].geometry;
    const savedListing = await newListing.save();
    console.log(savedListing);
    req.flash("success", "New Listing Created");
    res.redirect("/listings");
  } catch (err) {
    next(err);
  }
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
   if(!listing){
    req.flash ("error", "Oops! The requested listing does not exist.");
    return res.redirect ("/listings");
  }
  const originalImageUrl = listing.image ? listing.image.url : "";
  res.render("listings/edit.ejs", { listing, originalImageUrl, layout: "layouts/boilerplate" });
};

module.exports.updateListing = async (req, res) => {

let { id } = req.params;
    //  if(!req.body.listing){
  //   throw new ExpressError(400,"send valid data")
  // }
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {

 let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash ("success", "Listing deleted");
  res.redirect("/listings");
}


// ________________________________________________
// const Listing = require("../models/listing"); 
// const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
// const mapToken = process.env.MAP_TOKEN;
// const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// const categories = [
//   "Trending",
//   "Roots",
//   "Iconic cities",
//   "Mountains",
//   "Castles",
//   "Amazing pools",
//   "Camping",
//   "Farms",
//   "Artic"
// ];


// module.exports.index =  async (req, res) => {
//   const { category } = req.query;
//   const filter = category ? { category } : {};

//   const allListings = await Listing.find({});
//   res.render("listings/index.ejs", { allListings, layout: "layouts/boilerplate" });
// } ;

// module.exports.renderNewForm =  (req, res) => {
//     res.render("listings/new.ejs", { categories, layout: "layouts/boilerplate" });
//      // console.log(req.user);                  // user detail will come in terminal
//   // if(!req.isAuthenticated()) {
//   //   req.flash("error" , "Login required to create a new listing.");
//   //   return res.redirect("/login");
//   // }
// };

// module.exports.showListing = async (req, res) => {
//       let { id } = req.params;
      
//       const listing = await Listing.findById(id)
//   .populate({
//     path: "reviews",
//     populate: {
//       path: "author"
//     },
//   })
//   .populate("owner");

//       if(!listing){
//           req.flash ("error", "Oops! The requested listing does not exist.");
//           return res.redirect ("/listings");
//       };

//       console.log(listing);
//       res.render("listings/show.ejs", { listing, layout: "layouts/boilerplate" });
// };

// module.exports.createListing = async (req, res , next) => {
//    let url = req.file;
//    let filename = req.file.filename;
//   //  console.log(url,"..",filename) ;
//     const newListing = new Listing(req.body.listing);
//     newListing.owner = req.user._id ;
//     newListing.image = {url ,filename};
//  newListing.geometry = response.body.features[0].geometry;
//     let savedListing = await newListing.save();
//     console.log(savedListing);      req.flash("success" , "New Listing Created");
//       res.redirect("/listings");
//   };

// module.exports.renderEditForm = async (req, res) => {
//   let { id } = req.params;
//   const listing = await Listing.findById(id);
//    if(!listing){
//     req.flash ("error", "Oops! The requested listing does not exist.");
//     return res.redirect ("/listings");
//   }
//   res.render("listings/edit.ejs", { categories, listing, layout: "layouts/boilerplate" });
// };

// module.exports.updateListing = async (req, res) => {

// let { id } = req.params;
//     //  if(!req.body.listing){
//   //   throw new ExpressError(400,"send valid data")
//   // }
//   await Listing.findByIdAndUpdate(id, { ...req.body.listing });
//   req.flash("success", "Listing Updated");
//   res.redirect(`/listings/${id}`);
// };

// module.exports.destroyListing = async (req, res) => {

//  let { id } = req.params;
//   let deletedListing = await Listing.findByIdAndDelete(id);
//   console.log(deletedListing);
//   req.flash ("success", "Listing deleted");
//   res.redirect("/listings");
// }