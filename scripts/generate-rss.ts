import { execFileSync } from 'node:child_process'
import { Feed } from 'feed'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { siteUrl } from './site-url'

interface Article {
  title: string
  link: string
  description: string
  content: string
  date: Date
  issueNumber: number
}

/**
 * 生成 RSS Feed
 */
async function generateRSS() {
  const docsDir = path.resolve(process.cwd(), 'docs')
  const outputPath = path.resolve(process.cwd(), '.vitepress/dist/feed.xml')

  // 创建 Feed 实例
  const feed = new Feed({
    title: '科技爱好者周刊',
    description: '记录每周值得分享的科技内容，周五发布\n\nfeedId:201506091313074176+userId:99005074169381888',
    id: siteUrl,
    link: siteUrl,
    language: 'zh-CN',
    image: `${siteUrl}/logo.png`,
    favicon: `${siteUrl}/favicon-32.png`,
    copyright: '原作者：阮一峰',
    updated: new Date(),
    generator: 'Feed for Node.js',
    feedLinks: {
      rss: `${siteUrl}/feed.xml`,
      atom: `${siteUrl}/atom.xml`,
      json: `${siteUrl}/feed.json`
    },
    author: {
      name: '阮一峰',
      link: 'https://www.ruanyifeng.com/'
    }
  })

  // 获取最新 20 期
  const latestArticles = getArticles(docsDir)
  
  // 添加文章到 Feed
  latestArticles.forEach(article => {
    feed.addItem({
      title: article.title,
      id: article.link,
      link: article.link,
      description: article.description,
      content: article.content,
      date: article.date,
      author: [{
        name: '阮一峰',
        link: 'https://www.ruanyifeng.com/'
      }]
    })
  })

  // 确保输出目录存在
  const outputDir = path.dirname(outputPath)
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  // 输出 RSS 文件
  fs.writeFileSync(outputPath, feed.rss2())
  console.log('✅ RSS Feed 生成成功:', outputPath)

  // 同时生成 Atom 和 JSON 格式
  fs.writeFileSync(outputPath.replace('feed.xml', 'atom.xml'), feed.atom1())
  fs.writeFileSync(outputPath.replace('feed.xml', 'feed.json'), feed.json1())
  console.log('✅ Atom 和 JSON Feed 也已生成')
}

/**
 * 获取最新 20 期
 */
function getArticles(docsDir: string): Article[] {
  const files = fs.readdirSync(docsDir)
  const issueFiles = files
    .filter(file => /^issue-\d+\.md$/.test(file))
    .sort((a, b) => {
      const numA = parseInt(a.match(/issue-(\d+)\.md/)?.[1] || '0')
      const numB = parseInt(b.match(/issue-(\d+)\.md/)?.[1] || '0')
      return numB - numA // 降序排列
    })
    .slice(0, 20)

  const dates = getPublicationDates()
  const articles: Article[] = []

  for (const file of issueFiles) {
    const filePath = path.join(docsDir, file)
    const issueNumber = parseInt(file.match(/issue-(\d+)\.md/)?.[1] || '0')
    
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const { content } = matter(fileContent)

    // 提取标题
    let title = `第 ${issueNumber} 期`
    const titleMatch = content.match(/^#\s+(.+)$/m)
    if (titleMatch) {
      title = titleMatch[1].trim()
    }

    // 提取描述（取第一段内容）
    const paragraphs = content
      .split('\n\n')
      .filter(p => p.trim() && !p.startsWith('#') && !p.startsWith('!'))
    const description = paragraphs[0]?.substring(0, 200) || title

    // 获取文章日期
    const date = dates.get(`docs/${file}`)
    if (!date) {
      throw new Error(`无法从 Git 历史查到 ${file} 的发布日期`)
    }

    articles.push({
      title,
      link: `${siteUrl}/docs/issue-${issueNumber}`,
      description: description.replace(/[*_`]/g, ''),
      content: convertMarkdownToHtml(content),
      date,
      issueNumber
    })
  }

  return articles
}

function getPublicationDates(): Map<string, Date> {
  const git = (args: string[]) => execFileSync('git', args, { encoding: 'utf-8' }).trim()
  if (git(['rev-parse', '--is-shallow-repository']) === 'true') {
    const revision = git(['rev-parse', 'HEAD'])
    execFileSync('git', ['fetch', '--unshallow', 'https://github.com/binbin1213/weekly.git', revision], {
      stdio: 'inherit'
    })
  }

  const history = git(['log', '--reverse', '--diff-filter=A', '--format=@%aI', '--name-only',
    '--', 'docs/issue-*.md'])
  const dates = new Map<string, Date>()
  let date: Date | undefined
  for (const line of history.split('\n')) {
    if (line.startsWith('@')) {
      date = new Date(line.slice(1))
    } else if (line && date && !dates.has(line)) {
      dates.set(line, date)
    }
  }
  return dates
}

/**
 * 简单的 Markdown 到 HTML 转换
 */
function convertMarkdownToHtml(markdown: string): string {
  let html = markdown
  
  // 转换标题
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>')
  
  // 转换图片
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')
  
  // 转换链接
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

  // 转换粗体
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  
  // 转换斜体
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
  
  // 转换段落
  html = html.replace(/\n\n/g, '</p><p>')
  html = `<p>${html}</p>`
  
  return html
}

// 运行脚本
generateRSS().catch(error => {
  console.error(error)
  process.exitCode = 1
})

