const path = require("path");
const express = require("express");
const { engine } = require("express-handlebars");
const session = require("express-session");

const app = express();
const port = 4001;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 1. Cấu hình Session (đặt sau urlencoded/json và trước các routes)
app.use(
  session({
    secret: "bookstore_secret_key",
    resave: false,
    saveUninitialized: false,
  }),
);

// 2. Middleware truyền biến user và cartCount xuống toàn bộ file .hbs
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;

  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  next();
});

app.engine(
  "hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "resources", "views", "layouts"),
    partialsDir: path.join(__dirname, "resources", "views", "partials"),
  }),
);
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "resources", "views"));

// 3. Import và gắn các Routes
const indexRouter = require("./routes/index");
const bookRoutes = require("./routes/bookRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");

app.use("/", indexRouter);
app.use("/books", bookRoutes);
app.use("/admin", adminRoutes);
app.use("/auth", authRoutes);
app.use("/cart", cartRoutes);

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
