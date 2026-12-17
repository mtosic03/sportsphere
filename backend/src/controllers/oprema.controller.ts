import * as express from "express";
import OpremaModel from "../models/oprema";
import PorudzbinaModel from "../models/porudzbina";

export class OpremaController {
  danasnjiDatum = () => {
    let d = new Date();
    let mesec = "" + (d.getMonth() + 1);
    if (d.getMonth() + 1 < 10) {
      mesec = "0" + (d.getMonth() + 1);
    }
    let dan = "" + d.getDate();
    if (d.getDate() < 10) {
      dan = "0" + d.getDate();
    }
    return d.getFullYear() + "-" + mesec + "-" + dan;
  };

  katalog = (req: express.Request, res: express.Response) => {
    OpremaModel.find({})
      .then((oprema) => {
        res.json(oprema);
      })
      .catch((err) => console.log(err));
  };

  dodajOpremu = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    OpremaModel.findOne({ naziv: naziv }).then((postojeca) => {
      if (postojeca) {
        res.json("Oprema sa tim nazivom vec postoji");
        return;
      }
      let slika = "uploads/oprema_default.jpg";
      if (req.file) {
        slika = "uploads/" + req.file.filename;
      }
      let oprema = new OpremaModel({
        naziv: naziv,
        sport: req.body.sport,
        cena: req.body.cena,
        zalihe: req.body.zalihe,
        slika: slika,
      });
      oprema.save().then(() => {
        res.json("ok");
      }).catch((err) => {
        console.log(err);
        res.json("not ok");
      });
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  azurirajOpremu = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    OpremaModel.updateOne({ naziv: naziv }, {
      $set: {
        cena: req.body.cena,
        zalihe: req.body.zalihe,
      }
    }).then(() => {
      res.json("ok");
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  naruci = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;
    let stavke = req.body.stavke;

    if (!stavke || stavke.length == 0) {
      res.json("Korpa je prazna");
      return;
    }

    OpremaModel.find({}).then((oprema) => {
      let greska = "";
      let ukupno = 0;
      stavke.forEach((s: any) => {
        let artikal = oprema.find((o) => o.naziv == s.naziv);
        if (!artikal || artikal.zalihe == null || artikal.zalihe < s.kolicina) {
          greska = "Nema dovoljno na zalihama: " + s.naziv;
        } else {
          ukupno += s.kolicina * s.cena;
        }
      });
      if (greska != "") {
        res.json(greska);
        return;
      }
      stavke.forEach((s: any) => {
        let artikal = oprema.find((o) => o.naziv == s.naziv);
        if (artikal && artikal.zalihe != null) {
          artikal.zalihe -= s.kolicina;
          artikal.save();
        }
      });
      let porudzbina = new PorudzbinaModel({
        kor_ime: kor_ime,
        datum: this.danasnjiDatum(),
        stavke: stavke,
        ukupno: ukupno,
        status: "naruceno",
      });
      porudzbina.save().then(() => {
        res.json("ok");
      }).catch((err) => {
        console.log(err);
        res.json("not ok");
      });
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  mojePorudzbine = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    PorudzbinaModel.find({ kor_ime: kor_ime })
      .then((porudzbine) => {
        res.json(porudzbine);
      })
      .catch((err) => console.log(err));
  };

  svePorudzbine = (req: express.Request, res: express.Response) => {
    PorudzbinaModel.find({})
      .then((porudzbine) => {
        res.json(porudzbine);
      })
      .catch((err) => console.log(err));
  };

  promeniStatusPorudzbine = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let status = req.body.status;

    PorudzbinaModel.findById(id).then((porudzbina) => {
      if (!porudzbina) {
        res.json("not ok");
        return;
      }
      if (porudzbina.status == "preuzeto" || porudzbina.status == "otkazano") {
        res.json("Porudzbina je vec zavrsena");
        return;
      }
      porudzbina.status = status;
      if (status == "otkazano") {
        OpremaModel.find({}).then((oprema) => {
          porudzbina.stavke.forEach((s) => {
            let artikal = oprema.find((o) => o.naziv == s.naziv);
            if (artikal && artikal.zalihe != null && s.kolicina != null) {
              artikal.zalihe += s.kolicina;
              artikal.save();
            }
          });
          porudzbina.save().then(() => res.json("ok"));
        });
      } else {
        porudzbina.save().then(() => res.json("ok"));
      }
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  ukupnaPotrosnja = (req: express.Request, res: express.Response) => {
    PorudzbinaModel.find({}).then((porudzbine) => {
      let ukupno = 0;
      porudzbine.forEach((p) => {
        if (p.status != "otkazano" && p.ukupno != null) {
          ukupno += p.ukupno;
        }
      });
      res.json(ukupno);
    }).catch((err) => console.log(err));
  };

  prometZaMesec = (req: express.Request, res: express.Response) => {
    let mesec = req.body.mesec;
    let godina = req.body.godina;

    let mesecStr = "" + mesec;
    if (mesec < 10) {
      mesecStr = "0" + mesec;
    }
    let prefiks = godina + "-" + mesecStr;

    PorudzbinaModel.find({}).then((porudzbine) => {
      let mapa: any = {};
      let ukupno = 0;
      porudzbine.forEach((p) => {
        if (p.datum != null && p.datum.startsWith(prefiks) && p.status != "otkazano") {
          p.stavke.forEach((s) => {
            if (s.naziv != null && s.kolicina != null && s.cena != null) {
              if (mapa[s.naziv] == null) {
                mapa[s.naziv] = { naziv: s.naziv, kolicina: 0, ukupno: 0 };
              }
              mapa[s.naziv].kolicina += s.kolicina;
              mapa[s.naziv].ukupno += s.kolicina * s.cena;
              ukupno += s.kolicina * s.cena;
            }
          });
        }
      });
      let stavke: any[] = [];
      for (let naziv in mapa) {
        stavke.push(mapa[naziv]);
      }
      res.json({ stavke: stavke, ukupno: ukupno });
    }).catch((err) => console.log(err));
  };
}
