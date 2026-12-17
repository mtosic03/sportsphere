import express from "express";
import multer from "multer";
import { OpremaController } from "../controllers/oprema.controller";

const opremaRouter = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage: storage });

opremaRouter.route("/katalog").get((req, res) => new OpremaController().katalog(req, res));
opremaRouter.route("/dodajOpremu").post(upload.single("slika"), (req, res) => new OpremaController().dodajOpremu(req, res));
opremaRouter.route("/azurirajOpremu").post((req, res) => new OpremaController().azurirajOpremu(req, res));
opremaRouter.route("/naruci").post((req, res) => new OpremaController().naruci(req, res));
opremaRouter.route("/mojePorudzbine").post((req, res) => new OpremaController().mojePorudzbine(req, res));
opremaRouter.route("/svePorudzbine").get((req, res) => new OpremaController().svePorudzbine(req, res));
opremaRouter.route("/promeniStatusPorudzbine").post((req, res) => new OpremaController().promeniStatusPorudzbine(req, res));
opremaRouter.route("/ukupnaPotrosnja").get((req, res) => new OpremaController().ukupnaPotrosnja(req, res));
opremaRouter.route("/prometZaMesec").post((req, res) => new OpremaController().prometZaMesec(req, res));

export default opremaRouter;
