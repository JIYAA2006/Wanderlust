const Listing = require ('../models/listing');
const Review = require ('../models/review');
const ExpressError = require('../utils/ExpressError.js');
const { listingSchema , reviewSchema} = require('../schema.js');



module.exports.isLoggedIn = (req, res, next) => {
    // console.log(req.path, ".." , req.originalUrl);
    if(!req.isAuthenticated()) {
      req.session.redirectUrl = req.originalUrl;
    req.flash("error" , "Login required to create a new listing.");
    return res.redirect("/login");
  }
  next();
  };


  module.exports.saveRedirectUrl = (req,res,next)=>{
        if(req.session.redirectUrl) {
          res.locals.redirectUrl = req.session.redirectUrl;
        }
        next();
  };


module.exports.isOwner = async (req,res,next) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currentUser?._id)) {
        req.flash("error" , "Only owners can edit/delete this.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};
  
module.exports.validateListing = (req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
    if(error){
      let errMsg =error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
    } else {
        next();
    }
    };


module,exports.validateReview = (req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
      let errMsg =error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
    } else {
        next();
    }
    };

  
module.exports.isreviewAuthor = async (req,res,next) => {
    let {id , reviewId} = req.params;
    let listing = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currentUser._id)) {
        req.flash("error" , "Only reviewer can delete this.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};