import { defHttp } from '@/utils/http/axios';

enum Api {
  page = '/fee/bill/page',
  add = '/fee/bill/add',
  update = '/fee/bill/update',
  void = '/fee/bill/void',
  retrySplit = '/fee/bill/retry-split',
}

export function getFeeBillPage(params: Recordable) {
  return defHttp.get<Recordable>({ url: Api.page, params }, { errorMessageMode: 'message' });
}

export function addFeeBill(params: Recordable) {
  return defHttp.post({ url: Api.add, params }, { errorMessageMode: 'message' });
}

export function updateFeeBill(params: Recordable) {
  return defHttp.post({ url: Api.update, params }, { errorMessageMode: 'message' });
}

export function voidFeeBill(id: number | string) {
  return defHttp.post({ url: `${Api.void}/${id}` }, { errorMessageMode: 'message' });
}

export function retryBillSplit(orderNo: string) {
  return defHttp.post({ url: `${Api.retrySplit}/${orderNo}` }, { errorMessageMode: 'message' });
}
