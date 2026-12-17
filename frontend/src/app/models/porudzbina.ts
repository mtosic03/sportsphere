import { Stavka } from "./stavka"

export class Porudzbina{
    _id=""
    kor_ime=""
    datum=""
    stavke: Stavka[]=[]
    ukupno=0
    status=""
}
