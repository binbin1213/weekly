import { defineConfig } from 'vitepress'
import { siteUrl } from '../scripts/site-url'
import { generateSidebar } from './theme/sidebar'
import { getLatestIssueNumber } from '../scripts/get-latest-issue'

// 动态获取最新期号
const latestIssue = getLatestIssueNumber()
const latestIssueLink = `/docs/issue-${latestIssue}`

export default defineConfig({
  title: '科技爱好者周刊',
  description: '记录每周值得分享的科技内容，周五发布',
  lang: 'zh-CN',
  srcExclude: ['CLAUDE.md', 'guides/**'],
  
  head: [
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '144x144', href: '/logo.png' }],
    ['link', { rel: 'shortcut icon', href: '/favicon-16.png' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'RSS Feed', href: '/feed.xml' }],
    ['meta', { name: 'theme-color', content: '#3B82F6' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '科技爱好者周刊' }],
    ['meta', { property: 'og:description', content: '记录每周值得分享的科技内容' }]
  ],

  themeConfig: {
    logo: '/logo.png',
    
    nav: [
      { text: '首页', link: '/' },
      { text: '最新期刊', link: latestIssueLink },
      { text: '年份归档', link: '/docs' },
      {
        text: '资源',
        items: [
          { text: '免费软件', link: '/docs/free-software' },
          { text: '免费图片', link: '/docs/free-photos' },
          { text: '免费音乐', link: '/docs/free-music' }
        ]
      },
      { text: 'RSS订阅', link: '/feed.xml' }
    ],

    sidebar: generateSidebar(),

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ruanyf/weekly' }
    ],

    footer: {
      message: '基于 MIT 许可发布',
      copyright: '原作者：阮一峰 | 本站自动化构建'
    },

    outline: {
      label: '页面导航',
      level: [2, 3]
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式'
  },

  lastUpdated: true,
  cleanUrls: true,
  
  // 忽略死链接检查（原文章中可能包含失效链接）
  ignoreDeadLinks: true,

  sitemap: {
    hostname: siteUrl
  },

  markdown: {
    lineNumbers: false,
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    }
  }
})

