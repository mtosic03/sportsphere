import * as express from "express";
import bcrypt from "bcryptjs";
import KorisnikModel from "../models/korisnik";

export class KorisnikController {
  login = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;
    let lozinka = req.body.lozinka;

    KorisnikModel.findOne({ kor_ime: kor_ime })
      .then((user) => {
        if (user && user.lozinka) {
          bcrypt.compare(lozinka, user.lozinka).then((isti) => {
            if (isti) {
              res.json(user);
            } else {
              res.json(null);
            }
          });
        } else {
          res.json(null);
        }
      })
      .catch((err) => console.log(err));
  };

  getUser = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    KorisnikModel.findOne({ kor_ime: kor_ime })
      .then((user) => {
        res.json(user);
      })
      .catch((err) => console.log(err));
  };

  registracija = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;
    let lozinka = req.body.lozinka;
    let mejl = req.body.mejl;
    let tip = req.body.tip;

    let regex = /^(?=[A-Za-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*_.,?])[A-Za-z0-9!@#$%^&*_.,?]{8,12}$/;
    if (!regex.test(lozinka)) {
      res.json("Lozinka mora imati 8-12 karaktera, bar jedno veliko slovo, jedan broj i jedan specijalni karakter i mora pocinjati slovom");
      return;
    }

    let sportovi = [];
    if (req.body.sportovi) {
      sportovi = JSON.parse(req.body.sportovi);
    }
    if (sportovi.length > 5) {
      res.json("Moze najvise 5 sportova");
      return;
    }

    KorisnikModel.findOne({ kor_ime: kor_ime }).then((user) => {
      if (user) {
        res.json("Korisnicko ime je zauzeto");
      } else {
        KorisnikModel.findOne({ mejl: mejl }).then((user2) => {
          if (user2) {
            res.json("Mejl je zauzet");
          } else {
            if (tip == "zaposleni") {
              let maticni_broj = req.body.maticni_broj;
              let pib = req.body.pib;
              let naziv_objekta = req.body.naziv_objekta;

              if (!/^[0-9]{8}$/.test(maticni_broj)) {
                res.json("Maticni broj mora imati tacno 8 cifara");
                return;
              }
              if (!/^[1-9][0-9]{8}$/.test(pib)) {
                res.json("PIB mora imati tacno 9 cifara i ne sme pocinjati nulom");
                return;
              }

              KorisnikModel.find({ maticni_broj: maticni_broj, status: { $ne: "odbijen" } }).then((zaposleni) => {
                let greska = "";
                zaposleni.forEach((z) => {
                  if (z.naziv_objekta != naziv_objekta) {
                    greska = "Maticni broj je vec registrovan za drugi objekat";
                  }
                });
                if (zaposleni.length >= 2) {
                  greska = "Objekat vec ima dva zaposlena";
                }
                if (greska != "") {
                  res.json(greska);
                } else {
                  this.sacuvaj(req, res, sportovi);
                }
              });
            } else {
              this.sacuvaj(req, res, sportovi);
            }
          }
        });
      }
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  sacuvaj = (req: express.Request, res: express.Response, sportovi: string[]) => {
    let slika = "uploads/default.png";
    if (req.file) {
      slika = "uploads/" + req.file.filename;
    }

    bcrypt.hash(req.body.lozinka, 10).then((hash) => {
      let korisnik = new KorisnikModel({
        kor_ime: req.body.kor_ime,
        lozinka: hash,
        ime: req.body.ime,
        prezime: req.body.prezime,
        telefon: req.body.telefon,
        mejl: req.body.mejl,
        slika: slika,
        sportovi: sportovi,
        tip: req.body.tip,
        status: "na cekanju",
        naziv_objekta: req.body.naziv_objekta,
        adresa_sedista: req.body.adresa_sedista,
        maticni_broj: req.body.maticni_broj,
        pib: req.body.pib,
      });
      korisnik.save().then(() => {
        res.json("ok");
      }).catch((err) => {
        console.log(err);
        res.json("not ok");
      });
    });
  };

  azurirajProfil = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;
    let sportovi = [];
    if (req.body.sportovi) {
      sportovi = JSON.parse(req.body.sportovi);
    }
    if (sportovi.length > 5) {
      res.json("Moze najvise 5 sportova");
      return;
    }

    KorisnikModel.findOne({ mejl: req.body.mejl, kor_ime: { $ne: kor_ime } }).then((drugi) => {
      if (drugi) {
        res.json("Mejl je zauzet");
      } else {
        KorisnikModel.findOne({ kor_ime: kor_ime }).then((user) => {
          if (user) {
            user.ime = req.body.ime;
            user.prezime = req.body.prezime;
            user.telefon = req.body.telefon;
            user.mejl = req.body.mejl;
            user.sportovi = sportovi;
            if (req.file) {
              user.slika = "uploads/" + req.file.filename;
            }
            user.save().then(() => res.json("ok"));
          } else {
            res.json("not ok");
          }
        });
      }
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  zaboravljenaLozinka = (req: express.Request, res: express.Response) => {
    let unos = req.body.unos;

    KorisnikModel.findOne({ $or: [{ kor_ime: unos }, { mejl: unos }] })
      .then((user) => {
        if (user) {
          let token = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
          user.reset_token = token;
          user.reset_istice = Date.now() + 30 * 60 * 1000;
          user.save().then(() => {
            res.json("http://localhost:4200/reset/" + token);
          });
        } else {
          res.json("nema");
        }
      })
      .catch((err) => console.log(err));
  };

  resetLozinka = (req: express.Request, res: express.Response) => {
    let token = req.body.token;
    let lozinka = req.body.lozinka;

    let regex = /^(?=[A-Za-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*_.,?])[A-Za-z0-9!@#$%^&*_.,?]{8,12}$/;
    if (!regex.test(lozinka)) {
      res.json("Lozinka mora imati 8-12 karaktera, bar jedno veliko slovo, jedan broj i jedan specijalni karakter i mora pocinjati slovom");
      return;
    }

    KorisnikModel.findOne({ reset_token: token }).then((user) => {
      if (user && user.reset_token != "" && user.reset_istice && user.reset_istice > Date.now()) {
        bcrypt.hash(lozinka, 10).then((hash) => {
          user.lozinka = hash;
          user.reset_token = "";
          user.save().then(() => res.json("ok"));
        });
      } else {
        res.json("Link nije vazeci ili je istekao");
      }
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  dohvatiSveKorisnike = (req: express.Request, res: express.Response) => {
    KorisnikModel.find({ tip: { $ne: "administrator" } })
      .then((korisnici) => {
        res.json(korisnici);
      })
      .catch((err) => console.log(err));
  };

  dohvatiZahteve = (req: express.Request, res: express.Response) => {
    KorisnikModel.find({ status: "na cekanju" })
      .then((korisnici) => {
        res.json(korisnici);
      })
      .catch((err) => console.log(err));
  };

  odgovoriNaZahtev = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;
    let odluka = req.body.odluka;

    let status = "odbijen";
    if (odluka == "prihvati") {
      status = "aktivan";
    }

    KorisnikModel.updateOne({ kor_ime: kor_ime }, { $set: { status: status } })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };

  azurirajKorisnika = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    KorisnikModel.updateOne({ kor_ime: kor_ime }, {
      $set: {
        ime: req.body.ime,
        prezime: req.body.prezime,
        telefon: req.body.telefon,
        mejl: req.body.mejl,
        status: req.body.status,
      }
    }).then(() => {
      res.json("ok");
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  obrisiKorisnika = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    KorisnikModel.deleteOne({ kor_ime: kor_ime })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };
}
