import mongoose from "mongoose";

const Schema = mongoose.Schema;

export const Promocija = new Schema({
  naziv: {
    type: String,
  },
  od: {
    type: String,
  },
  do: {
    type: String,
  },
  procenat: {
    type: Number,
  },
  fiksno: {
    type: Number,
  },
  sport: {
    type: String,
  },
});
