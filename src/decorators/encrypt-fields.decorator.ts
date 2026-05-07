import { SetMetadata } from '@nestjs/common';

export const ENCRYPT_FIELDS_KEY = 'encrypt_fields';

export const EncryptFields = (fields: string[]) => SetMetadata(ENCRYPT_FIELDS_KEY, fields);
