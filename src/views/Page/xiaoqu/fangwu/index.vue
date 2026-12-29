<template>
  <div class="flex p-4 fangwu-page">
    <!-- 左侧：组织机构树 -->
    <div class="mr-3 w-1/5 min-w-[220px]">
      <div class="h-full rounded-md bg-white p-2">
        <BasicTree
          title="组织机构"
          :tree-data="treeData"
          :field-names="{ title: 'name', key: 'id', children: 'children' }"
          :default-expand-all="true"
          :selected-keys="selectedKeys"
          search
          ref="BasicTreeRef"
          @select="onTreeSelect"
        />
      </div>
    </div>

    <!-- 右侧：全景浏览（小区卡片 → 楼栋卡片 → 房间网格） -->
    <div class="min-w-0 flex-1 rounded-md bg-white p-4">
      <!-- 面包屑导航 -->
      <div class="mb-4 flex items-center justify-between">
        <div class="flex flex-wrap items-center gap-1 text-sm">
          <span class="cursor-pointer text-blue-500 hover:underline" @click="backToOrg">
            {{ currentOrgName || '组织' }}
          </span>
          <template v-if="currentCommunity">
            <span class="text-gray-300">/</span>
            <span
              :class="
                level === 'room'
                  ? 'cursor-pointer text-blue-500 hover:underline'
                  : 'font-medium text-gray-900'
              "
              @click="level === 'room' && backToCommunity()"
            >
              {{ currentCommunity.name }}
            </span>
          </template>
          <template v-if="currentBuilding && level === 'room'">
            <span class="text-gray-300">/</span>
            <span class="font-medium text-gray-900">{{ currentBuilding.name }}栋</span>
          </template>
        </div>
        <a-button v-if="level === 'room'" size="small" @click="backToCommunity">
          返回楼栋
        </a-button>
      </div>

      <Spin :spinning="loading">
        <!-- 一级：小区卡片 -->
        <template v-if="level === 'community'">
          <div
            v-if="communities.length"
            class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          >
            <div
              v-for="c in communities"
              :key="c.id"
              class="cursor-pointer rounded-lg border border-gray-200 p-4 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              @click="openCommunity(c)"
            >
              <div class="flex items-center gap-2">
                <span class="inline-block h-8 w-1 rounded bg-blue-500"></span>
                <div class="min-w-0">
                  <div class="truncate text-base font-semibold">{{ c.name }}</div>
                  <div class="truncate text-xs text-gray-400">{{ c.address || '暂无地址' }}</div>
                </div>
              </div>
              <div class="mt-3 flex items-center gap-4 text-sm">
                <span
                  ><span class="text-xl font-bold text-blue-600">{{ c.totalBuildings ?? 0 }}</span>
                  <span class="text-gray-400"> 栋</span></span
                >
                <span
                  ><span class="text-xl font-bold text-blue-600">{{ c.totalUnits ?? 0 }}</span>
                  <span class="text-gray-400"> 户</span></span
                >
              </div>
              <div class="mt-1 text-xs text-gray-500">
                已入住 <b class="text-green-600">{{ c.boundUnits ?? 0 }}</b> 户
              </div>
              <div class="mt-2 truncate text-xs text-gray-400">
                物业：{{ c.propertyCompany || '-' }}
              </div>
            </div>
          </div>
          <Empty v-else :image="Empty.PRESENTED_IMAGE_SIMPLE" description="该组织下暂无小区" />
        </template>

        <!-- 二级：楼栋卡片 -->
        <template v-else-if="level === 'building'">
          <div class="mb-4 rounded-md bg-blue-50 px-4 py-3 text-sm text-gray-600">
            共 <b>{{ buildings.length }}</b> 栋 · <b>{{ totalRooms }}</b> 户 · 已入住
            <b class="text-green-600">{{ totalBound }}</b> 户 · 入住率
            <b class="text-green-600">{{ totalOccupancy }}%</b>
          </div>
          <div
            v-if="buildings.length"
            class="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6"
          >
            <div
              v-for="b in buildings"
              :key="b.buildingId"
              class="cursor-pointer rounded-lg border border-gray-200 p-4 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              @click="openBuilding(b)"
            >
              <div class="flex items-baseline justify-between">
                <span class="text-lg font-semibold">{{ b.name }}栋</span>
                <span class="text-xs text-gray-400">{{ b.buildingCode || '' }}</span>
              </div>
              <div class="mt-2">
                <span class="text-2xl font-bold">{{ b.roomCount ?? 0 }}</span>
                <span class="text-sm text-gray-400"> 户</span>
                <span class="ml-2 text-sm">
                  已入住 <b class="text-green-600">{{ b.boundCount ?? 0 }}</b>
                </span>
              </div>
              <Progress
                class="mt-1"
                :percent="occupancy(b)"
                size="small"
                :stroke-color="{ from: '#8fd68f', to: '#52c41a' }"
              />
              <div class="text-xs text-gray-400">
                {{ b.unitCount || '-' }} 单元 · {{ b.floorCount || '-' }} 层 ·
                {{ b.buildingType || '住宅' }}
              </div>
            </div>
          </div>
          <Empty v-else :image="Empty.PRESENTED_IMAGE_SIMPLE" description="该小区暂无楼栋" />
        </template>

        <!-- 三级：房间网格 -->
        <template v-else>
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm text-gray-600">
              共 <b>{{ rooms.length }}</b> 户 · 已入住
              <b class="text-green-600">{{ roomBoundCount }}</b> 户
              <template v-if="keyword">
                · 命中 <b class="text-blue-600">{{ hitCount }}</b> 户
              </template>
            </div>
            <div class="flex items-center gap-3">
              <Input
                v-model:value="keyword"
                allow-clear
                placeholder="搜索房间号 / 业主 / 住户姓名电话"
                style="width: 260px"
              />
              <div class="flex items-center gap-2 text-xs text-gray-500">
                <span class="legend legend-bound"></span>已入住
                <span class="legend legend-empty"></span>空置
                <span class="legend legend-disabled"></span>停用
              </div>
            </div>
          </div>

          <div class="unit-tabs mb-4">
            <div
              class="unit-tab"
              :class="{ active: selectedUnit === 'ALL' }"
              @click="selectedUnit = 'ALL'"
            >
              <span>全部单元</span>
              <span class="tab-sub">共 {{ unitGroups.length }} 个</span>
            </div>
            <div
              v-for="group in unitGroups"
              :key="group.unit"
              class="unit-tab"
              :class="{ active: selectedUnit === group.unit }"
              @click="selectedUnit = group.unit"
            >
              <span>{{ unitLabel(group.unit) }}</span>
              <span class="tab-sub" :class="{ 'active-sub': selectedUnit === group.unit }">
                {{ group.bound }}/{{ group.total }}
              </span>
            </div>
          </div>

          <div v-if="rooms.length">
            <div v-if="visibleUnitGroups.length" class="unit-grid">
              <div v-for="group in visibleUnitGroups" :key="group.unit" class="unit-card">
                <div class="unit-card-header">
                  <div class="flex items-center gap-2">
                    <span class="inline-block h-4 w-1 rounded bg-blue-500"></span>
                    <span class="text-sm font-semibold text-gray-800">{{
                      unitLabel(group.unit)
                    }}</span>
                  </div>
                  <div class="text-xs text-gray-500">
                    <template v-if="keyword.trim()">
                      命中 <b class="text-blue-600">{{ group.hit }}</b> / {{ group.total }} 户
                    </template>
                    <template v-else>
                      共 {{ group.total }} 户 · 已入住
                      <b class="text-green-600">{{ group.bound }}</b>
                    </template>
                  </div>
                </div>
                <div class="unit-card-body">
                  <div v-for="row in group.floors" :key="row.floor" class="floor-row">
                    <div class="floor-label">{{ row.floor }}F</div>
                    <div class="room-cells">
                      <Tooltip v-for="r in row.rooms" :key="r.roomId" :title="cellTooltip(r)">
                        <div class="room-cell" :class="cellClass(r)" @click="showRoom(r)">
                          {{ r.roomNumber }}
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Empty
              v-else
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
              :description="keyword.trim() ? '未找到匹配的房间' : '暂无单元数据'"
            />
          </div>
          <Empty v-else :image="Empty.PRESENTED_IMAGE_SIMPLE" description="该楼栋暂无房间" />
        </template>
      </Spin>
    </div>

    <!-- 房间详情弹窗（放在根节点内部：多根节点会导致 Transition 无法转场、页面白屏） -->
    <Modal v-model:open="roomModalOpen" :title="modalTitle" :footer="null" width="600px">
      <div v-if="currentRoom" class="text-sm">
        <div class="grid grid-cols-3 gap-x-4 gap-y-3">
          <div><span class="text-gray-400">房间号：</span>{{ currentRoom.roomNumber }}</div>
          <div><span class="text-gray-400">单元：</span>{{ currentRoom.unit || '-' }}</div>
          <div><span class="text-gray-400">楼层：</span>{{ currentRoom.floor ?? '-' }}</div>
          <div><span class="text-gray-400">户型：</span>{{ currentRoom.roomType || '-' }}</div>
          <div
            ><span class="text-gray-400">面积：</span
            >{{ currentRoom.area ? currentRoom.area + '㎡' : '-' }}</div
          >
          <div><span class="text-gray-400">朝向：</span>{{ currentRoom.orientation || '-' }}</div>
          <div
            ><span class="text-gray-400">状态：</span>{{ roomStatusText(currentRoom.status) }}</div
          >
          <div class="col-span-2">
            <span class="text-gray-400">登记业主：</span>{{ currentRoom.ownerName || '-' }}
            {{ currentRoom.ownerPhone ? '（' + currentRoom.ownerPhone + '）' : '' }}
          </div>
        </div>

        <div class="mt-4 mb-2 flex items-center gap-2">
          <span class="inline-block h-4 w-1 rounded bg-green-500"></span>
          <span class="font-medium">绑定住户（{{ (currentRoom.boundUsers || []).length }}）</span>
        </div>
        <table v-if="(currentRoom.boundUsers || []).length" class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-gray-200 text-gray-400">
              <th class="py-1.5 font-normal">姓名</th>
              <th class="py-1.5 font-normal">电话</th>
              <th class="py-1.5 font-normal">关系</th>
              <th class="py-1.5 font-normal">绑定时间</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="u in currentRoom.boundUsers"
              :key="u.bindingId"
              class="border-b border-gray-100"
            >
              <td class="py-1.5">{{ u.realName || '-' }}</td>
              <td class="py-1.5">{{ u.phone || '-' }}</td>
              <td class="py-1.5">
                <span :class="u.relationType === 1 ? 'text-blue-600' : 'text-gray-600'">
                  {{ relationText(u.relationType) }}
                </span>
              </td>
              <td class="py-1.5 text-gray-500">{{ u.bindingTime || '-' }}</td>
            </tr>
          </tbody>
        </table>
        <div v-else class="rounded-md bg-gray-50 py-3 text-center text-gray-400"
          >该房间暂无绑定住户</div
        >
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted, unref } from 'vue';
  import { Input, Modal, Tooltip, Progress, Empty, Spin } from 'ant-design-vue';
  import { BasicTree } from '@/components/Tree';
  import { orgList } from '@/api/sys/org';
  import { three } from '@/utils/three';
  import { houseGridCommunities, houseGridBuildings, houseGridRooms } from '@/api/Page/xiaoqu';

  type Level = 'community' | 'building' | 'room';

  const RELATION_MAP: Record<number, string> = { 1: '业主', 2: '家人', 3: '租客', 4: '其他' };
  const ROOM_STATUS_MAP: Record<number, string> = { 0: '停用', 1: '正常', 2: '已售', 3: '已出租' };

  // 组织树
  const treeData = ref<any[]>([]);
  const selectedKeys = ref<string[]>([]);
  const BasicTreeRef = ref<any>(null);
  const currentOrgId = ref<string | undefined>(undefined);
  const currentOrgName = ref('');

  // 三级浏览状态
  const level = ref<Level>('community');
  const currentCommunity = ref<any>(null);
  const currentBuilding = ref<any>(null);
  const communities = ref<any[]>([]);
  const buildings = ref<any[]>([]);
  const rooms = ref<any[]>([]);
  const loading = ref(false);

  // 搜索与详情
  const keyword = ref('');
  const selectedUnit = ref<string>('ALL');
  const roomModalOpen = ref(false);
  const currentRoom = ref<any>(null);

  const totalRooms = computed(() => buildings.value.reduce((s, b) => s + (b.roomCount || 0), 0));
  const totalBound = computed(() => buildings.value.reduce((s, b) => s + (b.boundCount || 0), 0));
  const totalOccupancy = computed(() =>
    totalRooms.value ? Math.round((totalBound.value / totalRooms.value) * 100) : 0,
  );
  const roomBoundCount = computed(
    () => rooms.value.filter((r) => r.status !== 0 && (r.boundCount || 0) > 0).length,
  );

  function occupancy(b: any) {
    return b.roomCount ? Math.round(((b.boundCount || 0) / b.roomCount) * 100) : 0;
  }

  function isMatch(r: any) {
    const kw = keyword.value.trim();
    if (!kw) return true;
    return (
      String(r.roomNumber || '').includes(kw) ||
      String(r.ownerName || '').includes(kw) ||
      String(r.ownerPhone || '').includes(kw) ||
      (r.boundUsers || []).some(
        (u: any) => String(u.realName || '').includes(kw) || String(u.phone || '').includes(kw),
      )
    );
  }

  const hitCount = computed(
    () => rooms.value.filter((r) => keyword.value.trim() && isMatch(r)).length,
  );

  function unitLabel(unit: string) {
    return unit === '0' ? '未分单元' : `${unit} 单元`;
  }

  /** 按单元分组：楼层倒序（高楼层在上），同层房号按数字自然序排列，附带户数/已入住/命中统计 */
  const unitGroups = computed(() => {
    const groups = new Map<string, Map<number, any[]>>();
    rooms.value.forEach((r) => {
      const unit = r.unit || '0';
      const floor = r.floor ?? 0;
      if (!groups.has(unit)) groups.set(unit, new Map());
      const floors = groups.get(unit)!;
      if (!floors.has(floor)) floors.set(floor, []);
      floors.get(floor)!.push(r);
    });
    return [...groups.entries()]
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]), undefined, { numeric: true }))
      .map(([unit, floors]) => {
        const floorRows = [...floors.entries()]
          .sort((a, b) => b[0] - a[0])
          .map(([floor, list]) => ({
            floor,
            rooms: [...list].sort((x, y) =>
              String(x.roomNumber || '').localeCompare(String(y.roomNumber || ''), undefined, {
                numeric: true,
              }),
            ),
          }));
        const allRooms = floorRows.flatMap((f) => f.rooms);
        const kw = keyword.value.trim();
        return {
          unit,
          total: allRooms.length,
          bound: allRooms.filter((r) => r.status !== 0 && (r.boundCount || 0) > 0).length,
          hit: kw ? allRooms.filter(isMatch).length : 0,
          floors: floorRows,
        };
      });
  });

  /** 横向卡片实际展示的单元：受顶部单元页签和搜索命中过滤 */
  const visibleUnitGroups = computed(() => {
    const kw = keyword.value.trim();
    return unitGroups.value.filter((g) => {
      if (selectedUnit.value !== 'ALL' && g.unit !== selectedUnit.value) return false;
      if (kw && g.hit === 0) return false;
      return true;
    });
  });

  function cellClass(r: any) {
    const classes: string[] = [];
    if (r.status === 0) {
      classes.push('room-disabled');
    } else if ((r.boundCount || 0) > 0) {
      classes.push('room-bound');
    } else {
      classes.push('room-empty');
    }
    if (keyword.value.trim()) {
      classes.push(isMatch(r) ? 'room-hit' : 'room-dim');
    }
    return classes;
  }

  function cellTooltip(r: any) {
    const users = (r.boundUsers || []).map((u: any) => u.realName || '').filter(Boolean);
    const parts = [
      `${r.roomNumber}（${r.unit ? r.unit + '单元' : '未分单元'} ${r.floor ?? '-'}层）`,
    ];
    parts.push(`业主：${r.ownerName || '-'}`);
    if (users.length) {
      parts.push(`住户：${users.join('、')}`);
    } else {
      parts.push('暂无绑定住户');
    }
    if (r.status === 0) parts.push('（已停用）');
    return parts.join('\n');
  }

  function relationText(t: number) {
    return RELATION_MAP[t] || '其他';
  }

  function roomStatusText(s: number) {
    return ROOM_STATUS_MAP[s] ?? '正常';
  }

  const modalTitle = computed(() =>
    currentRoom.value
      ? `${currentBuilding.value?.name || ''}栋 · ${currentRoom.value.roomNumber}`
      : '房间详情',
  );

  // ---------- 加载 ----------

  async function loadCommunities() {
    loading.value = true;
    try {
      communities.value = (await houseGridCommunities(currentOrgId.value)) || [];
    } finally {
      loading.value = false;
    }
  }

  async function openCommunity(c: any) {
    currentCommunity.value = c;
    level.value = 'building';
    loading.value = true;
    try {
      buildings.value = (await houseGridBuildings(c.id)) || [];
    } finally {
      loading.value = false;
    }
  }

  async function openBuilding(b: any) {
    currentBuilding.value = b;
    keyword.value = '';
    selectedUnit.value = 'ALL';
    level.value = 'room';
    loading.value = true;
    try {
      rooms.value = (await houseGridRooms(b.buildingId)) || [];
    } finally {
      loading.value = false;
    }
  }

  function backToOrg() {
    level.value = 'community';
    currentCommunity.value = null;
    currentBuilding.value = null;
    buildings.value = [];
    rooms.value = [];
    loadCommunities();
  }

  function backToCommunity() {
    level.value = 'building';
    currentBuilding.value = null;
    rooms.value = [];
    openCommunity(currentCommunity.value);
  }

  function showRoom(r: any) {
    currentRoom.value = r;
    roomModalOpen.value = true;
  }

  // ---------- 组织树 ----------

  function findNodeName(nodes: any[], id: string): string {
    for (const n of nodes || []) {
      if (String(n.id) === String(id)) return n.name;
      const hit = findNodeName(n.children || [], id);
      if (hit) return hit;
    }
    return '';
  }

  function onTreeSelect(keys: string[]) {
    selectedKeys.value = keys;
    currentOrgId.value = keys[0];
    currentOrgName.value = findNodeName(treeData.value, keys[0] || '');
    backToOrg();
  }

  onMounted(async () => {
    const res = await orgList({});
    const data = three(res);
    treeData.value = data;
    if (data.length > 0) {
      let targetNode = data[0] as any;
      while (targetNode?.children?.length > 0) {
        targetNode = targetNode.children[0];
      }
      selectedKeys.value = [targetNode?.id];
      currentOrgId.value = targetNode?.id;
      currentOrgName.value = targetNode?.name || '';
    }
    await loadCommunities();
    unref(BasicTreeRef)?.expandAll(true);
  });
