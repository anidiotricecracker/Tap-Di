const path = require("path");
const express = require("express");
const { engine } = require("express-handlebars");
const session = require("express-session");
const categoryModel = require("./models/categoryModel");

const application = express();
const port = 4001;

application.use(express.urlencoded({ extended: true }));
application.use(express.json());
application.use(express.static(path.join(__dirname, "public")));

// 1. Cấu hình Session
application.use(
  session({
    secret: "bookstore_secret_key",
    resave: false,
    saveUninitialized: false,
  }),
);

// 2. Middleware truyền biến dùng chung xuống toàn bộ file .hbs
application.use(async function (request, response, next) {
  response.locals.user = request.session.user || null;
  response.locals.isAdmin = Boolean(
    request.session.user && request.session.user.role === "admin",
  );

  const cart = request.session.cart || [];
  response.locals.cartCount = cart.reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);

  try {
    response.locals.categories = await categoryModel.getAllCategories();
  } catch (error) {
    response.locals.categories = [];
  }

  next();
});

// 3. Cấu hình Template Engine Handlebars (giữ đuôi .hbs khớp với thư mục views)
application.engine(
  "hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "resources", "views", "layouts"),
    partialsDir: path.join(__dirname, "resources", "views", "partials"),
  }),
);
application.set("view engine", "hbs");
application.set("views", path.join(__dirname, "resources", "views"));

// 4. Import và gắn các Routes
const indexRouter = require("./routes/index");
const bookRoutes = require("./routes/bookRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");

application.use("/", indexRouter);
application.use("/books", bookRoutes);
application.use("/admin", adminRoutes);
application.use("/auth", authRoutes);
application.use("/cart", cartRoutes);
application.use("/orders", orderRoutes);

application.listen(port, function () {
  console.log(`Example application listening at http://localhost:${port}`);
});