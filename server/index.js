import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import session from "express-session";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { pool } from "./db.js";
import { requireAuth } from "./middlewares/auth.js";
import { validate } from "./middlewares/validate.js";
import { upload } from "./upload.js";
import { sendMail, sendOrderMail, notifyNewBook } from "./mail.js";
import {
  registerSchema,
  loginSchema,
  googleSchema,
  profileSchema,
  passwordSchema,
  notificationsSchema,
  bookSchema,
  orderSchema,
  idParamSchema,
  booksQuerySchema,
} from "./schemas.js";

const app = express();
app.set("trust proxy", 1);
const isProduction = process.env.NODE_ENV === "production";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const port = process.env.PORT || 4000;
const publicUrl = process.env.PUBLIC_URL ?? `http://localhost:${port}/api`;

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use("/api/uploads", express.static("uploads"));

function fileUrl(path) {
  return path ? `${publicUrl}${path}` : null;
}

async function getSafeUser(id) {
  const [users] = await pool.query(
    "SELECT id, name, surname, birthDate, email, address, avatar, notifyOrders, notifyFundraisers, donated, booksGiven FROM users WHERE id = ?",
    [id],
  );
  const user = users[0];
  return user && { ...user, avatar: fileUrl(user.avatar) };
}

async function isBookTaken(bookId) {
  const [taken] = await pool.query(
    "SELECT id FROM orders WHERE bookId = ? AND status <> 'pending'",
    [bookId],
  );
  return taken.length > 0;
}

function toBook(row) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    author: row.author,
    genre: row.genre,
    fundraiser: row.fundraiser,
    price: row.price,
    plot: row.plot,
    image: fileUrl(row.image),
    user: {
      id: row.userId,
      name: row.userName,
      avatar: fileUrl(row.userAvatar),
      donated: row.userDonated,
      booksGiven: row.userBooksGiven,
    },
  };
}

const orderSelect = `
  SELECT o.id, o.userId, o.bookId, o.status,
         b.title AS bookTitle, b.price AS bookPrice, b.image AS bookImage
  FROM orders o
  JOIN books b ON b.id = o.bookId`;

function toOrder(row) {
  return {
    id: row.id,
    userId: row.userId,
    bookId: row.bookId,
    status: row.status,
    book: {
      id: row.bookId,
      title: row.bookTitle,
      price: row.bookPrice,
      image: fileUrl(row.bookImage),
    },
  };
}

app.get("/api/health", async (req, res) => {
  const [rows] = await pool.query("SELECT 1 AS ok");
  res.json({ status: "ok", db: rows[0].ok === 1 });
});

app.post("/api/register", validate(registerSchema), async (req, res) => {
  const { name, surname, birthDate, email, password, address } = req.body;

  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [
    email,
  ]);

  if (existing.length > 0) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO users (name, surname, birthDate, email, passwordHash, address) VALUES (?, ?, ?, ?, ?, ?)",
    [
      name,
      surname ?? null,
      birthDate ?? null,
      email,
      passwordHash,
      address ?? null,
    ],
  );

  sendMail(
    email,
    "Ласкаво просимо до Book Exchange",
    `Привіт, ${name}! Дякуємо за реєстрацію. Тепер ви можете обмінювати книги заради благодійності.`,
  );

  res.status(201).json({ ok: true });
});

app.post("/api/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const [users] = await pool.query(
    "SELECT id, passwordHash FROM users WHERE email = ?",
    [email],
  );
  const user = users[0];

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  req.session.userId = user.id;
  res.json(await getSafeUser(user.id));
});

