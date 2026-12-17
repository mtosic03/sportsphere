import mongoose from "mongoose";
import { Teren } from "./teren";
import { Rezervacija } from "./rezervacija";
import { Komentar } from "./komentar";
import { Reakcija } from "./reakcija";
import { Promocija } from "./promocija";

const Schema = mongoose.Schema;

let Objekat = new Schema({
  naziv: {
    type: String,
  },
  grad: {
    type: String,
  },
  adresa: {
    type: String,
  },
  opis: {
    type: String,
  },
  maticni_broj: {
    type: String,
  },
  cena_po_satu: {
    type: Number,
  },
  radno_od: {
    type: Number,
  },
  radno_do: {
    type: Number,
  },
  broj_kaznenih: {
    type: Number,
  },
  sportovi: [String],
  status: {
    type: String,
  },
  lat: {
    type: Number,
  },
  lng: {
    type: Number,
  },
  galerija: [String],
  tereni: [Teren],
  rezervacije: [Rezervacija],
  komentari: [Komentar],
  reakcije: [Reakcija],
  promocije: [Promocija],
  blokirani: [String],
});

export default mongoose.model("ObjekatModel", Objekat, "objekti");
