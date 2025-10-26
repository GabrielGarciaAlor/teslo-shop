import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '@products/services/product.service';
import { ProductCarrusel } from "@products/components/product-carrusel/product-carrusel";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarrusel],
  templateUrl: './product-page.html',
  styleUrl: './product-page.css'
})
export class ProductPage {
  activatedRoute: ActivatedRoute = inject(ActivatedRoute);

  productService = inject(ProductService);

  productIdSlug = this.activatedRoute.snapshot.params['idSlug'];

  productResource = rxResource({
    params: () => ({idSlug: this.productIdSlug }),
    stream: ({params}) => {
      return this.productService.getProductByIdSlug(params.idSlug);
    }
  })
}
