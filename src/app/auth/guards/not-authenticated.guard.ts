import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { firstValueFrom } from 'rxjs';

export const NotAuthenticatedGuard: CanMatchFn = async(
  route: Route,
  segments: UrlSegment[]
) => {

  const authServie = inject(AuthService);
  const router = inject(Router);

  //lo vuelve como una promesa es decir espera a que el checkStatus devuelva algo
  const isAuthenticated = await firstValueFrom( authServie.checkStatus() );

  if( isAuthenticated ) {
    router.navigateByUrl('/');
    return false;
  }

  return true;
}
