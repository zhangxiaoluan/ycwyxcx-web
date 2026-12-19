<template>
  <div class="flex p-4 renyuan-list">
    <div class="mr-3 w-1/5 min-w-[220px]">
      <BasicTree
        title="组织机构"
        :tree-data="treeData"
        :field-names="{ title: 'name', key: 'id', children: 'children' }"
        :selected-keys="selectedKeys"
        search
        ref="BasicTreeRef"
        @select="onTreeSelect"
        @expand="onTreeExpand"
      />
    </div>

    <div class="flex-1">
      <BasicTable @register="registerTable" />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, unref } from 'vue';
  import { BasicTree } from '@/components/Tree';
  import { BasicTable, useTable } from '@/components/Table';
  import { columns, searchFormSchema } from './data';
  import { communityUserPage, xiaoquPage, houseGridBuildings, houseGridRooms } from '@/api/Page/xiaoqu';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';

  /**
   * 四级懒加载树：组织 → 小区 → 楼栋 → 房间
   * 点哪级，右侧人员列表就过滤到哪级；房间节点显示绑定人数。
   */
  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const BasicTreeRef = ref<any>(null);
  /** key -> 节点元信息（type/rawId/loaded） */
  const nodeMap = reactive(new Map<string, any>());
  /** 当前选中节点对应的列表过滤参数 */
  const filterParams = ref<Record<string, string>>({});

  const [registerTable, { reload }] = useTable({
    title: '人员列表',
    api: (params) => {
      if (!filterParams.value.type) {
        return Promise.resolve({ records: [], total: 0 });
      }
      return communityUserPage({ ...params, ...filterParams.value.payload });
    },
    columns,
    formConfig: {
      labelWidth: 80,
      schemas: searchFormSchema,
      autoSubmitOnEnter: true,
    },
    isTreeTable: false,
    pagination: true,
    striped: true,
    useSearchForm: true,
    showTableSetting: true,
    bordered: true,
    showIndexColumn: false,
    canResize: false,
  });

  onMounted(() => {
    handleOrgList();
  });

  // ---------- 树构建 ----------

  function registerNode(node: any) {
    nodeMap.set(node.id, node);
    (node.children || []).forEach(registerNode);
  }

  function buildOrgNode(o: any): any {
    const node: any = {
      id: `o-${o.id}`,
      name: o.name,
      type: 'org',
      rawId: String(o.id),
      isLeaf: false,
      children: (o.children || []).map(buildOrgNode),
    };
    return node;
  }

  function communityNode(c: any): any {
    return {
      id: `c-${c.id}`,
      name: c.name,
      type: 'community',
      rawId: String(c.id),
      isLeaf: false,
      children: [],
      loaded: false,
    };
  }

  const handleOrgList = async () => {
    const res = await orgList({});
    const orgs = three(res);
    treeData.value = orgs.map(buildOrgNode);
    // 先注册组织节点，小区才能挂到对应组织下
    treeData.value.forEach(registerNode);

    // 小区一次性拉取，直接挂到各自 org_id 对应的组织节点下
    try {
      const page = await xiaoquPage({ page: 1, size: 100 });
      const communities = page?.records || [];
      communities.forEach((c: any) => {
        if (!c.orgId) return;
        const parent = nodeMap.get(`o-${c.orgId}`);
        if (parent) {
          const node = communityNode(c);
          parent.children = [...(parent.children || []), node];
          registerNode(node);
        }
      });
    } catch (e) {
      console.warn('加载小区节点失败', e);
    }

    // 默认选中第一个组织叶子节点（与其他页面一致）
    if (treeData.value.length > 0) {
      let target = treeData.value[0];
      // 只沿组织子级下钻，社区/楼栋节点不作为默认选中
      while (target?.children?.some((n: any) => n.type === 'org')) {
        target = target.children.find((n: any) => n.type === 'org');
      }
      selectedKeys.value = [target?.id];
      applyFilter(target);
    }
    await reload();
  };

  // ---------- 懒加载子节点 ----------

  async function loadChildren(node: any) {
    if (!node || node.loaded || node.type === 'org' || node.type === 'room') return;
    try {
      if (node.type === 'community') {
        const buildings = (await houseGridBuildings(node.rawId)) || [];
        node.children = buildings.map((b: any) => {
          const name = /栋$/.test(String(b.name || '')) ? b.name : `${b.name}栋`;
          return {
            id: `b-${b.buildingId}`,
            name,
            type: 'building',
            rawId: String(b.buildingId),
            isLeaf: false,
            children: [],
            loaded: false,
          };
        });
      } else if (node.type === 'building') {
        const rooms = (await houseGridRooms(node.rawId)) || [];
        node.children = rooms.map((r: any) => ({
          id: `r-${r.roomId}`,
          name: `${r.unit ? r.unit + '-' : ''}${r.roomNumber}${r.boundCount ? `（${r.boundCount}人）` : ''}`,
          type: 'room',
          rawId: String(r.roomId),
          isLeaf: true,
        }));
      }
      (node.children || []).forEach(registerNode);
      node.loaded = true;
    } catch (e) {
      console.warn('加载子节点失败', node?.id, e);
    }
  }

  // ---------- 选中与展开 ----------

  function applyFilter(node: any) {
    if (!node) {
      filterParams.value = { type: '' };
      return;
    }
    const payload: Record<string, string> = {};
    if (node.type === 'org') payload.orgId = node.rawId;
    if (node.type === 'community') payload.communityId = node.rawId;
    if (node.type === 'building') payload.buildingId = node.rawId;
    if (node.type === 'room') payload.roomId = node.rawId;
    filterParams.value = { type: node.type, payload };
  }

  async function onTreeSelect(keys: string[]) {
    selectedKeys.value = keys;
    const node = nodeMap.get(keys[0]);
    if (!node) {
      return;
    }
    await loadChildren(node);
    applyFilter(node);
    reload();
  }

  /** 点展开箭头但未选中时也加载子节点，避免展开空白 */
  async function onTreeExpand(_keys: string[], info: any) {
    const raw = info?.node;
    const key = raw?.eventKey ?? raw?.id;
    if (key) {
      await loadChildren(nodeMap.get(String(key)));
    }
  }
</script>

<style scoped lang="less">
  .renyuan-list {
    :deep .ant-tree {
      padding: 10px;
    }
    .vben-basic-table {
      padding: 0;
    }
  }
</style>
