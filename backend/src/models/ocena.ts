import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Ocena = new Schema({
  kor_ime: {
    type: String,
  },
  ocena: {
    type: Number,
  },
});
