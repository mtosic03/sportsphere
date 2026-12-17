import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import korisnikRouter from "./routers/korisnik.router"
import objekatRouter from './routers/objekat.router';
import trenerRouter from './routers/trener.router';
import opremaRouter from './routers/oprema.router';
import oglasRouter from './routers/oglas.router';
import sportRouter from './routers/sport.router';

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

mongoose.connect("mongodb://127.0.0.1:27017/test");
const connection = mongoose.connection;
connection.once("open", () => {
  console.log("db connection ok");
});

const router = express.Router();
router.use("/users", korisnikRouter);
router.use("/objekti", objekatRouter);
router.use("/treneri", trenerRouter);
router.use("/oprema", opremaRouter);
router.use("/oglasi", oglasRouter);
router.use("/sportovi", sportRouter);

app.use("/", router);
app.listen(4000, ()=>console.log("Express running on port 4000!"))
