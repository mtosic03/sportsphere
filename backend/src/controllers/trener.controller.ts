import * as express from "express";
import TrenerModel from "../models/trener";
import ObjekatModel from "../models/objekat";

export class TrenerController {
  vremePocetka = (datum: string, od: number) => {
    let sat = "" + od;
    if (od < 10) {
      sat = "0" + od;
    }
    return new Date(datum + "T" + sat + ":00:00");
  };

  dohvatiTrenere = (req: express.Request, res: express.Response) => {
    let objekat = req.body.objekat;
    let sport = req.body.sport;

    TrenerModel.find({ status: "aktivan" }).then((treneri) => {
      let rezultat: any[] = [];
      treneri.forEach((trener) => {
        if (objekat && trener.objekat != objekat) {
          return;
        }
        if (sport && trener.sport != sport) {
          return;
        }
        let prosecna = 0;
        if (trener.ocene.length > 0) {
          let suma = 0;
          trener.ocene.forEach((o) => {
            if (o.ocena != null) {
              suma += o.ocena;
            }
          });
          prosecna = Math.round((suma / trener.ocene.length) * 10) / 10;
        }
        rezultat.push({
          _id: trener._id,
          ime: trener.ime,
          prezime: trener.prezime,
          objekat: trener.objekat,
          sport: trener.sport,
          specijalizacija: trener.specijalizacija,
          cena_po_satu: trener.cena_po_satu,
          prosecna_ocena: prosecna,
        });
      });
      res.json(rezultat);
    }).catch((err) => console.log(err));
  };

  zakaziTrening = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let kor_ime = req.body.kor_ime;
    let teren = req.body.teren;
    let datum = req.body.datum;
    let od = req.body.od;
    let do1 = req.body.do;

    if (!Number.isInteger(od) || !Number.isInteger(do1) || od >= do1) {
      res.json("Termin nije ispravan, treninzi pocinju na pun sat i traju najmanje 1 sat");
      return;
    }
    if (this.vremePocetka(datum, od) <= new Date()) {
      res.json("Termin mora biti u buducnosti");
      return;
    }

    TrenerModel.findById(id).then((trener) => {
      if (!trener) {
        res.json("not ok");
        return;
      }
      let zauzetTrener = false;
      trener.treninzi.forEach((t) => {
        if (t.datum == datum && t.status != "otkazan" && t.od != null && t.do != null && od < t.do && t.od < do1) {
          zauzetTrener = true;
        }
      });
      if (zauzetTrener) {
        res.json("Trener je zauzet u tom terminu");
        return;
      }
      ObjekatModel.findOne({ naziv: trener.objekat }).then((objekat) => {
        if (!objekat) {
          res.json("not ok");
          return;
        }
        if (objekat.blokirani.includes(kor_ime)) {
          res.json("Blokirani ste u ovom objektu zbog nedolazaka");
          return;
        }
        if (objekat.radno_od == null || objekat.radno_do == null || od < objekat.radno_od || do1 > objekat.radno_do) {
          res.json("Termin nije u okviru radnog vremena objekta");
          return;
        }
        let zauzetTeren = false;
        objekat.rezervacije.forEach((r) => {
          if (r.teren == teren && r.datum == datum && r.status != "otkazana" && r.od != null && r.do != null && od < r.do && r.od < do1) {
            zauzetTeren = true;
          }
        });
        TrenerModel.find({ objekat: trener.objekat }).then((sviTreneri) => {
          sviTreneri.forEach((drugi) => {
            drugi.treninzi.forEach((t) => {
              if (t.teren == teren && t.datum == datum && t.status != "otkazan" && t.od != null && t.do != null && od < t.do && t.od < do1) {
                zauzetTeren = true;
              }
            });
          });
          if (zauzetTeren) {
            res.json("Teren je zauzet u tom terminu");
            return;
          }
          trener.treninzi.push({ kor_ime: kor_ime, teren: teren, datum: datum, od: od, do: do1, status: "zakazan" });
          trener.save().then(() => res.json("ok"));
        });
      });
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  mojiTreninzi = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    TrenerModel.find({}).then((treneri) => {
      let rezultat: any[] = [];
      treneri.forEach((trener) => {
        trener.treninzi.forEach((t) => {
          if (t.kor_ime == kor_ime) {
            rezultat.push({
              trener_id: trener._id,
              trener: trener.ime + " " + trener.prezime,
              objekat: trener.objekat,
              sport: trener.sport,
              teren: t.teren,
              datum: t.datum,
              od: t.od,
              do: t.do,
              status: t.status,
            });
          }
        });
      });
      res.json(rezultat);
    }).catch((err) => console.log(err));
  };

  potvrdiTrening = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let kor_ime = req.body.kor_ime;
    let datum = req.body.datum;
    let od = req.body.od;
    let odluka = req.body.odluka;

    TrenerModel.findById(id).then((trener) => {
      if (!trener) {
        res.json("not ok");
        return;
      }
      trener.treninzi.forEach((t) => {
        if (t.kor_ime == kor_ime && t.datum == datum && t.od == od && t.status == "zakazan") {
          if (odluka == "dosao") {
            t.status = "odrzan";
          } else {
            t.status = "nedolazak";
          }
        }
      });
      trener.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  oceniTrenera = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let kor_ime = req.body.kor_ime;
    let ocena = req.body.ocena;

    if (ocena < 1 || ocena > 5) {
      res.json("Ocena mora biti izmedju 1 i 5");
      return;
    }

    TrenerModel.findById(id).then((trener) => {
      if (!trener) {
        res.json("not ok");
        return;
      }
      let odrzani = 0;
      trener.treninzi.forEach((t) => {
        if (t.kor_ime == kor_ime && t.status == "odrzan") {
          odrzani++;
        }
      });
      let mojeOcene = 0;
      trener.ocene.forEach((o) => {
        if (o.kor_ime == kor_ime) {
          mojeOcene++;
        }
      });
      if (odrzani == 0) {
        res.json("Trenera mozete oceniti samo posle odrzanog treninga");
        return;
      }
      if (mojeOcene + 1 > odrzani) {
        res.json("Broj ocena ne moze biti veci od broja odrzanih treninga");
        return;
      }
      trener.ocene.push({ kor_ime: kor_ime, ocena: ocena });
      trener.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  sviTreneri = (req: express.Request, res: express.Response) => {
    TrenerModel.find({})
      .then((treneri) => {
        res.json(treneri);
      })
      .catch((err) => console.log(err));
  };

  promeniStatusTrenera = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let status = req.body.status;

    TrenerModel.updateOne({ _id: id }, { $set: { status: status } })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };
}
