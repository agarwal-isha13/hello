import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import FontSize from './FontSize.vue'
import PrintButton from './PrintButton.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(FontSize),
      'doc-before': () => h(PrintButton),
    })
  },
}
