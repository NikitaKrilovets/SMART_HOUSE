import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ElementRef, ViewChild } from '@angular/core';
import { FavoriteService } from '../../services/favorites';
import { ProductService } from '../../services/product-service';
import { effect } from '@angular/core';
import { inject } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  protected favoriteService = inject(FavoriteService);
  public productService = inject(ProductService);
  private router = inject(Router);

  @ViewChild('phoneInput') 
  set phoneInput(value: ElementRef | undefined) {
    if (value) {
      setTimeout(() => {
        value.nativeElement.focus();
      }, 50);
    }
  }

  goHome() {
    this.productService.disableCompareMode();
    this.productService.selectedCategory.set(null);
    this.router.navigate(['/']);
  }

  //Register Form
  isModalOpen = false;

  isLoading = signal(false);
  private loadingTimeout?: ReturnType<typeof setTimeout>;

  async openModal() {
    document.body.style.overflow = 'hidden';
    this.isModalOpen = true;
    this.isLoading.set(true);

    await Promise.all([
      this.isLoading(),
      new Promise(resolve => setTimeout(resolve, 1200))
    ]);

    this.isLoading.set(false);
  }

  closeModal() {
    document.body.style.overflow = '';
    this.isModalOpen = false;
    clearTimeout(this.loadingTimeout);
    this.isLoading.set(false);
    this.resetModalState();
  }
  
  resetModalState() {
    this.mobileNumber = '+38 ';
    this.emailValue = '';
    this.passwordValue = '';
    this.authMode = 'phone';
  }

  authMode: 'phone' | 'email' = 'phone';

  async setAuthMode(mode: 'phone' | 'email') {
    this.authMode = mode;
    this.isLoading.set(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    this.isLoading.set(false);
  }

  mobileNumber = '+38 ';
  emailValue = '';
  passwordValue = '';

  protectCode(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;

    if (
      (event.key === 'Backspace' && start <= 4 && end <= 4) ||
      (event.key === 'Delete' && start < 4 && end <= 4)
    ) {
      event.preventDefault();
    }
  }

  formatPhone(event: Event) {
    const input = event.target as HTMLInputElement;
    let numbers = input.value.replace(/\D/g, '');

    if (!numbers.startsWith('38')) {
      numbers = '38' + numbers.replace(/^38/, '');
    }

    numbers = numbers.slice(0, 12);

    this.mobileNumber =
      '+38 ' +
      numbers.slice(2, 5) +
      (numbers.length > 5 ? ' ' + numbers.slice(5, 8) : '') +
      (numbers.length > 8 ? ' ' + numbers.slice(8, 10) : '') +
      (numbers.length > 10 ? ' ' + numbers.slice(10, 12) : '');

    input.value = this.mobileNumber;
  }

  validation(form: NgForm) {
    if (form.valid) {
      form.resetForm();

      this.mobileNumber = '+38 ';
      this.emailValue = '';
      this.passwordValue = '';
    } else {
      form.control.markAllAsTouched();
    }
  }

  showPassword = false;

  get eyeIconPath(): string {
    return this.showPassword ? 'visible-password.png' : 'invisible-password.png';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  //Search System
  searchText = '';

  constructor() {
    this.searchText = this.productService.searchQuery();

    effect(() => {
      this.searchText = this.productService.searchQuery();
    });

    effect(() => {
      if (this.favoriteService.isFavoritesOpen() && !this.isFavoritesOpen) {
        void this.openFavorites();
      }
    });
  }

  searchProducts() {
    if (this.searchText.trim()) {
      this.productService.setSearchText(this.searchText.trim());
      return this.router.navigate(['/search']);
    } else {
      return;
    }
  } 
  //End Part Search System

  isFavoritesOpen = false;
  favoriteProducts: any[] = [];

  async openFavorites() {
    this.isFavoritesOpen = true;
    document.body.style.overflow = 'hidden';
    this.isLoading.set(true);

    const favoriteIds = this.favoriteService.getFavorites();

    this.favoriteProducts = this.productService
      .getProducts()
      .filter(product => favoriteIds.includes(product.id));

    await Promise.all([
      this.isLoading(),
      new Promise(resolve => setTimeout(resolve, 1200))
    ]);

    this.isLoading.set(false);  
  }

  closeFavorites() {
    this.isFavoritesOpen = false;
    this.favoriteService.isFavoritesOpen.set(false);
    document.body.style.overflow = '';
  }

  removeFromFavorites(id: number) {
    this.favoriteService.removeFavorite(id);

    this.favoriteProducts = this.favoriteProducts.filter(
      product => product.id !== id
    );
  }

  //Main Menu
  isMainMenuOpen = false;

  openMainMenu() {
    this.isMainMenuOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeMainMenu() {
    this.isMainMenuOpen = false;
    document.body.style.overflow = '';
  }

  openCompare() {
    this.productService.enableCompareMode();
    this.router.navigate(['/']);
  }
}