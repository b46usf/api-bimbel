import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { encryptString, packEncrypted } from '../utils/crypto.util';
import { ENCRYPT_FIELDS_KEY } from '../decorators/encrypt-fields.decorator';

@Injectable()
export class EncryptionInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const fields = this.reflector.get<string[]>(ENCRYPT_FIELDS_KEY, context.getHandler());
    return next.handle().pipe(
      map((data) => {
        if (!fields || fields.length === 0) return data; // no encryption requested

        try {
          // if array of items, handle each
          if (Array.isArray(data)) {
            return data.map((item) => this.encryptFieldsOnObject(item, fields));
          }

          return this.encryptFieldsOnObject(data, fields);
        } catch (e) {
          return data;
        }
      }),
    );
  }

  private encryptFieldsOnObject(obj: any, fields: string[]) {
    if (obj == null || typeof obj !== 'object') return obj;
    const out = this.cloneForWrite(obj);
    for (const f of fields) {
      this.encryptAtPath(out, f.split('.').filter(Boolean));
    }
    return out;
  }

  private encryptAtPath(target: any, path: string[]) {
    if (!target || path.length === 0) return;

    if (Array.isArray(target)) {
      for (const item of target) {
        this.encryptAtPath(item, path);
      }
      return;
    }

    if (typeof target !== 'object') return;

    const [head, ...rest] = path;
    if (!head || !(head in target)) return;

    if (rest.length === 0) {
      if (target[head] === undefined) return;
      const val = target[head];
      const s = typeof val === 'string' ? val : JSON.stringify(val);
      target[head] = packEncrypted(encryptString(s));
      return;
    }

    target[head] = this.cloneForWrite(target[head]);
    this.encryptAtPath(target[head], rest);
  }

  private cloneForWrite(value: any): any {
    if (Array.isArray(value)) {
      return value.map((item) => this.cloneForWrite(item));
    }

    if (value && typeof value === 'object' && !(value instanceof Date)) {
      return { ...value };
    }

    return value;
  }
}
