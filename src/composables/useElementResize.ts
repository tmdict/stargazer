import { onMounted, onUnmounted, toValue, watch, type MaybeRefOrGetter } from 'vue'

/* Runs `onResize` when `target` appears and after each change of its size. A
 * resize applies on the next frame, so whatever `onResize` resizes never lands
 * inside the observer's own callback. */
export function useElementResize(
  target: MaybeRefOrGetter<HTMLElement | undefined>,
  onResize: () => void,
): void {
  let frame = 0
  const schedule = (): void => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(onResize)
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)

  // The target can render after mount (a shared board's card waits on its link).
  onMounted(() => {
    watch(
      () => toValue(target),
      (el, previous) => {
        if (previous) observer?.unobserve(previous)
        if (!el) return
        onResize()
        observer?.observe(el)
      },
      { immediate: true, flush: 'post' },
    )
  })

  onUnmounted(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
  })
}
