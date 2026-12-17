import * as express from "express";
import ObjekatModel from "../models/objekat";
import TrenerModel from "../models/trener";

export class ObjekatController {
  vremePocetka = (datum: string, od: number) => {
    let sat = "" + od;
    if (od < 10) {
      sat = "0" + od;
    }
    return new Date(datum + "T" + sat + ":00:00");
  };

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

  brojAktivnih = (req: express.Request, res: express.Response) => {
    ObjekatModel.find({ status: "aktivan" })
      .then((objekti) => {
        res.json(objekti.length);
      })
      .catch((err) => console.log(err));
  };

  topTri = (req: express.Request, res: express.Response) => {
    ObjekatModel.find({ status: "aktivan" })
      .then((objekti) => {
        let rezultat: any[] = [];
        objekti.forEach((objekat) => {
          let lajkovi = 0;
          let dislajkovi = 0;
          objekat.reakcije.forEach((r) => {
            if (r.tip == "lajk") {
              lajkovi++;
            } else {
              dislajkovi++;
            }
          });
          rezultat.push({ naziv: objekat.naziv, grad: objekat.grad, lajkovi: lajkovi, dislajkovi: dislajkovi });
        });
        rezultat.sort((a, b) => b.lajkovi - a.lajkovi);
        res.json(rezultat.slice(0, 3));
      })
      .catch((err) => console.log(err));
  };

  aktuelnePromocije = (req: express.Request, res: express.Response) => {
    let danas = this.danasnjiDatum();
    ObjekatModel.find({ status: "aktivan" })
      .then((objekti) => {
        let rezultat: any[] = [];
        objekti.forEach((objekat) => {
          objekat.promocije.forEach((p) => {
            if (p.od != null && p.do != null && p.od <= danas && danas <= p.do) {
              rezultat.push({ naziv: p.naziv, objekat: objekat.naziv, od: p.od, do: p.do, procenat: p.procenat, fiksno: p.fiksno, sport: p.sport });
            }
          });
        });
        res.json(rezultat.slice(0, 3));
      })
      .catch((err) => console.log(err));
  };

  dohvatiGradove = (req: express.Request, res: express.Response) => {
    ObjekatModel.find({ status: "aktivan" })
      .then((objekti) => {
        let gradovi: string[] = [];
        objekti.forEach((objekat) => {
          if (objekat.grad != null && !gradovi.includes(objekat.grad)) {
            gradovi.push(objekat.grad);
          }
        });
        res.json(gradovi);
      })
      .catch((err) => console.log(err));
  };

  pretraga = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let gradovi = req.body.gradovi;
    let sport = req.body.sport;
    let tip_terena = req.body.tip_terena;
    let samo_danas = req.body.samo_danas;
    let danas = this.danasnjiDatum();
    let sada = new Date();

