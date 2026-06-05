<template>
  <div class="article-editor-page">
    <div class="editor-header">
      <el-input
        v-model="form.title"
        placeholder="请输入文章标题"
        size="large"
        class="title-input"
      />
      <div class="header-actions">
        <el-button @click="$router.back()">取消</el-button>
        <el-button @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" @click="handlePublish" :loading="publishing">
          发布文章
        </el-button>
      </div>
    </div>

    <div class="editor-container">
      <div class="editor-main">
        <MdEditor v-model="form.contentMd" :height="600" />
      </div>

      <aside class="editor-sidebar">
        <div class="sidebar-section">
          <h3>文章设置</h3>

          <el-form label-position="top">
            <el-form-item label="文章摘要">
              <el-input
                v-model="form.summary"
                type="textarea"
                :rows="3"
                placeholder="请输入文章摘要（可选，不填会自动截取）"
              />
            </el-form-item>

            <el-form-item label="封面图">
              <el-input
                v-model="form.cover"
                placeholder="请输入封面图URL"
              />
              <div class="cover-preview" v-if="form.cover">
                <img :src="form.cover" alt="封面预览" />
              </div>
            </el-form-item>

            <el-form-item label="文章分类">
              <el-cascader
                v-model="form.categoryIds"
                :options="categoryOptions"
                :props="{ multiple: true, checkStrictly: true, value: 'id', label: 'name' }"
                placeholder="选择分类"
                clearable
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item label="文章标签">
              <div class="tag-input-container">
                <el-tag
                  v-for="tag in form.tagNames"
                  :key="tag"
                  closable
                  @close="removeTag(tag)"
                >
                  {{ tag }}
                </el-tag>
                <el-input
                  v-if="tagInputVisible"
                  ref="tagInputRef"
                  v-model="tagInputValue"
                  size="small"
                  @keyup.enter="handleTagConfirm"
                  @blur="handleTagConfirm"
                  style="width: 100px"
                />
                <el-button v-else size="small" @click="showTagInput">
                  + 添加标签
                </el-button>
              </div>
            </el-form-item>

            <el-form-item label="可见性">
              <el-radio-group v-model="form.status">
                <el-radio :label="1">公开</el-radio>
                <el-radio :label="2">仅自己可见</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { InputInstance } from 'element-plus'
import MdEditor from '@/components/article/MdEditor.vue'
import { createArticle, updateArticle, getArticleBySlug } from '@/api/article'
import { getCategories } from '@/api/category'
import type { ArticleRequest } from '@/api/article'
import type { Category } from '@/api/category'

const router = useRouter()
const route = useRoute()

const isEdit = computed(() => !!route.params.id)
const articleId = ref<number | null>(null)
const publishing = ref(false)

const form = reactive({
  title: '',
  contentMd: '',
  summary: '',
  cover: '',
  categoryIds: [] as number[],
  tagNames: [] as string[],
  status: 1,
})

const categoryOptions = ref<Category[]>([])
const tagInputVisible = ref(false)
const tagInputValue = ref('')
const tagInputRef = ref<InputInstance>()

async function fetchCategories() {
  try {
    const res = await getCategories()
    categoryOptions.value = res.data
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

async function fetchArticle() {
  if (!route.params.id) return

  try {
    const res = await getArticleBySlug(route.params.id as string)
    const article = res.data
    articleId.value = article.id
    form.title = article.title
    form.contentMd = article.contentMd
    form.summary = article.summary || ''
    form.cover = article.cover || ''
    form.status = article.status
    // 回填分类
    if (article.categories?.length) {
      form.categoryIds = article.categories.map((c: any) => c.id)
    }
    // 回填标签
    if (article.tags?.length) {
      form.tagNames = article.tags.map((t: any) => t.name)
    }
  } catch (error) {
    console.error('Failed to fetch article:', error)
    ElMessage.error('文章不存在')
    router.back()
  }
}

function removeTag(tag: string) {
  form.tagNames = form.tagNames.filter(t => t !== tag)
}

function showTagInput() {
  tagInputVisible.value = true
  nextTick(() => {
    tagInputRef.value?.focus()
  })
}

function handleTagConfirm() {
  if (tagInputValue.value) {
    if (!form.tagNames.includes(tagInputValue.value)) {
      form.tagNames.push(tagInputValue.value)
    }
  }
  tagInputVisible.value = false
  tagInputValue.value = ''
}

function validateForm(): boolean {
  if (!form.title.trim()) {
    ElMessage.warning('请输入文章标题')
    return false
  }
  if (!form.contentMd.trim()) {
    ElMessage.warning('请输入文章内容')
    return false
  }
  if (form.categoryIds.length === 0) {
    ElMessage.warning('请选择至少一个分类')
    return false
  }
  return true
}

async function handleSaveDraft() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入文章标题')
    return
  }

  const data: ArticleRequest = {
    title: form.title,
    contentMd: form.contentMd || ' ',
    summary: form.summary,
    cover: form.cover,
    categoryIds: form.categoryIds,
    tagNames: form.tagNames,
    status: 0, // Draft
  }

  try {
    if (isEdit.value && articleId.value) {
      await updateArticle(articleId.value, data)
    } else {
      const res = await createArticle(data)
      articleId.value = res.data.id
    }
    ElMessage.success('草稿已保存')
  } catch (error) {
    console.error('Failed to save draft:', error)
  }
}

async function handlePublish() {
  if (!validateForm()) return

  publishing.value = true
  try {
    const data: ArticleRequest = {
      title: form.title,
      contentMd: form.contentMd,
      summary: form.summary,
      cover: form.cover,
      categoryIds: form.categoryIds,
      tagNames: form.tagNames,
      status: form.status,
    }

    let res
    if (isEdit.value && articleId.value) {
      res = await updateArticle(articleId.value, data)
    } else {
      res = await createArticle(data)
    }

    ElMessage.success('发布成功')
    router.push(`/article/${res.data.slug}`)
  } catch (error) {
    console.error('Failed to publish article:', error)
  } finally {
    publishing.value = false
  }
}

onMounted(() => {
  fetchCategories()
  if (isEdit.value) {
    fetchArticle()
  }
})
</script>

<style scoped>
.article-editor-page {
  padding: 20px 0;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: var(--editor-header-bg);
  padding: 16px 24px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
}

.title-input {
  flex: 1;
  margin-right: 20px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.editor-container {
  display: flex;
  gap: 24px;
}

.editor-main {
  flex: 1;
  min-width: 0;
}

.editor-sidebar {
  width: 320px;
  flex-shrink: 0;
}

.sidebar-section {
  background: var(--editor-sidebar-bg);
  border-radius: var(--radius-lg);
  padding: 24px;
  border: 1px solid var(--border-light);
}

.sidebar-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
}

.cover-preview {
  margin-top: 12px;
  border-radius: var(--radius-base);
  overflow: hidden;
  max-height: 160px;
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tag-input-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

@media (max-width: 768px) {
  .editor-container {
    flex-direction: column;
  }

  .editor-sidebar {
    width: 100%;
  }
}
</style>
