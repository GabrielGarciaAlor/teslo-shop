import { inject } from "@angular/core";
import { CanMatchFn, Route, Router, UrlSegment } from "@angular/router";
import { AuthService } from "@auth/services/auth.service";
import { firstValueFrom } from "rxjs";


export const IsAdminGuard: CanMatchFn = async(
  route: Route,
  segments: UrlSegment[]
) => {

  const authServie = inject(AuthService);

  //lo vuelve como una promesa es decir espera a que el checkStatus devuelva algo
  const isAuthenticated = await firstValueFrom( authServie.checkStatus() );

  return authServie.isAdmin();
}
