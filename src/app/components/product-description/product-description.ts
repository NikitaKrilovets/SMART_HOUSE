import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product-service';
import { FavoriteService } from '../../services/favorites';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-description',
  imports: [RouterLink],
  templateUrl: './product-description.html',
  styleUrl: './product-description.css',
})
export class ProductDescription implements OnInit, OnDestroy {
  toastMessage: string | null = null;
  toastType: 'success' | 'info' = 'success';
  isToastVisible = false;

  private hideTimer?: ReturnType<typeof setTimeout>;
  private removeTimer?: ReturnType<typeof setTimeout>;
  product: any;
  mainSpecKeys: string[] = [
    'Бренд',
    'Модель',
    "Пам'ять",
    'Колір',
    'Процесор',
    'Дисплей',
    'Камера',
    'Батарея',
  ];

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    public favoriteService: FavoriteService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {}

  onFavoriteClick(productId: number): void {
    if (this.favoriteService.isFavorite(productId)) {
      this.showToast('Товар уже додано до обраного', 'info');
      return;
    }

    this.favoriteService.addFavorite(productId);
    this.showToast('Товар додано до обраного', 'success');
  }

  openFavorites(): void {
    this.favoriteService.isFavoritesOpen.set(true);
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

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.product = Number.isInteger(id) && id > 0
        ? this.productService.getProductWithDescription(id)
        : undefined;
    });
  }

  toggleFavorite(id: number) {
      if (this.favoriteService.isFavorite(id)) {
        this.favoriteService.removeFavorite(id);
      } else {
        this.favoriteService.addFavorite(id);
      }
  }
}