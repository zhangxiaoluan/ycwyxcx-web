import { defHttp } from '@/utils/http/axios';

enum Api {
  operationLogPage = `/system/operation-log/page`,

  // 前台菜单（小程序）
  frontMenuPage = `/system/front/menu/page`,
  frontMenuAdd = `/system/front/menu`,
  frontMenuEdit = `/system/front/menu`,
  frontMenuDel = `/system/front/menu`,
  frontMenuAll = `/system/front/menu/list`,
  frontRoleMenuPage = `/system/front/role/menu/page`,
  frontRoleMenuAdd = `/system/front/role/menu`,
  frontRoleMenuDel = `/system/front/role/menu`,
  frontMenuStatus = `/system/front/menu/status`,
}

export function operationLogPage(params) {
  const { current, ...rest } = params || {};
  return defHttp.post({ url: Api.operationLogPage, params: { ...rest, page: current || 1 } }, { errorMessageMode: 'message' });
}

// 前台菜单分页
export function frontMenuPage(params) {
  return defHttp.get({ url: Api.frontMenuPage, params: params }, { errorMessageMode: 'message' });
}

// 新增前台菜单
export function frontMenuAdd(params) {
  return defHttp.post({ url: Api.frontMenuAdd, params: params }, { errorMessageMode: 'message' });
}

// 更新前台菜单
export function frontMenuEdit(params) {
  return defHttp.put({ url: Api.frontMenuEdit, params: params }, { errorMessageMode: 'message' });
}

// 删除前台菜单
export function frontMenuDel(id) {
  return defHttp.delete({ url: Api.frontMenuDel + '/' + id }, { errorMessageMode: 'message' });
}

// 全部前台菜单（授权抽屉用）
export function frontMenuAll() {
  return defHttp.get({ url: Api.frontMenuAll }, { errorMessageMode: 'message' });
}

// 显示/隐藏前台菜单（隐藏后小程序端不再下发）
export function frontMenuStatus(params: { id: string | number; status: number }) {
  const query = `?id=${params.id}&status=${params.status}`;
  return defHttp.post({ url: Api.frontMenuStatus + query }, { errorMessageMode: 'message' });
}

// 角色-菜单绑定列表
export function frontRoleMenuPage(params) {
  return defHttp.get({ url: Api.frontRoleMenuPage, params: params }, { errorMessageMode: 'message' });
}

// 新增角色-菜单绑定
export function frontRoleMenuAdd(params) {
  return defHttp.post({ url: Api.frontRoleMenuAdd, params: params }, { errorMessageMode: 'message' });
}

// 删除角色-菜单绑定
export function frontRoleMenuDel(id) {
  return defHttp.delete({ url: Api.frontRoleMenuDel + '/' + id }, { errorMessageMode: 'message' });
}
