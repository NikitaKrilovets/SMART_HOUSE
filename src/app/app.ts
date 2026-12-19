import { Component, signal } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet
} from '@angular/router';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { ProductService } from './services/product-service';
import { firstValueFrom, timer } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  isLoading = signal(false);
  loadingStartTime = 0;
  private activeNavigationId?: number;

  constructor(
    private router: Router,
    private productService: ProductService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects === '/') {
        this.productService.clearSearch();
      }

      if (event instanceof NavigationStart) {
        this.activeNavigationId = event.id;
        this.isLoading.set(true);
        this.loadingStartTime = Date.now();
        void this.hideLoadingAfter(event.id, 2000);
      }

      if (
        (event instanceof NavigationEnd ||
          event instanceof NavigationCancel ||
          event instanceof NavigationError) &&
        event.id === this.activeNavigationId
      ) {
        const remainingTime = Math.max(0, 300 - (Date.now() - this.loadingStartTime));
        void this.hideLoadingAfter(event.id, remainingTime);
      }
    });
  }

  private async hideLoadingAfter(navigationId: number, delay: number): Promise<void> {
    await firstValueFrom(timer(delay));

    if (this.activeNavigationId === navigationId) {
      this.isLoading.set(false);
      this.activeNavigationId = undefined;
    }
  }
}