const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();
const PORT = 3000;

// Kết nối MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root", // sửa user nếu bạn khác
  password: "", // sửa password nếu bạn có mật khẩu
  database: "user_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Không thể kết nối đến database:", err);
    process.exit(1); // Dừng server nếu không thể kết nối đến database
  }
  console.log("✅ Kết nối database thành công!");
});

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("img")); // Cung cấp các file tĩnh từ thư mục 'img'
// Cho phép truy cập các file tĩnh (CSS, JS, ảnh) trong thư mục hiện tại
app.use(express.static(__dirname)); // Dòng quan trọng

// Route cho trang chủ (index_login.html)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index_login.html")); // Đảm bảo file index_login.html có trong thư mục gốc của bạn
});

// Cung cấp file index_login.html
app.get("/index_login.html", (req, res) => {
  res.sendFile(path.join(__dirname, "index_login.html"));
});

// Cung cấp file register.html
app.get("/register.html", (req, res) => {
  res.sendFile(path.join(__dirname, "register.html"));
});

// Đăng ký
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  // Kiểm tra xem username đã tồn tại chưa
  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) {
        return res.status(500).send("❌ Lỗi server khi kiểm tra username!");
      }
      if (results.length > 0) {
        return res.status(400).send("❌ Username đã tồn tại!");
      }

      // Mã hóa mật khẩu trước khi lưu vào database
      const hashedPassword = await bcrypt.hash(password, 10);

      // Thêm người dùng vào database
      db.query(
        "INSERT INTO users (username, password) VALUES (?, ?)",
        [username, hashedPassword],
        (err, results) => {
          if (err) {
            return res.status(500).send("❌ Lỗi server khi lưu tài khoản!");
          }
          res.send("✅ Đăng ký thành công!");
        }
      );
    }
  );
});

// Đăng nhập
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) return res.status(500).send("❌ Lỗi server!");
      if (results.length === 0)
        return res.status(400).send("❌ Sai username hoặc password!");

      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (isMatch) {
        res.send("✅ Đăng nhập thành công!");
      } else {
        res.status(400).send("❌ Sai username hoặc password!");
      }
    }
  );
});

// Server chạy
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
