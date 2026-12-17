import express from "express";
import { ObjekatController } from "../controllers/objekat.controller";

const objekatRouter = express.Router();

objekatRouter.route("/brojAktivnih").get((req, res) => new ObjekatController().brojAktivnih(req, res));
objekatRouter.route("/topTri").get((req, res) => new ObjekatController().topTri(req, res));
objekatRouter.route("/aktuelnePromocije").get((req, res) => new ObjekatController().aktuelnePromocije(req, res));
objekatRouter.route("/dohvatiGradove").get((req, res) => new ObjekatController().dohvatiGradove(req, res));
objekatRouter.route("/pretraga").post((req, res) => new ObjekatController().pretraga(req, res));
objekatRouter.route("/detalji").post((req, res) => new ObjekatController().detalji(req, res));
objekatRouter.route("/dohvatiZauzece").post((req, res) => new ObjekatController().dohvatiZauzece(req, res));
objekatRouter.route("/dodajRezervaciju").post((req, res) => new ObjekatController().dodajRezervaciju(req, res));
objekatRouter.route("/mojeRezervacije").post((req, res) => new ObjekatController().mojeRezervacije(req, res));
objekatRouter.route("/otkaziRezervaciju").post((req, res) => new ObjekatController().otkaziRezervaciju(req, res));
objekatRouter.route("/rezervacijeZaZaposlenog").post((req, res) => new ObjekatController().rezervacijeZaZaposlenog(req, res));
objekatRouter.route("/potvrdiDolazak").post((req, res) => new ObjekatController().potvrdiDolazak(req, res));
objekatRouter.route("/pomeriTermin").post((req, res) => new ObjekatController().pomeriTermin(req, res));
objekatRouter.route("/dodajObjekat").post((req, res) => new ObjekatController().dodajObjekat(req, res));
objekatRouter.route("/azurirajObjekat").post((req, res) => new ObjekatController().azurirajObjekat(req, res));
objekatRouter.route("/dodajTeren").post((req, res) => new ObjekatController().dodajTeren(req, res));
objekatRouter.route("/objektiZaZaposlenog").post((req, res) => new ObjekatController().objektiZaZaposlenog(req, res));
objekatRouter.route("/objektiNaCekanju").get((req, res) => new ObjekatController().objektiNaCekanju(req, res));
objekatRouter.route("/odgovoriNaObjekat").post((req, res) => new ObjekatController().odgovoriNaObjekat(req, res));
objekatRouter.route("/ostaviKomentar").post((req, res) => new ObjekatController().ostaviKomentar(req, res));
objekatRouter.route("/reaguj").post((req, res) => new ObjekatController().reaguj(req, res));
objekatRouter.route("/dodajPromociju").post((req, res) => new ObjekatController().dodajPromociju(req, res));
objekatRouter.route("/azurirajPromociju").post((req, res) => new ObjekatController().azurirajPromociju(req, res));
objekatRouter.route("/izvestajPopunjenost").post((req, res) => new ObjekatController().izvestajPopunjenost(req, res));
objekatRouter.route("/statistikaPoSportu").post((req, res) => new ObjekatController().statistikaPoSportu(req, res));
objekatRouter.route("/statistikaMesecna").post((req, res) => new ObjekatController().statistikaMesecna(req, res));

export default objekatRouter;
