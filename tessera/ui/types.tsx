// SPDX-License-Identifier: MIT
// Kiểu các bản ghi mà VoyageService công bố cho TSX.

export type VChip = {
  k: int;
  label: string;
  note: string;
  on: boolean;
};

export type VTextRow = {
  k: int;
  text: string;
};

// Một ô của dải mùa; k là tháng 1 đến 12.
export type VCell = {
  k: int;
  cls: string;
};

export type VCard = {
  k: int;
  id: string;
  name: string;
  look: string;
  verdict: string;
  vcls: string;
  reason: string;
  price: string;
  travel: string;
  back: string;
  front: string;
  title: string;
  tcls: string;
  month: int;
  strip: VCell[];
};

export type VCalRow = {
  k: int;
  id: string;
  name: string;
  month: int;
  strip: VCell[];
};

export type VExploreInfo = {
  heading: string;
  lead: string;
  summary: string;
  empty: boolean;
  emptyText: string;
  relax: string;
  listView: boolean;
};

export type VMapInfo = {
  selected: string;
  saigon: boolean;
  zoom: int;
  showHaGiang: boolean;
  tipHaGiang: string;
  clsHaGiang: string;
  showSahara: boolean;
  tipSahara: string;
  clsSahara: string;
  showUluru: boolean;
  tipUluru: string;
  clsUluru: string;
  showIceland: boolean;
  tipIceland: string;
  clsIceland: string;
  showPatagonia: boolean;
  tipPatagonia: string;
  clsPatagonia: string;
  showBanff: boolean;
  tipBanff: string;
  clsBanff: string;
};

export type VPlaceView = {
  id: string;
  name: string;
  about: string;
  notFits: string;
  month: int;
  verdict: string;
  vcls: string;
  reason: string;
  weatherTitle: string;
  weatherNote: string;
  costIntro: string;
  advice: string;
  planTitle: string;
  travelLine: string;
  visa: string;
  time: string;
  money: string;
  language: string;
  book: string;
  pack: string;
  total: string;
  summaryMonth: string;
  summaryText: string;
  back: string;
  front: string;
  title: string;
  tcls: string;
  strip: VCell[];
};

export type VWeather = {
  k: int;
  hi: string;
  lo: string;
  wet: string;
  top: int;
  h: int;
  cls: string;
  lcls: string;
};

export type VCostRow = {
  k: int;
  name: string;
  note: string;
  value: string;
};

export type VPriceCol = {
  k: int;
  value: string;
  h: int;
  cls: string;
  lcls: string;
};

export type VStageRow = {
  k: int;
  day: string;
  title: string;
  text: string;
  now: boolean;
};

export type VSightRow = {
  k: int;
  name: string;
  text: string;
};

export type VJourney = {
  place: string;
  title: string;
  lead: string;
  leg: int;
  dark: boolean;
  photos: boolean;
  photo: string;
  photoName: string;
  photoCredit: string;
  note: string;
  isShort: boolean;
  hasTrip: boolean;
  tripId: int;
  back: string;
  front: string;
  bigTitle: string;
  tcls: string;
};

export type VRoute = {
  part: float;
  at: int;
  u: float;
  walkX: string;
  walkY: string;
  mode: string;
  sheetX: string;
  sheetY: string;
  sheetW: string;
  sheetH: string;
  x: string;
  y: string;
  time: string;
};

export type VVisit = {
  n: int;
  y: float;
};

export type VJump = {
  n: int;
  y: float;
};

export type VDayTab = {
  k: int;
  label: string;
  on: boolean;
};

export type VDeck = {
  k: int;
  name: string;
  text: string;
  photo: string;
  hasPhoto: boolean;
  dayText: string;
  day: int;
  hasDay: boolean;
};

export type VStopRow = {
  k: int;
  isStart: boolean;
  hasStage: boolean;
  span: string;
  stageTitle: string;
  stageText: string;
  name: string;
  mode: string;
  meta: string;
  photo: string;
  on: boolean;
  air: boolean;
  hours: float;
  room: string;
  seg: string;
};

export type VPlanView = {
  title: string;
  lead: string;
  editing: boolean;
  date: int;
  today: int;
  valid: boolean;
  invalid: string;
  verdict: string;
  vcls: string;
  reason: string;
  noteCls: string;
  daysText: string;
  suggest: string;
  peopleText: string;
  costTitle: string;
  total: string;
  perPerson: string;
  dates: string;
  hasBefore: boolean;
  before: string;
  save: string;
  summary: string;
  daysMin: boolean;
  daysMax: boolean;
  peopleMin: boolean;
  peopleMax: boolean;
  back: string;
  front: string;
  tname: string;
  tcls: string;
  vt: string;
};

export type VTripRow = {
  id: int;
  name: string;
  range: string;
  status: string;
};

export type VTripsView = {
  empty: boolean;
  hasNext: boolean;
  hasLater: boolean;
  hasPast: boolean;
  nextId: int;
  status: string;
  name: string;
  line: string;
  budget: string;
  back: string;
  front: string;
  title: string;
  tcls: string;
  look: string;
  vt: string;
};

export type VTripView = {
  back: string;
  front: string;
  title: string;
  tcls: string;
  vt: string;
  id: int;
  name: string;
  status: string;
  meta: string;
  leftLabel: string;
  leftValue: string;
  over: boolean;
  spent: string;
  pct: int;
  packedText: string;
  shortText: string;
  isShort: boolean;
  hasFree: boolean;
  freeTitle: string;
  freeText: string;
  hasExpenses: boolean;
  error: string;
  hasError: boolean;
  kind: int;
  confirm: boolean;
  visa: string;
  book: string;
  money: string;
  deleteTitle: string;
};

export type VExpense = {
  id: int;
  label: string;
  amount: string;
  aria: string;
};

export type VPack = {
  k: int;
  name: string;
  on: boolean;
};

export type VSettingsView = {
  data: string;
  confirm: boolean;
};
