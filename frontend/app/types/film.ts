export interface FilmFrame {
  id: number;
  filmId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface FilmItem {
  id: number;
  name: string;
  description?: string;
  releaseYear?: string;
  posterUrl?: string;
  frames?: FilmFrame[];
}
