import { A1_FILMS } from '../../grammatik/a1/catalog.js';
import { A2_FILMS } from '../../grammatik/a2/catalog.js';
import { B1_FILMS } from '../../grammatik/b1/catalog.js';

export const FILM_EDITIONS = { a1: A1_FILMS, a2: A2_FILMS, b1: B1_FILMS };
export const FILMS_BY_LESSON = Object.fromEntries(
  Object.entries(FILM_EDITIONS).flatMap(([edition, films]) =>
    Object.entries(films).map(([id, film]) => [id, { ...film, level: edition.toUpperCase() }])),
);
