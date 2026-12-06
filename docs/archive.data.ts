import { generateSidebar } from '../.vitepress/theme/sidebar'

export default {
  watch: ['issue-*.md'],
  load() {
    return generateSidebar().filter(group => group.items?.[0]?.link?.startsWith('/docs/issue-'))
  }
}
