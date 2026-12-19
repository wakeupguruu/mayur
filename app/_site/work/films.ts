export type Film = {
  title: string;
  client: string;
  kind: string;
  role: string;
  /** "h" for 16:9, "v" for 9:16 */
  format: "h" | "v";
  /** only for other shapes: width / height of the video */
  ratio?: number;
  featured?: boolean;
  /** seconds */
  duration: number;
  preview: string;
  poster: string;
  full: string;
};

/** Raise after replacing files in public/img/work, so browsers drop their saved copies. */
const VERSION = 4;

/* Every film, in rough reading order. The first ten are the ones on the homepage. */
const list: Film[] = [
  {title:'Shreya Ghoshal live',client:'Shreya Ghoshal',kind:'Concert',role:'Edit',format:'h',featured:true,duration:118.125,preview:'/img/work/shreya-ghoshal-preview.mp4',poster:'/img/work/shreya-ghoshal.webp',full:'/img/work/shreya-ghoshal.mp4'},
  {title:'Badshah live',client:'Badshah',kind:'Concert',role:'Edit',format:'v',duration:54.04,preview:'/img/work/badshah-preview.mp4',poster:'/img/work/badshah.webp',full:'/img/work/badshah.mp4'},
  {title:'Graphixer x Kidlocal',client:'Kidlocal',kind:'Event',role:'Edit',format:'h',duration:53.208,preview:'/img/work/kidlocal-preview.mp4',poster:'/img/work/kidlocal.webp',full:'/img/work/kidlocal.mp4'},
  {title:'B Praak live',client:'B Praak',kind:'Concert',role:'Edit',format:'h',duration:78,preview:'/img/work/b-praak-preview.mp4',poster:'/img/work/b-praak.webp',full:'/img/work/b-praak.mp4'},
  {title:'BMW event',client:'BMW',kind:'Brand',role:'Edit',format:'v',duration:39.083,preview:'/img/work/bmw-preview.mp4',poster:'/img/work/bmw.webp',full:'/img/work/bmw.mp4'},
  {title:'King live',client:'King',kind:'Concert',role:'Edit',format:'h',ratio:4/3,duration:43.958,preview:'/img/work/king-preview.mp4',poster:'/img/work/king.webp',full:'/img/work/king.mp4'},
  {title:'Nykaa reel',client:'Nykaa',kind:'Brand',role:'Edit',format:'v',duration:43,preview:'/img/work/nykaa-preview.mp4',poster:'/img/work/nykaa.webp',full:'/img/work/nykaa.mp4'},
  {title:'Anuv Jain live',client:'Anuv Jain',kind:'Concert',role:'Edit',format:'h',duration:131.039,preview:'/img/work/anuv-jain-preview.mp4',poster:'/img/work/anuv-jain.webp',full:'/img/work/anuv-jain.mp4'},
  {title:'Rishab Sharma live',client:'Rishab Sharma',kind:'Concert',role:'Edit',format:'h',duration:117.167,preview:'/img/work/rishabh-sharma-preview.mp4',poster:'/img/work/rishabh-sharma.webp',full:'/img/work/rishabh-sharma.mp4'},
  {title:'Crocs reel',client:'Crocs',kind:'Brand',role:'Edit',format:'v',duration:34.083,preview:'/img/work/crocs-preview.mp4',poster:'/img/work/crocs.webp',full:'/img/work/crocs.mp4'},
  {title:'HYROX Mumbai',client:'HYROX',kind:'Event',role:'Edit',format:'v',duration:48.417,preview:'/img/work/hyrox-preview.mp4',poster:'/img/work/hyrox.webp',full:'/img/work/hyrox.mp4'},
  {title:'Imran Khan live',client:'Imran Khan',kind:'Concert',role:'Edit',format:'h',duration:65.875,preview:'/img/work/imran-khan-preview.mp4',poster:'/img/work/imran-khan.webp',full:'/img/work/imran-khan.mp4'},
  {title:'Karan Aujla x Bastian',client:'Karan Aujla',kind:'Concert',role:'Edit',format:'v',duration:81.833,preview:'/img/work/karan-aujla-preview.mp4',poster:'/img/work/karan-aujla.webp',full:'/img/work/karan-aujla.mp4'},
  {title:'Patron',client:'Patron',kind:'Brand',role:'Edit',format:'v',duration:46.833,preview:'/img/work/bacardi-preview.mp4',poster:'/img/work/bacardi.webp',full:'/img/work/bacardi.mp4'},
  {title:'Chivas brand',client:'Chivas',kind:'Brand',role:'Edit',format:'v',duration:42.875,preview:'/img/work/pernod-live-preview.mp4',poster:'/img/work/pernod-live.webp',full:'/img/work/pernod-live.mp4'},
  {title:'Badshah',client:'Badshah',kind:'Concert',role:'Edit',format:'h',duration:51.292,preview:'/img/work/badshah-jekin-preview.mp4',poster:'/img/work/badshah-jekin.webp',full:'/img/work/badshah-jekin.mp4'},
  {title:'Comet reel',client:'Comet',kind:'Brand',role:'Edit',format:'v',duration:24.792,preview:'/img/work/comet-preview.mp4',poster:'/img/work/comet.webp',full:'/img/work/comet.mp4'},
  {title:'Jatin Udasii live',client:'Jatin Udasii',kind:'Concert',role:'Edit',format:'v',duration:52.625,preview:'/img/work/thane-preview.mp4',poster:'/img/work/thane.webp',full:'/img/work/thane.mp4'},
  {title:'Zouk',client:'Zouk',kind:'Brand',role:'Edit',format:'v',duration:46.88,preview:'/img/work/zouk-preview.mp4',poster:'/img/work/zouk.webp',full:'/img/work/zouk.mp4'},
  {title:'Disha Patani',client:'Disha Patani',kind:'Celebrity',role:'Edit',format:'h',duration:31.48,preview:'/img/work/disha-patani-preview.mp4',poster:'/img/work/disha-patani.webp',full:'/img/work/disha-patani.mp4'},
  {title:'Cashmir',client:'Cashmir',kind:'Brand',role:'Edit',format:'v',duration:33.292,preview:'/img/work/claridges-preview.mp4',poster:'/img/work/claridges.webp',full:'/img/work/claridges.mp4'},
  {title:'Bastian Beach Club',client:'Bastian',kind:'Event',role:'Edit',format:'v',duration:44.292,preview:'/img/work/bestin-april-preview.mp4',poster:'/img/work/bestin-april.webp',full:'/img/work/bestin-april.mp4'},
  {title:'Purva aftermovie',client:'Purva',kind:'Event',role:'Edit',format:'h',duration:55.25,preview:'/img/work/purva-aftermovie-preview.mp4',poster:'/img/work/purva-aftermovie.webp',full:'/img/work/purva-aftermovie.mp4'},
  {title:'Bastian Club',client:'Bastian',kind:'Event',role:'Edit',format:'v',duration:35.875,preview:'/img/work/beach-club-preview.mp4',poster:'/img/work/beach-club.webp',full:'/img/work/beach-club.mp4'},
  {title:'Disha Patani IPL BTS',client:'Disha Patani',kind:'Event',role:'Edit',format:'v',duration:39.833,preview:'/img/work/rehearsal-preview.mp4',poster:'/img/work/rehearsal.webp',full:'/img/work/rehearsal.mp4'},
  {title:'Rohit Zinjurke',client:'Rohit Zinjurke',kind:'Reel',role:'Edit',format:'v',duration:28.375,preview:'/img/work/rohit-preview.mp4',poster:'/img/work/rohit.webp',full:'/img/work/rohit.mp4'},
  {title:'Shameless Mani',client:'Shameless Mani',kind:'Brand',role:'Edit',format:'h',duration:45.417,preview:'/img/work/tov-preview.mp4',poster:'/img/work/tov.webp',full:'/img/work/tov.mp4'},
  {title:'Paul',client:'Paul',kind:'Reel',role:'Edit',format:'v',duration:52.333,preview:'/img/work/paul-preview.mp4',poster:'/img/work/paul.webp',full:'/img/work/paul.mp4'},
  {title:'Purva reel',client:'Purva',kind:'Reel',role:'Edit',format:'v',duration:44.083,preview:'/img/work/purva-reel-preview.mp4',poster:'/img/work/purva-reel.webp',full:'/img/work/purva-reel.mp4'},
  {title:'itel brand reel',client:'itel',kind:'Reel',role:'Edit',format:'v',duration:32.0,preview:'/img/work/phone-reel-3-preview.mp4',poster:'/img/work/phone-reel-3.webp',full:'/img/work/phone-reel-3.mp4'},
  {title:'Issues boat party',client:'Issues',kind:'Event',role:'Edit',format:'h',ratio:4/3,duration:46.375,preview:'/img/work/boat-party-preview.mp4',poster:'/img/work/boat-party.webp',full:'/img/work/boat-party.mp4'},
  {title:'itel brand reel',client:'itel',kind:'Reel',role:'Edit',format:'v',duration:24.72,preview:'/img/work/phone-reel-7-preview.mp4',poster:'/img/work/phone-reel-7.webp',full:'/img/work/phone-reel-7.mp4'},
];

export const films: Film[] = list.map((film) => ({
  ...film,
  preview: film.preview + "?v=" + VERSION,
  poster: film.poster + "?v=" + VERSION,
  full: film.full + "?v=" + VERSION,
}));

export const ratioOf = (film: Film) => film.ratio ?? (film.format === "v" ? 9 / 16 : 16 / 9);

const EDIT: Record<string, string> = { Concert: "concert video edit", Event: "event video edit", Brand: "brand reel edit" };

/** Picture text for search engines and screen readers: "B Praak live, concert video edit by Mayur Joshi". */
export const altOf = (film: Film) => `${film.title}, ${EDIT[film.kind] ?? "video edit"} by Mayur Joshi`;
