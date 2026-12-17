import express from "express";
import multer from "multer";
import { KorisnikController } from "../controllers/korisnik.controller";
const korisnikRouter = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage: storage });

korisnikRouter
  .route("/login")
  .post((req, res) => new KorisnikController().login(req, res));

korisnikRouter
  .route("/getUser")
  .post((req, res) => new KorisnikController().getUser(req, res));

korisnikRouter.route("/registracija").post(upload.single("slika"), (req, res) => new KorisnikController().registracija(req, res));
korisnikRouter.route("/azurirajProfil").post(upload.single("slika"), (req, res) => new KorisnikController().azurirajProfil(req, res));
korisnikRouter.route("/zaboravljenaLozinka").post((req, res) => new KorisnikController().zaboravljenaLozinka(req, res));
korisnikRouter.route("/resetLozinka").post((req, res) => new KorisnikController().resetLozinka(req, res));
korisnikRouter.route("/dohvatiSveKorisnike").get((req, res) => new KorisnikController().dohvatiSveKorisnike(req, res));
korisnikRouter.route("/dohvatiZahteve").get((req, res) => new KorisnikController().dohvatiZahteve(req, res));
korisnikRouter.route("/odgovoriNaZahtev").post((req, res) => new KorisnikController().odgovoriNaZahtev(req, res));
korisnikRouter.route("/azurirajKorisnika").post((req, res) => new KorisnikController().azurirajKorisnika(req, res));
korisnikRouter.route("/obrisiKorisnika").post((req, res) => new KorisnikController().obrisiKorisnika(req, res));

export default korisnikRouter;