app.post("/api/auth/google", validate(googleSchema), async (req, res) => {
  const { accessToken } = req.body;

  let info;
  try {
    const tokenInfo = await googleClient.getTokenInfo(accessToken);
    if (tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) {
      throw new Error("Wrong audience");
    }

    const response = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!response.ok) throw new Error("Userinfo failed");
    info = await response.json();
  } catch {
    return res.status(401).json({ message: "Invalid Google token" });
  }

  if (!info.email || !info.email_verified) {
    return res.status(401).json({ message: "Google email is not verified" });
  }

  const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [
    info.email,
  ]);

  let userId;

  if (users.length > 0) {
    userId = users[0].id;
  } else {
    const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10);
    const name = info.given_name || info.name || "User";

    const [result] = await pool.query(
      "INSERT INTO users (name, surname, email, passwordHash) VALUES (?, ?, ?, ?)",
      [name, info.family_name ?? null, info.email, passwordHash],
    );
    userId = result.insertId;

    sendMail(
      info.email,
      "Ласкаво просимо до Book Exchange",
      `Привіт, ${name}! Дякуємо за реєстрацію. Тепер ви можете обмінювати книги заради благодійності.`,
    );
  }

  req.session.userId = userId;
  res.json(await getSafeUser(userId));
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get("/api/me", requireAuth, async (req, res) => {
  res.json(await getSafeUser(req.session.userId));
});

app.patch("/api/me", requireAuth, validate(profileSchema), async (req, res) => {
  const { name, surname, birthDate, email, address } = req.body;

  const [existing] = await pool.query(
    "SELECT id FROM users WHERE email = ? AND id <> ?",
    [email, req.session.userId],
  );

  if (existing.length > 0) {
    return res.status(409).json({ message: "Email already exists" });
  }

  await pool.query(
    "UPDATE users SET name = ?, surname = ?, birthDate = ?, email = ?, address = ? WHERE id = ?",
    [
      name,
      surname ?? null,
      birthDate ?? null,
      email,
      address ?? null,
      req.session.userId,
    ],
  );

  res.json(await getSafeUser(req.session.userId));
});

