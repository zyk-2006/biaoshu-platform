<<template>
  <div class="outline-tree">
    <div class="tree-header">
      <el-icon><Document /></el-icon>
      <span>文档大纲</span>
    </div>
    <el-scrollbar class="tree-body">
      <el-empty v-if="outline.length === 0" description="暂无大纲" :image-size="60" />
      <div v-else class="tree-nodes">
        <template v-for="node in outline" :key="node.id">
          <div class="node level-1" :class="{ active: activeId === node.id }" @click="activate(node.id)">
            <el-icon><FolderOpened v-if="node.children?.length" /><Document v-else /></el-icon>
            {{ node.text }}
          </div>
          <template v-for="c2 in node.children" :key="c2.id">
            <div class="node level-2" :class="{ active: activeId === c2.id }" @click="activate(c2.id)">
              <el-icon><DocumentCopy /></el-icon>{{ c2.text }}
            </div>
            <div v-for="c3 in c2.children" :key="c3.id" class="node level-3" :class="{ active: activeId === c3.id }" @click="activate(c3.id)">
              <el-icon><Memo /></el-icon>{{ c3.text }}
            </div>
          </template>
        </template>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Document, DocumentCopy, FolderOpened, Memo } from '@element-plus/icons-vue'

defineProps({ outline: { type: Array, default: () => [] } })
const emit = defineEmits(['scroll'])
const activeId = ref('')

const activate = (id) => {
  activeId.value = id
  emit('scroll', id)
}
</script>

<style scoped lang="scss">
.outline-tree { height: 100%; display: flex; flex-direction: column; background: #fff; border-right: 1px solid #e4e7ed; }
.tree-header { padding: 12px 16px; font-weight: 600; font-size: 14px; border-bottom: 1px solid #e4e7ed; display: flex; align-items: center; gap: 8px; background: #f5f7fa; }
.tree-body { flex: 1; padding: 8px 0; }
.tree-nodes {
  .node { padding: 8px 16px; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 6px; border-left: 3px solid transparent; transition: all .2s;
    &:hover { background: #f5f7fa; color: #409eff; }
    &.active { background: #ecf5ff; color: #409eff; border-left-color: #409eff; font-weight: 500; }
    &.level-1 { font-weight: 500; color: #303133; }
    &.level-2 { padding-left: 32px; }
    &.level-3 { padding-left: 48px; font-size: 12px; color: #909399; }
  }
}
</style>