    ObjekatModel.find({ status: "aktivan" }).then((objekti) => {
      TrenerModel.find({}).then((treneri) => {
        let rezultat: any[] = [];
        objekti.forEach((objekat) => {
          if (naziv && objekat.naziv != null && !objekat.naziv.toLowerCase().includes(naziv.toLowerCase())) {
            return;
          }
          if (gradovi && gradovi.length > 0 && !gradovi.includes(objekat.grad)) {
            return;
          }
          if (sport && !objekat.sportovi.includes(sport)) {
            return;
          }
          if (tip_terena) {
            let ima = false;
            objekat.tereni.forEach((teren) => {
              if (tip_terena == "otvoreni" && teren.tip == "otvoreni") {
                ima = true;
              }
              if (tip_terena == "zatvoreni" && (teren.tip == "zatvoreni" || teren.tip == "dvorana")) {
                ima = true;
              }
            });
            if (!ima) {
              return;
            }
          }
          if (samo_danas == true) {
            let slobodan = false;
            if (objekat.radno_od != null && objekat.radno_do != null) {
              objekat.tereni.forEach((teren) => {
                for (let sat = objekat.radno_od!; sat < objekat.radno_do!; sat++) {
                  if (sat <= sada.getHours()) {
                    continue;
                  }
                  let zauzet = false;
                  objekat.rezervacije.forEach((r) => {
                    if (r.teren == teren.naziv && r.datum == danas && r.status != "otkazana" && r.od != null && r.do != null && sat >= r.od && sat < r.do) {
                      zauzet = true;
                    }
                  });
                  treneri.forEach((trener) => {
                    if (trener.objekat == objekat.naziv) {
                      trener.treninzi.forEach((t) => {
                        if (t.teren == teren.naziv && t.datum == danas && t.status != "otkazan" && t.od != null && t.do != null && sat >= t.od && sat < t.do) {
                          zauzet = true;
                        }
                      });
                    }
                  });
                  if (!zauzet) {
                    slobodan = true;
                  }
                }
              });
            }
            if (!slobodan) {
              return;
            }
          }
          let lajkovi = 0;
          objekat.reakcije.forEach((r) => {
            if (r.tip == "lajk") {
              lajkovi++;
            }
          });
          rezultat.push({
            naziv: objekat.naziv,
            grad: objekat.grad,
            adresa: objekat.adresa,
            sportovi: objekat.sportovi,
            cena_po_satu: objekat.cena_po_satu,
            lajkovi: lajkovi,
          });
        });
        res.json(rezultat);
      });
    }).catch((err) => console.log(err));
  };

  detalji = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    ObjekatModel.findOne({ naziv: naziv })
      .then((objekat) => {
        res.json(objekat);
      })
      .catch((err) => console.log(err));
  };

  dohvatiZauzece = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      TrenerModel.find({ objekat: naziv }).then((treneri) => {
        let termini: any[] = [];
        if (objekat) {
          objekat.rezervacije.forEach((r) => {
            if (r.status != "otkazana") {
              termini.push({ teren: r.teren, datum: r.datum, od: r.od, do: r.do, tip: "rezervacija", kor_ime: r.kor_ime, status: r.status });
            }
          });
        }
        treneri.forEach((trener) => {
          trener.treninzi.forEach((t) => {
            if (t.status != "otkazan") {
              termini.push({ teren: t.teren, datum: t.datum, od: t.od, do: t.do, tip: "trening", kor_ime: t.kor_ime, status: t.status, trener: trener.ime + " " + trener.prezime });
            }
          });
        });
        res.json(termini);
      });
    }).catch((err) => console.log(err));
  };

  dodajRezervaciju = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let kor_ime = req.body.kor_ime;
    let teren = req.body.teren;
    let sport = req.body.sport;
    let datum = req.body.datum;
    let od = req.body.od;
    let do1 = req.body.do;

    if (!Number.isInteger(od) || !Number.isInteger(do1) || od >= do1) {
      res.json("Termin nije ispravan, rezervacije pocinju na pun sat i traju najmanje 1 sat");
      return;
    }
    if (this.vremePocetka(datum, od) <= new Date()) {
      res.json("Termin mora biti u buducnosti");
      return;
    }

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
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
      let postoji = false;
      objekat.tereni.forEach((t) => {
        if (t.naziv == teren) {
          postoji = true;
        }
      });
      if (!postoji) {
        res.json("not ok");
        return;
      }
      let zauzet = false;
      objekat.rezervacije.forEach((r) => {
        if (r.teren == teren && r.datum == datum && r.status != "otkazana" && r.od != null && r.do != null && od < r.do && r.od < do1) {
          zauzet = true;
        }
      });
      TrenerModel.find({ objekat: naziv }).then((treneri) => {
        treneri.forEach((trener) => {
          trener.treninzi.forEach((t) => {
            if (t.teren == teren && t.datum == datum && t.status != "otkazan" && t.od != null && t.do != null && od < t.do && t.od < do1) {
              zauzet = true;
            }
          });
        });
        if (zauzet) {
          res.json("Termin je zauzet");
        } else {
          objekat.rezervacije.push({ kor_ime: kor_ime, teren: teren, sport: sport, datum: datum, od: od, do: do1, status: "na cekanju" });
          objekat.save().then(() => res.json("ok"));
        }
      });
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  mojeRezervacije = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    ObjekatModel.find({}).then((objekti) => {
      let rezultat: any[] = [];
      objekti.forEach((objekat) => {
        objekat.rezervacije.forEach((r) => {
          if (r.kor_ime == kor_ime) {
            rezultat.push({
              objekat: objekat.naziv,
              grad: objekat.grad,
              teren: r.teren,
              sport: r.sport,
              datum: r.datum,
              od: r.od,
              do: r.do,
              status: r.status,
            });
          }
        });
      });
      res.json(rezultat);
    }).catch((err) => console.log(err));
  };

  otkaziRezervaciju = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let kor_ime = req.body.kor_ime;
    let teren = req.body.teren;
    let datum = req.body.datum;
    let od = req.body.od;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      let nadjena = false;
      objekat.rezervacije.forEach((r) => {
        if (r.kor_ime == kor_ime && r.teren == teren && r.datum == datum && r.od == od && r.status == "na cekanju") {
          let pocetak = this.vremePocetka(datum, od);
          if (pocetak.getTime() - Date.now() >= 12 * 60 * 60 * 1000) {
            r.status = "otkazana";
            nadjena = true;
          }
        }
      });
      if (nadjena) {
        objekat.save().then(() => res.json("ok"));
      } else {
        res.json("Rezervacija ne moze da se otkaze manje od 12 sati pre pocetka");
      }
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  rezervacijeZaZaposlenog = (req: express.Request, res: express.Response) => {
    let maticni_broj = req.body.maticni_broj;

    ObjekatModel.find({ maticni_broj: maticni_broj }).then((objekti) => {
      let nazivi: string[] = [];
      let rezultat: any[] = [];
      objekti.forEach((objekat) => {
        if (objekat.naziv != null) {
          nazivi.push(objekat.naziv);
        }
        objekat.rezervacije.forEach((r) => {
          rezultat.push({
            objekat: objekat.naziv,
            teren: r.teren,
            sport: r.sport,
            kor_ime: r.kor_ime,
            datum: r.datum,
            od: r.od,
            do: r.do,
            status: r.status,
            tip: "rezervacija",
          });
        });
      });
      TrenerModel.find({}).then((treneri) => {
        treneri.forEach((trener) => {
          if (trener.objekat != null && nazivi.includes(trener.objekat)) {
            trener.treninzi.forEach((t) => {
              rezultat.push({
                objekat: trener.objekat,
                teren: t.teren,
                sport: trener.sport,
                kor_ime: t.kor_ime,
                datum: t.datum,
                od: t.od,
                do: t.do,
                status: t.status,
                tip: "trening",
                trener: trener.ime + " " + trener.prezime,
                trener_id: trener._id,
              });
            });
          }
        });
        res.json(rezultat);
      });
    }).catch((err) => console.log(err));
  };

  potvrdiDolazak = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let kor_ime = req.body.kor_ime;
    let teren = req.body.teren;
    let datum = req.body.datum;
    let od = req.body.od;
    let odluka = req.body.odluka;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      objekat.rezervacije.forEach((r) => {
        if (r.kor_ime == kor_ime && r.teren == teren && r.datum == datum && r.od == od && r.status == "na cekanju") {
          if (odluka == "dosao") {
            r.status = "dosao";
          } else {
            r.status = "nedolazak";
          }
        }
      });
      if (odluka != "dosao") {
        let nedolasci = 0;
        objekat.rezervacije.forEach((r) => {
          if (r.kor_ime == kor_ime && r.status == "nedolazak") {
            nedolasci++;
          }
        });
        if (objekat.broj_kaznenih != null && nedolasci >= objekat.broj_kaznenih && !objekat.blokirani.includes(kor_ime)) {
          objekat.blokirani.push(kor_ime);
        }
      }
      objekat.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  pomeriTermin = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let teren = req.body.teren;
    let kor_ime = req.body.kor_ime;
    let datum = req.body.datum;
    let od = req.body.od;
    let novi_datum = req.body.novi_datum;
    let novi_od = req.body.novi_od;
    let tip = req.body.tip;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      let vrsta = "";
      objekat.tereni.forEach((t) => {
        if (t.naziv == teren && t.tip != null) {
          vrsta = t.tip;
        }
      });
      if (vrsta != "zatvoreni" && vrsta != "dvorana") {
        res.json("Pomeranje termina je dozvoljeno samo u zatvorenim halama i dvoranama");
        return;
      }
      TrenerModel.find({ objekat: naziv }).then((treneri) => {
        let trajanje = 0;
        objekat.rezervacije.forEach((r) => {
          if (r.teren == teren && r.datum == datum && r.od == od && r.kor_ime == kor_ime && r.od != null && r.do != null) {
            trajanje = r.do - r.od;
          }
        });
        treneri.forEach((trener) => {
          trener.treninzi.forEach((t) => {
            if (t.teren == teren && t.datum == datum && t.od == od && t.kor_ime == kor_ime && t.od != null && t.do != null) {
              trajanje = t.do - t.od;
            }
          });
        });
        if (trajanje == 0) {
          res.json("not ok");
          return;
        }
        let novi_do = novi_od + trajanje;
        if (objekat.radno_od == null || objekat.radno_do == null || novi_od < objekat.radno_od || novi_do > objekat.radno_do) {
          res.json("Termin nije u okviru radnog vremena objekta");
          return;
        }
        let zauzet = false;
        objekat.rezervacije.forEach((r) => {
          if (r.teren == teren && r.datum == novi_datum && r.status != "otkazana" && r.od != null && r.do != null && novi_od < r.do && r.od < novi_do) {
            if (!(r.datum == datum && r.od == od && r.kor_ime == kor_ime)) {
              zauzet = true;
            }
          }
        });
        treneri.forEach((trener) => {
          trener.treninzi.forEach((t) => {
            if (t.teren == teren && t.datum == novi_datum && t.status != "otkazan" && t.od != null && t.do != null && novi_od < t.do && t.od < novi_do) {
              if (!(t.datum == datum && t.od == od && t.kor_ime == kor_ime)) {
                zauzet = true;
              }
            }
          });
        });
        if (zauzet) {
          res.json("Termin je zauzet");
          return;
        }
        if (tip == "rezervacija") {
          let nadjena = false;
          objekat.rezervacije.forEach((r) => {
            if (r.teren == teren && r.datum == datum && r.od == od && r.kor_ime == kor_ime && !nadjena) {
              r.datum = novi_datum;
              r.od = novi_od;
              r.do = novi_do;
              nadjena = true;
            }
          });
          objekat.save().then(() => res.json("ok"));
        } else {
          let sacuvan = false;
          treneri.forEach((trener) => {
            trener.treninzi.forEach((t) => {
              if (t.teren == teren && t.datum == datum && t.od == od && t.kor_ime == kor_ime && !sacuvan) {
                t.datum = novi_datum;
                t.od = novi_od;
                t.do = novi_do;
                sacuvan = true;
                trener.save().then(() => res.json("ok"));
              }
            });
          });
          if (!sacuvan) {
            res.json("not ok");
          }
        }
      });
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  dodajObjekat = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let tereni = req.body.tereni;

    if (!tereni || tereni.length == 0) {
      res.json("Objekat mora imati bar jedan teren");
      return;
    }
    let imaOtvoreni = false;
    let nazivi: string[] = [];
    let greska = "";
    tereni.forEach((t: any) => {
      if (t.tip == "otvoreni" && t.kapacitet >= 4) {
        imaOtvoreni = true;
      }
      if (nazivi.includes(t.naziv)) {
        greska = "Nazivi terena moraju biti jedinstveni";
      }
      nazivi.push(t.naziv);
      if (t.opis_opreme && t.opis_opreme.length > 300) {
        greska = "Opis opreme moze imati najvise 300 karaktera";
      }
    });
    if (!imaOtvoreni) {
      greska = "Objekat mora imati bar jedan otvoreni teren sa najmanje 4 mesta";
    }
    if (greska != "") {
      res.json(greska);
      return;
    }

    ObjekatModel.findOne({ naziv: naziv }).then((postojeci) => {
      if (postojeci) {
        res.json("Objekat sa tim nazivom vec postoji");
        return;
      }
      let objekat = new ObjekatModel({
        naziv: naziv,
        grad: req.body.grad,
        adresa: req.body.adresa,
        opis: req.body.opis,
        maticni_broj: req.body.maticni_broj,
        cena_po_satu: req.body.cena_po_satu,
        radno_od: req.body.radno_od,
        radno_do: req.body.radno_do,
        broj_kaznenih: req.body.broj_kaznenih,
        sportovi: req.body.sportovi,
        lat: req.body.lat,
        lng: req.body.lng,
        galerija: ["uploads/objekat_default.jpg"],
        tereni: tereni,
        status: "na cekanju",
      });
      objekat.save().then(() => {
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

  azurirajObjekat = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;

    ObjekatModel.updateOne({ naziv: naziv }, {
      $set: {
        cena_po_satu: req.body.cena_po_satu,
        radno_od: req.body.radno_od,
        radno_do: req.body.radno_do,
        broj_kaznenih: req.body.broj_kaznenih,
        opis: req.body.opis,
      }
    }).then(() => {
      res.json("ok");
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  dodajTeren = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let teren = req.body.teren;

    if (teren.opis_opreme && teren.opis_opreme.length > 300) {
      res.json("Opis opreme moze imati najvise 300 karaktera");
      return;
    }

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      let zauzetNaziv = false;
      objekat.tereni.forEach((t) => {
        if (t.naziv == teren.naziv) {
          zauzetNaziv = true;
        }
      });
      if (zauzetNaziv) {
        res.json("Teren sa tim nazivom vec postoji u objektu");
        return;
      }
      objekat.tereni.push(teren);
      objekat.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  objektiZaZaposlenog = (req: express.Request, res: express.Response) => {
    let maticni_broj = req.body.maticni_broj;

    ObjekatModel.find({ maticni_broj: maticni_broj })
      .then((objekti) => {
        res.json(objekti);
      })
      .catch((err) => console.log(err));
  };

  objektiNaCekanju = (req: express.Request, res: express.Response) => {
    ObjekatModel.find({ status: "na cekanju" })
      .then((objekti) => {
        res.json(objekti);
      })
      .catch((err) => console.log(err));
  };

  odgovoriNaObjekat = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let odluka = req.body.odluka;

    let status = "odbijen";
    if (odluka == "prihvati") {
      status = "aktivan";
    }

    ObjekatModel.updateOne({ naziv: naziv }, { $set: { status: status } })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };

  ostaviKomentar = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let kor_ime = req.body.kor_ime;
    let tekst = req.body.tekst;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      let potvrdjene = 0;
      objekat.rezervacije.forEach((r) => {
        if (r.kor_ime == kor_ime && r.status == "dosao") {
          potvrdjene++;
        }
      });
      let mojiKomentari = 0;
      objekat.komentari.forEach((k) => {
        if (k.kor_ime == kor_ime) {
          mojiKomentari++;
        }
      });
      if (potvrdjene == 0) {
        res.json("Komentar mozete ostaviti samo ako ste imali potvrdjenu rezervaciju u ovom objektu");
        return;
      }
      if (mojiKomentari + 1 > potvrdjene) {
        res.json("Broj komentara ne moze biti veci od broja potvrdjenih rezervacija");
        return;
      }
      objekat.komentari.push({ kor_ime: kor_ime, tekst: tekst, datum: this.danasnjiDatum() });
      objekat.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  reaguj = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let kor_ime = req.body.kor_ime;
    let tip = req.body.tip;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      let potvrdjene = 0;
      objekat.rezervacije.forEach((r) => {
        if (r.kor_ime == kor_ime && r.status == "dosao") {
          potvrdjene++;
        }
      });
      let mojeReakcije = 0;
      objekat.reakcije.forEach((r) => {
        if (r.kor_ime == kor_ime) {
          mojeReakcije++;
        }
      });
      if (potvrdjene == 0) {
        res.json("Reakciju mozete ostaviti samo ako ste imali potvrdjenu rezervaciju u ovom objektu");
        return;
      }
      if (mojeReakcije + 1 > potvrdjene) {
        res.json("Broj reakcija ne moze biti veci od broja potvrdjenih rezervacija");
        return;
      }
      objekat.reakcije.push({ kor_ime: kor_ime, tip: tip });
      objekat.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  dodajPromociju = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let promocija = req.body.promocija;

    ObjekatModel.updateOne({ naziv: naziv }, { $push: { promocije: promocija } })
      .then(() => {
        res.json("ok");
      })
      .catch((err) => {
        console.log(err);
        res.json("not ok");
      });
  };

  azurirajPromociju = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let promocija = req.body.promocija;

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat) {
        res.json("not ok");
        return;
      }
      objekat.promocije.forEach((p) => {
        if (p.naziv == promocija.naziv) {
          p.od = promocija.od;
          p.do = promocija.do;
          p.procenat = promocija.procenat;
          p.fiksno = promocija.fiksno;
          p.sport = promocija.sport;
        }
      });
      objekat.save().then(() => res.json("ok"));
    }).catch((err) => {
      console.log(err);
      res.json("not ok");
    });
  };

  izvestajPopunjenost = (req: express.Request, res: express.Response) => {
    let naziv = req.body.naziv;
    let mesec = req.body.mesec;
    let godina = req.body.godina;

    let mesecStr = "" + mesec;
    if (mesec < 10) {
      mesecStr = "0" + mesec;
    }
    let prefiks = godina + "-" + mesecStr;
    let brojDana = new Date(godina, mesec, 0).getDate();

    ObjekatModel.findOne({ naziv: naziv }).then((objekat) => {
      if (!objekat || objekat.radno_od == null || objekat.radno_do == null) {
        res.json([]);
        return;
      }
      let satiPoDanu = objekat.radno_do - objekat.radno_od;
      TrenerModel.find({ objekat: naziv }).then((treneri) => {
        let rezultat: any[] = [];
        objekat.tereni.forEach((teren) => {
          let zauzeto = 0;
          objekat.rezervacije.forEach((r) => {
            if (r.teren == teren.naziv && r.datum != null && r.datum.startsWith(prefiks) && r.status != "otkazana" && r.od != null && r.do != null) {
              zauzeto += r.do - r.od;
            }
          });
          treneri.forEach((trener) => {
            trener.treninzi.forEach((t) => {
              if (t.teren == teren.naziv && t.datum != null && t.datum.startsWith(prefiks) && t.status != "otkazan" && t.od != null && t.do != null) {
                zauzeto += t.do - t.od;
              }
            });
          });
          let procenat = Math.round((zauzeto / (satiPoDanu * brojDana)) * 100);
          rezultat.push({ teren: teren.naziv, tip: teren.tip, zauzeto: zauzeto, procenat: procenat });
        });
        res.json(rezultat);
      });
    }).catch((err) => console.log(err));
  };

  statistikaPoSportu = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    ObjekatModel.find({}).then((objekti) => {
      let mapa: any = {};
      objekti.forEach((objekat) => {
        objekat.rezervacije.forEach((r) => {
          if (r.kor_ime == kor_ime && r.status != "otkazana" && r.sport != null) {
            if (mapa[r.sport] == null) {
              mapa[r.sport] = 0;
            }
            mapa[r.sport]++;
          }
        });
      });
      let rezultat: any[] = [];
      for (let sport in mapa) {
        rezultat.push({ sport: sport, broj: mapa[sport] });
      }
      res.json(rezultat);
    }).catch((err) => console.log(err));
  };

  statistikaMesecna = (req: express.Request, res: express.Response) => {
    let kor_ime = req.body.kor_ime;

    ObjekatModel.find({}).then((objekti) => {
      let mapa: any = {};
      objekti.forEach((objekat) => {
        objekat.rezervacije.forEach((r) => {
          if (r.kor_ime == kor_ime && r.status != "otkazana" && r.datum != null) {
            let mesec = r.datum.substring(0, 7);
            if (mapa[mesec] == null) {
              mapa[mesec] = 0;
            }
            mapa[mesec]++;
          }
        });
      });
      let rezultat: any[] = [];
      for (let mesec in mapa) {
        rezultat.push({ mesec: mesec, broj: mapa[mesec] });
      }
      rezultat.sort((a, b) => a.mesec.localeCompare(b.mesec));
      res.json(rezultat);
    }).catch((err) => console.log(err));
  };
}
