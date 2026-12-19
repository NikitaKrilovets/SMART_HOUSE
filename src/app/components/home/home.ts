import { Component, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product-service';
import { FavoriteService } from '../../services/favorites';
import { effect } from '@angular/core';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnDestroy {
  toastMessage: string | null = null;
  toastType: 'success' | 'info' = 'success';
  isToastVisible = false;

  private hideTimer?: ReturnType<typeof setTimeout>;
  private removeTimer?: ReturnType<typeof setTimeout>;
  products: any[] = [];
  allProducts: any[] = [];

  constructor(
    public productService: ProductService,
    public favoriteService: FavoriteService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {
    const ids = [
      25, 2, 71, 97, 153, 50, 191, 152, 9, 29, 151, 59, 89, 57, 93,
      155, 115, 92, 87, 192, 190, 8, 24, 32, 109, 76, 23, 7, 108,
      169, 72, 58, 189, 144, 183, 174, 130, 41, 98, 164, 118, 12,
      140, 182, 142, 36, 60, 198, 27, 63, 138, 88, 51, 68, 21, 40,
      186, 18, 56, 167
    ];
    
    this.allProducts = this.productService.getProducts();
    const allProducts = this.productService.getProducts();

    this.products = ids
      .map(id => allProducts.find(product => product.id === id))
      .filter(product => product !== undefined);

    effect(() => {
      const category = this.productService.selectedCategory();
      if (category) {
        window.scrollTo(0, 0);
      }
    });
  }

  private showToast(message: string, type: 'success' | 'info'): void {
    clearTimeout(this.hideTimer);
    clearTimeout(this.removeTimer);

    this.toastMessage = message;
    this.toastType = type;
    this.isToastVisible = true;

    this.hideTimer = setTimeout(() => {
      this.isToastVisible = false;
      this.changeDetectorRef.markForCheck();

      this.removeTimer = setTimeout(() => {
        this.toastMessage = null;
        this.changeDetectorRef.markForCheck();
      }, 250);
    }, 3000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.hideTimer);
    clearTimeout(this.removeTimer);
  }
  
  toggleFavorite(id: number) {
    if (this.favoriteService.isFavorite(id)) {
      this.favoriteService.removeFavorite(id);
      this.showToast('Товар видалено з обраного', 'info');
    } else {
      this.favoriteService.addFavorite(id);
      this.showToast('Товар додано до обраного', 'success');
    }
  }

  openFavorites(): void {
    this.favoriteService.isFavoritesOpen.set(true);
  }

  categoryTitles: Record<string, string> = {
    apple: 'Смартфони Apple',
    android: 'Смартфони Android',
    case: 'Чохли',
    glass: 'Захисні стекла',
    film: 'Захисні плівки',
  };

  getFilteredProducts() {
    const category = this.productService.selectedCategory();
    return this.allProducts.filter(product => product.category === category);
  }
}