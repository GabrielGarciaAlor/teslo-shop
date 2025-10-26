import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '@products/services/product.service';
import { map } from 'rxjs';
import { ProductCard } from "@products/components/product-card/product-card";
import { Pagination } from "@shared/components/pagination/pagination";
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-gender-page',
  imports: [ProductCard, Pagination],
  templateUrl: './gender-page.html',
  styleUrl: './gender-page.css'
})
export class GenderPage {
  activatedRoute = inject(ActivatedRoute);
  productService: ProductService = inject(ProductService);

   paginationService = inject(PaginationService);

  gender = toSignal(
    this.activatedRoute.params.pipe(
      map(({gender}) => gender)
    )
  );

  productResources = rxResource({
    params: () => ({gender: this.gender(), page: this.paginationService.currentPage() - 1}),
    stream: ({ params }) => {
      return this.productService.getProducts({
        limit: 9,
        offset:params.page * 9,
        gender: params.gender
      });
    }
  });
}
