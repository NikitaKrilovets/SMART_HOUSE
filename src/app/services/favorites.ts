import { Injectable, signal, computed } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class FavoriteService {
  readonly favorites = signal<number[]>([]);
  readonly favoritesCount = computed(() => this.favorites().length);
  readonly isFavoritesOpen = signal(false);

  constructor(public cookieService: CookieService) {
    this.favorites.set(this.getFavorites());
  }

  getFavorites(): number[] {
    const raw = this.cookieService.get('favorites');

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  addFavorite(id: number) {
    const favorites = this.getFavorites();

    if (!favorites.includes(id)) {
      favorites.push(id);
    }

    this.cookieService.set('favorites', JSON.stringify(favorites), 30);
    this.favorites.set(favorites);
  }

  removeFavorite(id: number) {
    const favorites = this.getFavorites().filter(item => item !== id);

    this.cookieService.set('favorites', JSON.stringify(favorites), 30);
    this.favorites.set(favorites);
  }


  isFavorite(id: number): boolean {
    return this.favorites().includes(id);
  }
}