import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Check localStorage directly for the token to avoid race conditions
  // when AuthService signals haven't been initialized yet
  const token = localStorage.getItem('accessToken');
  
  console.log('Auth Interceptor - Token:', token ? 'Found' : 'Not Found');
  console.log('Auth Interceptor - URL:', req.url);

  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('Auth Interceptor - Added Authorization header');
    return next(cloned);
  }

  console.log('Auth Interceptor - No token, proceeding without auth');
  return next(req);
};