app.patch(
  "/api/me/password",
  requireAuth,
  validate(passwordSchema),
  async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const [users] = await pool.query(
      "SELECT passwordHash FROM users WHERE id = ?",
      [req.session.userId],
    );

    const isValid = await bcrypt.compare(
      currentPassword,
      users[0].passwordHash,
    );

    if (!isValid) {
      return res.status(403).json({ message: "Wrong current password" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await pool.query("UPDATE users SET passwordHash = ? WHERE id = ?", [
      passwordHash,
      req.session.userId,
    ]);

    res.json({ ok: true });
  },
);

app.patch(
  "/api/me/notifications",
  requireAuth,
  validate(notificationsSchema),
  async (req, res) => {
    const { notifyOrders, notifyFundraisers } = req.body;

    await pool.query(
      "UPDATE users SET notifyOrders = ?, notifyFundraisers = ? WHERE id = ?",
      [notifyOrders ? 1 : 0, notifyFundraisers ? 1 : 0, req.session.userId],
    );

    res.json(await getSafeUser(req.session.userId));
  },
);

app.post(
  "/api/me/avatar",
  requireAuth,
  upload.single("avatar"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    await pool.query("UPDATE users SET avatar = ? WHERE id = ?", [
      `/uploads/${req.file.filename}`,
      req.session.userId,
    ]);

    res.json(await getSafeUser(req.session.userId));
  },
);

const listColumns = "id, title, author, genre, fundraiser, price, image";

app.get("/api/books", validate(booksQuerySchema, "query"), async (req, res) => {
  const { userId } = req.query;

  const [books] = userId
    ? await pool.query(`SELECT ${listColumns} FROM books WHERE userId = ?`, [
        userId,
      ])
    : await pool.query(`SELECT ${listColumns} FROM books`);

  res.json(books.map((book) => ({ ...book, image: fileUrl(book.image) })));
});

app.get(
  "/api/books/:id",
  validate(idParamSchema, "params"),
  async (req, res) => {
    const [rows] = await pool.query(
      `SELECT b.id, b.userId, b.title, b.author, b.genre, b.fundraiser,
              b.price, b.plot, b.image,
              u.name AS userName, u.avatar AS userAvatar,
              u.donated AS userDonated, u.booksGiven AS userBooksGiven
       FROM books b
       JOIN users u ON u.id = b.userId
       WHERE b.id = ?`,
      [req.params.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(toBook(rows[0]));
  },
);

app.post(
  "/api/books",
  requireAuth,
  upload.single("image"),
  validate(bookSchema),
  async (req, res) => {
    const { title, author, genre, fundraiser, price, plot } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      "INSERT INTO books (title, author, genre, fundraiser, price, plot, image, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        title,
        author,
        genre,
        fundraiser,
        price,
        plot ?? null,
        image,
        req.session.userId,
      ],
    );

    notifyNewBook(result.insertId);

    res.status(201).json({ id: result.insertId });
  },
);

app.patch(
  "/api/books/:id",
  requireAuth,
  upload.single("image"),
  validate(idParamSchema, "params"),
  validate(bookSchema),
  async (req, res) => {
    const [books] = await pool.query(
      "SELECT id, userId, image FROM books WHERE id = ?",
      [req.params.id],
    );

    if (books.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = books[0];

    if (book.userId !== req.session.userId) {
      return res
        .status(403)
        .json({ message: "You can edit only your own books" });
    }

    if (await isBookTaken(book.id)) {
      return res.status(409).json({ message: "Book is already ordered" });
    }

    const { title, author, genre, fundraiser, price, plot } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : book.image;

    await pool.query(
      "UPDATE books SET title = ?, author = ?, genre = ?, fundraiser = ?, price = ?, plot = ?, image = ? WHERE id = ?",
      [title, author, genre, fundraiser, price, plot ?? null, image, book.id],
    );

    res.json({ id: book.id });
  },
);

app.get("/api/orders", requireAuth, async (req, res) => {
  const [rows] = await pool.query(`${orderSelect} WHERE o.userId = ?`, [
    req.session.userId,
  ]);

  res.json(rows.map(toOrder));
});

app.get(
  "/api/orders/:id",
  requireAuth,
  validate(idParamSchema, "params"),
  async (req, res) => {
    const [rows] = await pool.query(
      `${orderSelect} WHERE o.id = ? AND o.userId = ?`,
      [req.params.id, req.session.userId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(toOrder(rows[0]));
  },
);

app.post(
  "/api/orders",
  requireAuth,
  validate(orderSchema),
  async (req, res) => {
    const { bookId } = req.body;

    const [books] = await pool.query("SELECT userId FROM books WHERE id = ?", [
      bookId,
    ]);

    if (books.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    if (books[0].userId === req.session.userId) {
      return res
        .status(403)
        .json({ message: "You cannot order your own book" });
    }

    if (await isBookTaken(bookId)) {
      return res.status(409).json({ message: "Book already ordered" });
    }

    const [pending] = await pool.query(
      "SELECT id, userId, bookId, status FROM orders WHERE bookId = ? AND userId = ? AND status = 'pending'",
      [bookId, req.session.userId],
    );

    if (pending.length > 0) {
      return res.json(pending[0]);
    }

    const [result] = await pool.query(
      "INSERT INTO orders (userId, bookId, status) VALUES (?, ?, 'pending')",
      [req.session.userId, bookId],
    );

    sendOrderMail(result.insertId, "created");

    res.status(201).json({
      id: result.insertId,
      userId: req.session.userId,
      bookId,
      status: "pending",
    });
  },
);

app.post(
  "/api/orders/:id/pay",
  requireAuth,
  validate(idParamSchema, "params"),
  async (req, res) => {
    const [orders] = await pool.query(
      "SELECT id, bookId, status FROM orders WHERE id = ? AND userId = ?",
      [req.params.id, req.session.userId],
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orders[0];

    if (order.status !== "pending") {
      return res.status(409).json({ message: "Order is not pending" });
    }

    if (await isBookTaken(order.bookId)) {
      return res.status(409).json({ message: "Book already ordered" });
    }

    await pool.query("UPDATE orders SET status = 'active' WHERE id = ?", [
      order.id,
    ]);

    sendOrderMail(order.id, "paid");

    res.json({ ok: true });
  },
);

app.delete(
  "/api/orders/:id",
  requireAuth,
  validate(idParamSchema, "params"),
  async (req, res) => {
    const [result] = await pool.query(
      "DELETE FROM orders WHERE id = ? AND userId = ? AND status = 'pending'",
      [req.params.id, req.session.userId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ ok: true });
  },
);

app.use((error, req, res, next) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "File is too large" });
  }

  console.error(error);
  res.status(500).json({ message: "Server error" });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
