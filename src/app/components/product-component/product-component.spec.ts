import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { FavoriteService } from '../../services/favorites';
import { ProductService } from '../../services/product-service';
import { ProductComponent } from './product-component';

describe('ProductComponent', () => {
  let component: ProductComponent;
  let fixture: ComponentFixture<ProductComponent>;
  const products = [
    { id: 1, brand: 'Apple', name: 'iPhone 17', image: 'iphone.png', price: 100 },
    { id: 2, brand: 'Apple', name: 'iPhone 16', image: 'iphone.png', price: 90 },
    { id: 3, brand: 'Google', name: 'Pixel 10', image: 'pixel.png', price: 80 },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ brand: 'Apple' })) },
        },
        {
          provide: ProductService,
          useValue: {
            getProducts: () => products,
            searchQuery: signal('a query with no matching products'),
          },
        },
        {
          provide: FavoriteService,
          useValue: { isFavorite: () => false, addFavorite: () => {}, removeFavorite: () => {} },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows all products in a brand category regardless of the search query', () => {
    expect(component.filteredProducts).toEqual(products.slice(0, 2));
  });
});
