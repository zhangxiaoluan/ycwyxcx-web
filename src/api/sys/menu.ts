import { defHttp } from '@/utils/http/axios';
import { getMenuListResultModel } from './model/menuModel';
import { ErrorMessageMode } from '#/axios';

enum Api {
  // 按当前登录管理员的角色过滤菜单（需先配置 t_system_role_menu + 管理员绑定角色）
  GetMenuList = '/system/menu/user-menu',
  MenuCommonApi = '/system/menu/common',
  MenuApi = '/system/menu',
}

/**
 * @description: Get user menu based on id
 */
export const getMenuList = () => {
  return defHttp.get<getMenuListResultModel>({ url: Api.GetMenuList });
};

// 删除菜单
export const deleteMenu = (params: any, mode: ErrorMessageMode = 'modal') => {
  return defHttp.delete<any>(
    {
      url: `${Api.MenuCommonApi}/${params.id}`,
    },
    {
      errorMessageMode: mode,
    },
  );
};

// 新增
export const saveMenu = (params: any, mode: ErrorMessageMode = 'modal') => {
  return defHttp.post<any>(
    {
      url: Api.MenuApi,
      params,
    },
    {
      errorMessageMode: mode,
    },
  );
};

// 编辑
export const updateMenu = (params: any, mode: ErrorMessageMode = 'modal') => {
  return defHttp.put<any>(
    {
      url: Api.MenuApi,
      params,
    },
    {
      errorMessageMode: mode,
    },
  );
};
