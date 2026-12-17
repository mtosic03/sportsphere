import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Korisnik = new Schema({
  kor_ime: {
    type: String,
  },
  lozinka: {
    type: String,
  },
  ime: {
    type: String,
  },
  prezime: {
    type: String,
  },
  telefon: {
    type: String,
  },
  mejl: {
    type: String,
  },
  slika: {
    type: String,
  },
  sportovi: [String],
  tip: {
    type: String,
  },
  status: {
    type: String,
  },
  naziv_objekta: {
    type: String,
  },
  adresa_sedista: {
    type: String,
  },
  maticni_broj: {
    type: String,
  },
  pib: {
    type: String,
  },
  reset_token: {
    type: String,
  },
  reset_istice: {
    type: Number,
  },
});

export default mongoose.model("KorisnikModel", Korisnik, "korisnici");
