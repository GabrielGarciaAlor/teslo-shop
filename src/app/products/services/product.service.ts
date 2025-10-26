import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product.interface';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

interface Options {
  limit: number;
  offset: number;
  gender: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({providedIn: 'root'})
export class ProductService {
  private _http = inject(HttpClient);
  private baseUrl: string = environment.baseUrl;

  private productsCache = new Map<string,ProductsResponse>();
  private productCache = new Map<string,Product>();

  getProducts(options: Options): Observable<ProductsResponse> {

    const {limit = 9, offset = 0, gender = ''} = options;

    const key = `${limit}-${offset}-${gender}`;

    if(this.productsCache.has(key)) {
      return of(this.productsCache.get(key)!);
    }

    return this._http.get<ProductsResponse>(`${this.baseUrl}/products`, {
      params: {
        limit,
        offset,
        gender
      }
    })
    .pipe(
      tap((resp) => console.log(resp)),
      tap((resp) => this.productsCache.set(key,resp)),
    )
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {

    if(this.productCache.has(idSlug)){
      return of(this.productCache.get(idSlug)!);
    }

    return this._http.get<Product>(`${this.baseUrl}/products/${idSlug}`)
    .pipe(tap(producto => this.productCache.set(idSlug, producto)));
  }

  getProductById(id: string): Observable<Product> {

    if(id === 'new') {
      return of(emptyProduct);
    }

    if(this.productCache.has(id)){
      return of(this.productCache.get(id)!);
    }

    return this._http.get<Product>(`${this.baseUrl}/products/${id}`)
    .pipe(tap(producto => this.productCache.set(id, producto)));
  }

  updateProduct(id: string, productLike: Partial<Product>,imageFileList?: FileList): Observable<Product> {

    const currentImages = productLike.images ?? [];

    return this.uploadLoadImages(imageFileList)
    .pipe(
      map(imageNames => ({
        ...productLike,
        images: [...currentImages, ...imageNames]
      })),
      switchMap((updateProduct) =>
        this._http.patch<Product>(`${this.baseUrl}/products/${id}`, updateProduct)
      ),
      tap((product) => this.updateProducCache(product))
    )
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    return this._http.post<Product>(`${this.baseUrl}/products`,productLike)
    .pipe(
      tap((product) => this.updateProducCache(product))
    );
  }

  updateProducCache(product:Product) {
    const id = product.id;
    this.productCache.set(id,product);

    this.productsCache.forEach(productsResponse => {
      productsResponse.products = productsResponse.products.map((currentProduct) => {
        return currentProduct.id === id ? product : currentProduct;
      });
    })
  }

  uploadLoadImages(images?: FileList): Observable<string[]> {
    if(!images) return of([]);

    //crear arreglo de observables todos deben terminar antes de continuar
    const uploadObservables = Array.from(images).map( imageFile => this.uploadImage(imageFile));

    return forkJoin(uploadObservables);
  }

  uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file',imageFile)

    return this._http.post<{fileName: string}>(`${this.baseUrl}/file/product`,formData)
    .pipe(
      map(resp => resp.fileName)
    );
  }

}
