import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { ProductComponent } from './components/product-component/product-component';
import { ProductDescription } from './components/product-description/product-description';

export const routes: Routes = [
    {
    path: '',
    component: Home
    },
    
    {
    path: 'search',
    component: ProductComponent
    },

    {
    path: 'product/:brand',
    component: ProductComponent
    },
    
    { path: 'product-description/:id', 
    component: ProductDescription 
    },

];