</script>

<style scoped lang="less">
  .fangwu-page {
    height: calc(100vh - 120px);

    :deep .ant-tree {
      padding: 10px;
    }
  }

  .unit-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .unit-tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid #e5e7eb;
    background: #fff;
    font-size: 12px;
    color: #4b5563;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s;

    &:hover {
      border-color: #93c5fd;
      color: #2563eb;
    }

    &.active {
      background: #eff6ff;
      border-color: #60a5fa;
      color: #1d4ed8;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(37, 99, 235, 0.08);
    }
  }

  .tab-sub {
    font-size: 11px;
    font-weight: 400;
    color: #9ca3af;

    &.active-sub {
      color: #3b82f6;
    }
  }

  .unit-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
    align-items: start;
  }

  .unit-card {
    border: 1px solid #e8ecf2;
    border-radius: 10px;
    background: #fff;
    overflow: hidden;
    transition: box-shadow 0.2s;

    &:hover {
      box-shadow: 0 4px 14px rgba(22, 119, 255, 0.08);
    }
  }

  .unit-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 12px;
    background: #f8faff;
    border-bottom: 1px solid #eef2f7;
  }

  .unit-card-body {
    padding: 10px 12px 12px;
  }

  .floor-row {
    display: flex;
    align-items: center;
    gap: 8px;

    & + & {
      margin-top: 6px;
    }
  }

  .floor-label {
    width: 28px;
    flex-shrink: 0;
    text-align: right;
    font-size: 12px;
    color: #9ca3af;
    font-variant-numeric: tabular-nums;
  }

  .room-cells {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .room-cell {
    width: 54px;
    flex-shrink: 0;
    height: 32px;
    padding: 0 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    font-size: 13px;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.15s;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
    }
  }

  .room-bound {
    background: #f0fbe4;
    color: #389e0d;
    border-color: #b7eb8f;
  }

  .room-empty {
    background: #f5f5f5;
    color: #8c8c8c;
    border-color: #e5e5e5;
  }

  .room-disabled {
    background: #fff2e8;
    color: #d4380d;
    border-color: #ffbb96;
    text-decoration: line-through;
  }

  .room-hit {
    box-shadow: 0 0 0 2px #1677ff;
  }

  .room-dim {
    opacity: 0.25;
  }

  .legend {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 3px;
  }

  .legend-bound {
    background: #b7eb8f;
  }

  .legend-empty {
    background: #e5e5e5;
  }

  .legend-disabled {
    background: #ffbb96;
  }
</style>
