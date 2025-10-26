import { Component, inject } from '@angular/core';
import { ProductCard } from '@products/components/product-card/product-card';
import { ProductService } from '../../../products/services/product.service';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Pagination } from "@shared/components/pagination/pagination";
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductCard, Pagination],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css'
})
export class HomePage {
  productService: ProductService = inject(ProductService);
  paginationService = inject(PaginationService);


  productResources = rxResource({
    params: () => ({page: this.paginationService.currentPage() - 1}),
    stream: ({ params }) => {
      return this.productService.getProducts({
        limit: 9,
        offset: params.page * 9,
        gender: ''
      });
    }
  });
}
