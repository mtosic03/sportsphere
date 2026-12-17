import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Reakcija = new Schema({
  kor_ime: {
    type: String,
  },
  tip: {
    type: String,
  },
});
