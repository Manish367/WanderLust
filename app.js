if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

// console.log(process.env.SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const GoogleStrategy = require("passport-google-oauth20").Strategy;


// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

main().then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error("Error connecting to MongoDB:", err);
})

async function main() {
    await mongoose.connect(dbUrl);
}


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));


const store = MongoStore.create({
    mongoUrl : dbUrl,
    crypto: {
      secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600, // time period in seconds
});

store.on("error", () => {
  console.log("ERROR IN MONGO STORE", err);
});

const sessionOptions = {
  store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie : {
        expires : Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly : true,
    },
};


// 🔹 Google OAuth setup
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:8080/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let existingUser = await User.findOne({ googleId: profile.id });

      if (existingUser) {
        existingUser.isNewUser = false;  // custom flag
        return done(null, existingUser);
      }

      const newUser = new User({
        username: profile.displayName,
        googleId: profile.id,
        email: profile.emails[0].value
      });

      await newUser.save();
      newUser.isNewUser = true;  // custom flag
      return done(null, newUser);
    } catch (err) {
      return done(err, null);
    }
  }
));


passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});


// app.get("/", (req, res) => {
//     res.send("Hii!! I am root");
// });


app.use(session(sessionOptions));
app.use(flash());


//--> it will be implemented after the session to prevent extra number of logins from the user
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user; // it stores the data of the current logged-in user
    next();
});


// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User ({
//         email : "abc@gmail.com",
//         username : "delta-student"
//     });
//     let registeredUser = await User.register(fakeUser, "helloworld");
//     res.send(registeredUser);
// });


app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

//--> routes will come after the declaration of flash because it uses routes to display messages or alerts
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);


//--> 4O4 Not found throw error

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

//--> ExpressError error handling
app.use((err, req, res, next) => {
    let {statusCode = 500, message = "Something went wrong!" } = err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs", {message});
    // res.render("error.ejs", {err});
});

app.listen(8080, () => {
    console.log("Server is running on port 8080");
});

//--> self-ping every 5 minutes so Render's free tier doesn't spin the instance down from inactivity
if (process.env.RENDER_EXTERNAL_URL) {
    setInterval(() => {
        fetch(`${process.env.RENDER_EXTERNAL_URL}/health`)
            .then(() => console.log("Self-ping OK"))
            .catch((err) => console.error("Self-ping failed:", err.message));
    }, 5 * 60 * 1000);
}