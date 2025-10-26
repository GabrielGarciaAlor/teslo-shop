import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthResponse } from '@auth/interfaces/auht-response.interface';
import { User } from '@auth/interfaces/user.interface';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';

const baseUrl = environment.baseUrl;

@Injectable({providedIn: 'root'})
export class AuthService {
  private _authStatus = signal<AuthStatus>('checking');
  private _user = signal<User|null>(null);
  private _token = signal<string|null>(localStorage.getItem('token'));

  private _http = inject(HttpClient);

  checkStatusResource = rxResource({
    stream: () => this.checkStatus()
  });


  authStatus = computed<AuthStatus>(() => {
    if(this._authStatus() === 'checking') return 'checking';

    if(this._user()) {
      return 'authenticated';
    }

    return 'not-authenticated';
  });

  user = computed<User|null>(() => this._user());
  token = computed<string|null>(() => this._token());
  isAdmin = computed<boolean>(() => this._user()?.roles.includes('admin') ?? false );

  login(email: string, password: string): Observable<boolean> {
    return this._http.post<AuthResponse>(`${baseUrl}/auth/login`,{
      email,
      password,
    }).pipe(
      map(resp => this.handledAuthSuccess(resp)),
      catchError(error => this.handledAuthError(error))
    )
  }

  checkStatus(): Observable<boolean> {
    const token = localStorage.getItem('token');

    if(!token) {
      this.logout();
      return of(false);
    }

    return this._http.get<AuthResponse>(`${ baseUrl }/auth/check-status`, {
      // headers: {
      //   Authorization: `Bearer ${token}`
      // }
    }).pipe(
      map(resp => this.handledAuthSuccess(resp)),
      catchError(error => this.handledAuthError(error))
    );
  }


  logout() {
    this._authStatus.set('not-authenticated');
    this._user.set(null);
    this._token.set(null);
    localStorage.clear();
  }

  private handledAuthSuccess( resp: AuthResponse ) {
    this._user.set(resp.user);
    this._authStatus.set('authenticated');
    this._token.set(resp.token);

    localStorage.setItem('token', resp.token);

    return true;
  }

  private handledAuthError(error: any) {
    this.logout();
    return of(false);
  }
}
