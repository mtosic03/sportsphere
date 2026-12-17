import mongoose from "mongoose";
import { Stavka } from "./stavka";

const Schema = mongoose.Schema;

let Porudzbina = new Schema({
  kor_ime: {
    type: String,
  },
  datum: {
    type: String,
  },
  stavke: [Stavka],
  ukupno: {
    type: Number,
  },
  status: {
    type: String,
  },
});

export default mongoose.model("PorudzbinaModel", Porudzbina, "porudzbine");
