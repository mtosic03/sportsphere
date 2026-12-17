import mongoose from "mongoose";
import { Trening } from "./trening";
import { Ocena } from "./ocena";

const Schema = mongoose.Schema;

let Trener = new Schema({
  ime: {
    type: String,
  },
  prezime: {
    type: String,
  },
  objekat: {
    type: String,
  },
  sport: {
    type: String,
  },
  specijalizacija: {
    type: String,
  },
  cena_po_satu: {
    type: Number,
  },
  status: {
    type: String,
  },
  ocene: [Ocena],
  treninzi: [Trening],
});

export default mongoose.model("TrenerModel", Trener, "treneri");
