import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Teren = new Schema({
  naziv: {
    type: String,
  },
  tip: {
    type: String,
  },
  kapacitet: {
    type: Number,
  },
  sport: {
    type: String,
  },
  opis_opreme: {
    type: String,
  },
});
