import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Prijava = new Schema({
  kor_ime: {
    type: String,
  },
  status: {
    type: String,
  },
});
