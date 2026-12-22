import { defHttp } from '@/utils/http/axios';

enum Api {
  page = '/payment/wechat-merchant/page',
  add = '/payment/wechat-merchant/add',
  update = '/payment/wechat-merchant/update',
  delete = '/payment/wechat-merchant/delete',
  test = '/payment/wechat-merchant/test',
  bindCommunity = '/payment/wechat-merchant/bind-community',
  unbindCommunity = '/payment/wechat-merchant/unbind-community',
  communityBinding = '/payment/wechat-merchant/community-binding',
}

export function getWechatMerchantPage(params: Recordable) {
  return defHttp.get<Recordable>({ url: Api.page, params }, { errorMessageMode: 'message' });
}

export function addWechatMerchant(params: Recordable) {
  return defHttp.post({ url: Api.add, params }, { errorMessageMode: 'message' });
}

export function updateWechatMerchant(params: Recordable) {
  return defHttp.post({ url: Api.update, params }, { errorMessageMode: 'message' });
}

export function deleteWechatMerchant(id: number | string) {
  return defHttp.post({ url: `${Api.delete}/${id}` }, { errorMessageMode: 'message' });
}

export function testWechatMerchant(id: number | string) {
  return defHttp.post({ url: `${Api.test}/${id}` }, { errorMessageMode: 'message' });
}

export function bindCommunityMerchant(params: Recordable) {
  return defHttp.post({ url: Api.bindCommunity, params }, { errorMessageMode: 'message' });
}

export function unbindCommunityMerchant(params: Recordable) {
  return defHttp.post({ url: Api.unbindCommunity, params }, { errorMessageMode: 'message' });
}

export function getCommunityMerchantBinding(communityId: number | string) {
  return defHttp.get<Recordable>(
    { url: Api.communityBinding, params: { communityId } },
    { errorMessageMode: 'message' },
  );
}
