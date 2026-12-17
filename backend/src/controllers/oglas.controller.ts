import * as express from "express";
import OglasModel from "../models/oglas";

export class OglasController {
  dodajOglas = (req: express.Request, res: express.Response) => {
    let oglas = new OglasModel({
      autor: req.body.autor,
      sport: req.body.sport,
      grad: req.body.grad,
      datum: req.body.datum,
      od: req.body.od,
      do: req.body.do,
      broj_igraca: req.body.broj_igraca,
      status: "aktivan",
    });
    oglas.save().then(() => {
      res.json("ok");
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  aktivniOglasi = (req: express.Request, res: express.Response) => {
    OglasModel.find({ status: "aktivan" })
      .then((oglasi) => {
        res.json(oglasi);
      })
      .catch((err) => console.log(err));
  };

  posaljiZahtev = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let kor_ime = req.body.kor_ime;

    OglasModel.findById(id).then((oglas) => {
      if (!oglas || oglas.status != "aktivan") {
        res.json("Oglas nije aktivan");
        return;
      }
      if (oglas.autor == kor_ime) {
        res.json("Ne mozete se prijaviti na svoj oglas");
        return;
      }
      let vecPostoji = false;
      oglas.prijave.forEach((p) => {
        if (p.kor_ime == kor_ime) {
          vecPostoji = true;
        }
      });
      if (vecPostoji) {
        res.json("Vec ste poslali zahtev za ovaj oglas");
        return;
      }
      oglas.prijave.push({ kor_ime: kor_ime, status: "na cekanju" });
      oglas.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  odgovoriNaZahtev = (req: express.Request, res: express.Response) => {
    let id = req.body.id;
    let kor_ime = req.body.kor_ime;
    let odluka = req.body.odluka;

    OglasModel.findById(id).then((oglas) => {
      if (!oglas) {
        res.json("not ok");
        return;
      }
      oglas.prijave.forEach((p) => {
        if (p.kor_ime == kor_ime && p.status == "na cekanju") {
          if (odluka == "prihvati") {
            p.status = "prihvacena";
          } else {
            p.status = "odbijena";
          }
        }
      });
      let prihvacene = 0;
      oglas.prijave.forEach((p) => {
        if (p.status == "prihvacena") {
          prihvacene++;
        }
      });
      if (oglas.broj_igraca != null && prihvacene >= oglas.broj_igraca) {
        oglas.status = "zatvoren";
      }
      oglas.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  zatvoriOglas = (req: express.Request, res: express.Response) => {
    let id = req.body.id;

    OglasModel.updateOne({ _id: id }, { $set: { status: "zatvoren" } })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };
}
