/**
 * Temporary station data for the homepage search form.
 *
 * `GET /stations` is the approved contract (`API-CAT-01`) and returns
 * `{ id, code, name }`. The API is not implemented in this milestone, so these
 * illustrative stations keep the form usable without pretending live schedule
 * data exists. Replace this module with a server-side fetch when the catalog
 * API lands.
 */
export type Station = {
  id: string
  code: string
  name: string
}

export const DEMO_STATIONS: Station[] = [
  { id: "demo-dhka", code: "DHKA", name: "Dhaka" },
  { id: "demo-cumi", code: "CUMI", name: "Cumilla" },
  { id: "demo-feni", code: "FENI", name: "Feni" },
  { id: "demo-ctg", code: "CTG", name: "Chattogram" },
  { id: "demo-sylt", code: "SYLT", name: "Sylhet" },
  { id: "demo-rjsh", code: "RJSH", name: "Rajshahi" },
  { id: "demo-klna", code: "KLNA", name: "Khulna" },
  { id: "demo-cxbz", code: "CXBZ", name: "Cox's Bazar" },
]
