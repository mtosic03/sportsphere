import express from "express";
import { TrenerController } from "../controllers/trener.controller";

const trenerRouter = express.Router();

trenerRouter.route("/dohvatiTrenere").post((req, res) => new TrenerController().dohvatiTrenere(req, res));
trenerRouter.route("/zakaziTrening").post((req, res) => new TrenerController().zakaziTrening(req, res));
trenerRouter.route("/mojiTreninzi").post((req, res) => new TrenerController().mojiTreninzi(req, res));
trenerRouter.route("/potvrdiTrening").post((req, res) => new TrenerController().potvrdiTrening(req, res));
trenerRouter.route("/oceniTrenera").post((req, res) => new TrenerController().oceniTrenera(req, res));
trenerRouter.route("/sviTreneri").get((req, res) => new TrenerController().sviTreneri(req, res));
trenerRouter.route("/promeniStatusTrenera").post((req, res) => new TrenerController().promeniStatusTrenera(req, res));

export default trenerRouter;
