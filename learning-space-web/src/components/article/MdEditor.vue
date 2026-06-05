<template>
  <div class="md-editor">
    <div ref="editorRef" class="editor-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Vditor from 'vditor'
import 'vditor/dist/index.css'

const props = defineProps<{
  modelValue: string
  height?: number
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const editorRef = ref<HTMLElement>()
let vditor: Vditor | null = null

onMounted(() => {
  vditor = new Vditor(editorRef.value!, {
    height: props.height || 500,
    mode: 'sv',
    placeholder: '开始写作...',
    theme: 'classic',
    toolbar: [
      'emoji',
      'headings',
      'bold',
      'italic',
      'strike',
      'link',
      '|',
      'list',
      'ordered-list',
      'check',
      'outdent',
      'indent',
      '|',
      'quote',
      'line',
      'code',
      'inline-code',
      'table',
      '|',
      'upload',
      'record',
      '|',
      'undo',
      'redo',
      '|',
      'fullscreen',
      'preview',
      'edit-mode',
      'outline',
      '|',
      {
        name: 'more',
        toolbar: [
          'both',
          'code-theme',
          'content-theme',
          'export',
          'devtools',
          'info',
          'help',
        ],
      },
    ],
    upload: {
      url: '/api/v1/upload/image',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      fieldName: 'file',
      max: 10 * 1024 * 1024,
      accept: 'image/*',
      success: (editor, msg) => {
        const response = JSON.parse(msg)
        if (response.code === 200) {
          const url = response.data
          vditor?.insertValue(`![image](${url})`)
        }
      },
    },
    cache: {
      enable: false,
    },
    input: (value) => {
      emit('update:modelValue', value)
    },
    after: () => {
      vditor?.setValue(props.modelValue)
    },
  })
})

watch(
  () => props.modelValue,
  (val) => {
    if (vditor && val !== vditor.getValue()) {
      vditor.setValue(val)
    }
  }
)

onBeforeUnmount(() => {
  vditor?.destroy()
})
</script>

<style scoped>
.md-editor {
  border: 1px solid var(--border-base);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.editor-container {
  width: 100%;
}
</style>
