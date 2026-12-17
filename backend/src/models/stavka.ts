import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Stavka = new Schema({
  naziv: {
    type: String,
  },
  kolicina: {
    type: Number,
  },
  cena: {
    type: Number,
  },
});
