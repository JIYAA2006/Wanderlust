if (process.env.NODE_ENV != "production") {
    require('dotenv').config();
}

// console.log(process.env.SECRET);


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); 
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const DbUrl = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });



async function main() {
  await mongoose.connect(process.env.ATLASDB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("MongoDB connected");
}

main().catch(err => console.log(err));



// async function main() {
//   // await mongoose.connect(MONGO_URL);
//   await mongoose.connect(DbUrl);
// }

app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));

app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
    mongoUrl: DbUrl,
    crypto:{
      secret: process.env.SECRET,
    } ,
    touchAfter: 24*3600,
  });

store.on("error", ()=>{
    console.log("error in mongo session store" , err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie:{
      expires:Date.now() + 7*24*60*60*1000 ,
      maxAge: 7*24*60*60*1000 ,
      httpOnly: true ,
    }
};


app.get("/", (req, res) => {
  res.redirect("/listings");
});

// app.get("/", (req, res) => {
//   res.send("Hi, I am root");
// });

//using session & flash 
app.use (session(sessionOptions));
app.use (flash());

//passport 
app.use(passport.initialize());
app.use(passport.session());
passport.use (new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());       //store the session user info
passport.deserializeUser(User.deserializeUser()); // remove _ _ _


//middleware
app.use ((req, res, next) =>{
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.currentUser = req.user;
  next();
  });

//demouser
// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     username: "demouser",
//     email: "demouser@gmail.com"
//   });

// let registeredUser = await  User.register(fakeUser, "helloworld");
// res.send(registeredUser);
// });


app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter); 
app.use("/", userRouter);








// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My New Villa",
//     description: "By the beach",
//     price: 1200,
//     location: "Calangute, Goa",
//     country: "India",
//   });

//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("successful testing");
// });

  // error handling middleware

app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

const multer = require('multer');

// Multer error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    req.flash('error', `File upload error: ${err.message}`);
    return res.redirect('back');
  }
  next(err);
});

app.use((err,req,res,next)=>{
  console.error("Error handler called:", err);
  let {statusCode=500,message="something went wrong"} = err;
  if (res.headersSent) {
    console.error("Headers already sent, cannot send response again.");
    return next(err);
  }
  res.status(statusCode).render("error.ejs",{message, err}) ;
  // res.status(statusCode).send(message);
  // res.send("something went wrong");
});





const Listing = require("./models/listing");
app.get("/test-listings", async (req, res) => {
  const listings = await Listing.find({});
  res.send(listings);
});





const routes = [];
app._router.stack.forEach(middleware => {
  if (middleware.route) {
    routes.push(middleware.route);
  } else if (middleware.name === 'router') {
    middleware.handle.stack.forEach(handler => {
      if (handler.route) {
        routes.push(handler.route);
      }
    });
  }
});

console.log("Registered routes:");
routes.forEach(r => console.log(`${Object.keys(r.methods)[0].toUpperCase()} ${r.path}`));






const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`server is listening to port ${port}`);
});
