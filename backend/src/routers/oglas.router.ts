import express from "express";
import { OglasController } from "../controllers/oglas.controller";

const oglasRouter = express.Router();

oglasRouter.route("/dodajOglas").post((req, res) => new OglasController().dodajOglas(req, res));
oglasRouter.route("/aktivniOglasi").get((req, res) => new OglasController().aktivniOglasi(req, res));
oglasRouter.route("/posaljiZahtev").post((req, res) => new OglasController().posaljiZahtev(req, res));
oglasRouter.route("/odgovoriNaZahtev").post((req, res) => new OglasController().odgovoriNaZahtev(req, res));
oglasRouter.route("/zatvoriOglas").post((req, res) => new OglasController().zatvoriOglas(req, res));

export default oglasRouter;
