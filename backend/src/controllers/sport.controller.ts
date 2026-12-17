import * as express from "express";
import SportModel from "../models/sport";

export class SportController {
  dohvatiSportove = (req: express.Request, res: express.Response) => {
    SportModel.find({})
      .then((sportovi) => {
        res.json(sportovi);
      })
      .catch((err) => console.log(err));
  };

  dodajSport = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    SportModel.findOne({ naziv: naziv }).then((postojeci) => {
      if (postojeci) {
        res.json("Sport vec postoji");
        return;
      }
      let sport = new SportModel({ naziv: naziv });
      sport.save().then(() => {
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
}
