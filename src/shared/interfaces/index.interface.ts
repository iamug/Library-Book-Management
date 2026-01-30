import { ClsStore } from 'nestjs-cls';
import { ClsStoreKeys } from '../constants/index.constant';

export interface CustomClsStore extends ClsStore {
  [ClsStoreKeys.TraceId]: string;
}
