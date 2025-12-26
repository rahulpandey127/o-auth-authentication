let express = require("express");
let dotenv = require("dotenv");
let passport = require("passport");
let session = require("express-session");
require("./auth/google");

let app = express();
dotenv.config();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Session Setup middleware
app.use(
  session({
    secret: "mysecret",
    resave: false,
    saveUninitialized: true,
  })
);

//passport middleware
app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.send('<a href="/auth/google">Login with Google</a>');
});

function authCheck(req, res, next) {
  if (!req.isAuthenticated()) return res.redirect("/");
  next();
}

//
app.get("/dashboard", authCheck, (req, res) => {
  //   if (!req.isAuthenticated()) return res.redirect("/");
  console.log(req.user.photos[0]);
  res.send(
    `<h3><img src=${req.user.photos[0].value} alt="image"/>Welcome ${req.user.displayName}</h3><a href="/logout">Logout</a>`
  );
});

app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/",
    successRedirect: "/dashboard",
  })
  //   function (req, res) {
  //     // Successful authentication, redirect home.
  //     res.redirect("/");
  //   }
);

let port = process.env.PORT;

app.listen(port, (err) => {
  if (err) {
    console.log(err);
  } else {
    console.log(`server is running on port ${port}`);
  }
});
