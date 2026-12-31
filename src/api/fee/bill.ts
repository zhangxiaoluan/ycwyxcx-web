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

// 楼栋/房间级联选择（新增账单选房号用）
export function buildingByCommunity(communityId: number | string) {
  return defHttp.get({ url: `/property/building/community/${communityId}` }, { errorMessageMode: 'message' });
}

export function roomsByBuilding(buildingId: number | string) {
  return defHttp.get({ url: `/property/room/building/${buildingId}` }, { errorMessageMode: 'message' });
}

// 组织树节点ID -> 反查关联小区（组织≠小区ID；后端已内置该接口，返回单个小区或失败）
export function communityByOrg(orgId: number | string) {
  return defHttp.get<Recordable>(
    { url: `/property/community/by-org/${orgId}` },
    { errorMessageMode: 'none' },
  );
}

// 批量生成物业费账单
export function batchPreview(params: Recordable) {
  return defHttp.post({ url: '/fee/bill/batch/preview', params }, { errorMessageMode: 'message' });
}

export function batchGenerate(params: Recordable) {
  return defHttp.post({ url: '/fee/bill/batch/generate', params }, { errorMessageMode: 'message' });
}
