import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Oprema = new Schema({
  naziv: {
    type: String,
  },
  sport: {
    type: String,
  },
  cena: {
    type: Number,
  },
  zalihe: {
    type: Number,
  },
  slika: {
    type: String,
  },
});

export default mongoose.model("OpremaModel", Oprema, "oprema");
