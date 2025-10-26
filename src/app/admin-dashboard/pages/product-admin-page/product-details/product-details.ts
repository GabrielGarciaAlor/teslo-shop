import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductCarrusel } from '@products/components/product-carrusel/product-carrusel';
import { Product } from '@products/interfaces/product.interface';
import { FormUtils } from '@utils/form.utils';
import { FormErrorLabel } from "@shared/components/form-error-label/form-error-label";
import { ProductService } from '@products/services/product.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-product-details',
  imports: [ProductCarrusel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  product = input.required<Product>();
  productService = inject(ProductService);
  router = inject(Router);

  wasSaved = signal(false);
  imagesFileList: FileList|undefined = undefined;
  tempImages = signal<string[]>([]);
  imagesToCarrusel = computed(() => {
    const currentProductImages = [...this.product().images, ...this.tempImages()];
    return currentProductImages;
  })

  fb = inject(FormBuilder);

  productForm = this.fb.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
  });


  sizes = ['XS','S','M','L','XL','XXL'];

  ngOnInit() {
    this.setFormValue(this.product());
  }

  setFormValue(formLike: Partial<Product>) {
    this.productForm.reset(this.product() as any);
    this.productForm.patchValue({tags: formLike.tags?.join(',')});
  }

  async onSubmit() {
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();
    if(!isValid) return;

    const formValue = this.productForm.value;

    const productLike: Partial<Product> = {
      ...(formValue as any),
      tags: formValue.tags?.toLowerCase().split(",").map(tag => tag.trim()) ?? []
    }

    if(this.product().id === 'new') {
      const product = await firstValueFrom(
        this.productService.createProduct( productLike, this.imagesFileList )
      );

      this.router.navigate(['/admin/products', product.id]);
    } else {
      const product = await firstValueFrom(
        this.productService.updateProduct(this.product().id,productLike, this.imagesFileList)
      );
    }

    this.wasSaved.set(true);
    setTimeout(() => {
      this.wasSaved.set(false);
    }, 3000);
  }

  onSizeClicked(size: string) {
    const currentSizes = this.productForm.value.sizes ?? [];
    if(currentSizes.includes(size)) {
      currentSizes.splice(currentSizes.indexOf(size),1);
    } else {
      currentSizes.push(size);
    }

    this.productForm.patchValue({ sizes:  currentSizes });

  }

  onFilesChange(event: Event) {
    const fileList = (event.target as HTMLInputElement).files;
    this.imagesFileList = fileList ?? undefined;

    this.tempImages.set([]);

    //crea un url para mostrar las imagenes cargadas localmente
    const imageUrls = Array.from(fileList ?? []).map( file => URL.createObjectURL(file));

    this.tempImages.set(imageUrls);

  }
}
