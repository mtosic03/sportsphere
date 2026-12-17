import express from "express";
import { SportController } from "../controllers/sport.controller";

const sportRouter = express.Router();

sportRouter.route("/dohvatiSportove").get((req, res) => new SportController().dohvatiSportove(req, res));
sportRouter.route("/dodajSport").post((req, res) => new SportController().dodajSport(req, res));

export default sportRouter;
