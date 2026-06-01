<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('工人端应用启动')
})

onShow(() => {
  console.log('工人端应用显示')
})

onHide(() => {
  console.log('工人端应用隐藏')
})
</script>

<style>
/* 全局样式 */
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', sans-serif;
}

/* 重置默认样式 */
view, text, button {
  box-sizing: border-box;
}
</style>

