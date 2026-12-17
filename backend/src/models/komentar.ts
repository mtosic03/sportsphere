import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Komentar = new Schema({
  kor_ime: {
    type: String,
  },
  tekst: {
    type: String,
  },
  datum: {
    type: String,
  },
});
