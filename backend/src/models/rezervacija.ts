import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Rezervacija = new Schema({
  kor_ime: {
    type: String,
  },
  teren: {
    type: String,
  },
  sport: {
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
  status: {
    type: String,
  },
});
