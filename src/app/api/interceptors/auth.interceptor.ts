import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Telegram } from '../../telegram/telegram';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tgService = inject(Telegram);
  if (tgService.tg !== null) {
    const initData = tgService.tg.initData;

    const modifiedReq = req.clone({
      setHeaders: {
        Authorization: `tma ${initData}`,
      },
    });
    return next(modifiedReq);
  } else {
    const modifiedReq = req.clone({
      setHeaders: {
        Authorization: `tma auth_date=1796132797&user=%7B%22id%22%3A123456789%2C%22first_name%22%3A%22John%22%2C%22last_name%22%3A%22%22%2C%22username%22%3A%22grr%22%2C%22photo_url%22%3A%22bvbgfb%22%7D&hash=e3cc531969e2d28bcfefc1913f4e881a434e3440a0c7d4a9eb6a664dc511c330`,
      },
    });
    return next(modifiedReq);
  }
};
