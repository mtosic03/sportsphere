import mongoose from "mongoose";
import { Prijava } from "./prijava";

const Schema = mongoose.Schema;

let Oglas = new Schema({
  autor: {
    type: String,
  },
  sport: {
    type: String,
  },
  grad: {
    type: String,
  },
  datum: {
    type: String,
  },
  od: {
    type: Number,
  },
  do: {
    type: Number,
  },
  broj_igraca: {
    type: Number,
  },
  status: {
    type: String,
  },
  prijave: [Prijava],
});

export default mongoose.model("OglasModel", Oglas, "oglasi");
