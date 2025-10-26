import { Component, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '@products/services/product.service';
import { map } from 'rxjs';
import { ProductDetails } from './product-details/product-details';

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetails],
  templateUrl: './product-admin-page.html',
  styleUrl: './product-admin-page.css'
})
export class ProductAdminPage {
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);
  productService = inject(ProductService);

  producId = toSignal(
    this.activatedRoute.params.pipe(map(params => params['id']))
  )

  productResource = rxResource({
    params: () => ({id: this.producId()}),
    stream: ({params}) => {
      return this.productService.getProductById(params.id)
    }
  });

  redirectEffect = effect(() => {
    if(this.productResource.error()) {
      this.router.navigate(['/admin/products']);
    }
  })
}
