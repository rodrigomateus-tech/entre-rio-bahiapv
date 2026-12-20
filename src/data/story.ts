export type Photograph = {
  src: string;
  caption: string;
  alt: string;
};

export type Playlist = {
  title: string;
  cover: string;
  id: string;
  side: string;
};

export const COVER_IMAGE = "assets/img/capa.jpeg";

export const photographs: Photograph[] = [
  {
    src: "assets/img/memoria-1.jpeg",
    caption: "Nosso riso é meu som favorito.",
    alt: "Uma memória de Mateus e Taynara juntos",
  },
  {
    src: "assets/img/memoria-2.jpeg",
    caption: "Eu desaprendi a viver sem você.",
    alt: "Segunda memória do casal",
  },
  {
    src: "assets/img/memoria-3.jpeg",
    caption: "O abraço que quero repetir.",
    alt: "Terceira memória do casal",
  },
  {
    src: "assets/img/memoria-4.jpeg",
    caption: "Você e eu, na nossa primeira foto no meu celular.",
    alt: "Primeira foto do casal no celular de Mateus",
  },
  {
    src: "assets/img/memoria-5.jpeg",
    caption: "Você é a melhor parte de mim.",
    alt: "Quinta memória de Mateus e Taynara",
  },
];

export const playlists: Playlist[] = [
  {
    title: "Uma frase feita de músicas",
    cover: "assets/img/playlist-frase.jpg",
    id: "1B8toniwMKiWAQnY19IDbq",
    side: "A",
  },
  {
    title: "O som do nosso amor",
    cover: "assets/img/playlist-som.jpg",
    id: "50IaZeOPRoZcslrr41WRRs",
    side: "B",
  },
];

export const chapters = [
  ["razao", "A razão"],
  ["contador", "O tempo"],
  ["playlists", "Trilha sonora"],
  ["album", "Álbum"],
  ["conexao", "Nossa conexão"],
  ["bilhete", "Um bilhete"],
  ["carta", "A carta"],
] as const;
