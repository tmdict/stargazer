<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

import { provideDragDropRegistration, useDragDrop } from '@/composables/useDragDrop'

const { isDragging, hoveredHexId, hoveredGridId, setHoveredHex, dropHandled } = useDragDrop()

const boards = provideDragDropRegistration()

const detectHex = (x: number, y: number) => {
  const top = document.elementFromPoint(x, y)
  const [gridId, board] = [...boards].find(([, { element }]) => element.contains(top)) ?? []
  const hexId = board?.hexAt(x, y) ?? null
  setHoveredHex(hexId, hexId === null ? null : gridId)
}

// Global mouse tracking for hex detection during drag
const handleGlobalMouseMove = (event: MouseEvent) => {
  if (isDragging.value) detectHex(event.clientX, event.clientY)
}

// Track during dragover events for better coverage
const handleGlobalDragOver = (event: DragEvent) => {
  event.preventDefault()
  // Update hex detection during dragover as backup to mousemove
  if (isDragging.value) detectHex(event.clientX, event.clientY)
}

// Global drop handling for characters dropped outside valid hex tiles
const handleGlobalDrop = (event: DragEvent) => {
  event.preventDefault()

  // Check if drop was already handled by a hex tile
  if (dropHandled.value) {
    return
  }

  // Route to the board under the pointer (position-based detection).
  if (hoveredHexId.value !== null && hoveredGridId.value !== null) {
    boards.get(hoveredGridId.value)?.drop(event)
  }
}

onMounted(() => {
  // Add listeners to the document body to catch drops outside the grid
  document.addEventListener('drop', handleGlobalDrop)
  document.addEventListener('dragover', handleGlobalDragOver)
  // Add mouse tracking for hex detection during drag
  document.addEventListener('mousemove', handleGlobalMouseMove)
})

onUnmounted(() => {
  document.removeEventListener('drop', handleGlobalDrop)
  document.removeEventListener('dragover', handleGlobalDragOver)
  document.removeEventListener('mousemove', handleGlobalMouseMove)
})
</script>

<template>
  <div class="drag-drop-provider">
    <slot />
  </div>
</template>

<style scoped>
.drag-drop-provider {
  display: contents;
}
</style>
