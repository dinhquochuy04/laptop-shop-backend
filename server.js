require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const ketNoiDB = require('./config/ket_noi_db');
const { khongTimThay, xuLyLoi } = require('./middleware/xu_ly_loi');

const authRouter = require('./routes/auth_router');
const userRouter = require('./routes/user_router');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({ success: true, message: 'API website ban laptop dang chay' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);

app.use(khongTimThay);
app.use(xuLyLoi);

const PORT = process.env.PORT || 5000;
ketNoiDB().then(() => {
  app.listen(PORT, () => console.log(`Server chay tai http://localhost:${PORT}`));
});