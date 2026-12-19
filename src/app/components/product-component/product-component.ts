import { Component, effect } from '@angular/core';
import { ProductService } from '../../services/product-service';
import { ActivatedRoute } from '@angular/router';
import { FavoriteService } from '../../services/favorites';
import { Router, RouterLink } from '@angular/router';
import Fuse from 'fuse.js';

@Component({
  selector: 'app-product-component',
  imports: [RouterLink],
  templateUrl: './product-component.html',
  styleUrl: './product-component.css',
})
export class ProductComponent {

  products: any[] = [];
  filteredProducts: any[] = [];
  brand = '';

  constructor(
    public productService: ProductService,
    public favoriteService: FavoriteService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.products = this.productService.getProducts();

    this.route.paramMap.subscribe((params) => {
      this.brand = params.get('brand') ?? '';
      this.filteredProducts = this.brand
        ? this.products.filter(
            product => product.brand.toLowerCase() === this.brand.toLowerCase()
          )
        : this.products;
    });

    effect(() => {
      if (this.brand) {
        return;
      }

      const search = this.productService.searchQuery()
        .trim()
        .toLowerCase();

      if (!search) {
        this.filteredProducts = this.products;
        return;
      }

      const fuse = new Fuse(this.products, {
        keys: ['name'],
        threshold: 0.4,
        ignoreLocation: true
      });

      this.filteredProducts = fuse.search(search)
        .map(result => result.item);
    });
  }

  openProduct(id: number) {
    this.router.navigate(['/product-description', id]);
  }

  toggleFavorite(id: number) {
    if (this.favoriteService.isFavorite(id)) {
      this.favoriteService.removeFavorite(id);
    } else {
      this.favoriteService.addFavorite(id);
    }
  }
}