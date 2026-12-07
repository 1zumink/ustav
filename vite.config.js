import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, 'src')
const outDir = path.resolve(__dirname, 'docs')

const pages = {
  main: {
    file: 'index.html',
    chunks: ['/scripts/ustav.js']
  },
  styleguide: {
    file: 'styleguide.html',
    chunks: ['/scripts/styleguide.js']
  },
  articles: {
    file: 'articles.html',
    chunks: ['/scripts/ustav.js']
  },
  articleCalls: {
    file: 'article-calls.html',
    chunks: ['/scripts/ustav.js']
  },
  articleDot: {
    file: 'article-dot.html',
    chunks: ['/scripts/ustav.js']
  },
  articleTransfers: {
    file: 'article-transfers.html',
    chunks: ['/scripts/ustav.js']
  },
  articleRemote: {
    file: 'article-remote.html',
    chunks: ['/scripts/ustav.js']
  },
  articleVoice: {
    file: 'article-voice.html',
    chunks: ['/scripts/ustav.js']
  },
  articleChatbot: {
    file: 'article-chatbot.html',
    chunks: ['/scripts/ustav.js']
  },
  articleGames: {
    file: 'article-games.html',
    chunks: ['/scripts/ustav.js']
  },
  articleFamilyChat: {
    file: 'article-family-chat.html',
    chunks: ['/scripts/ustav.js']
  },
  glossary: {
    file: 'glossary.html',
    chunks: ['/scripts/ustav.js']
  },
  quizGrandchild: {
    file: 'quiz-grandchild.html',
    chunks: ['/scripts/ustav.js']
  },
  quizGrandma: {
    file: 'quiz-grandma.html',
    chunks: ['/scripts/ustav.js']
  },
  quizAi: {
    file: 'quiz-ai.html',
    chunks: ['/scripts/ustav.js']
  },
  about: {
    file: 'about.html',
    chunks: ['/scripts/ustav.js']
  },
  notFound: {
    file: '404.html',
    chunks: ['/scripts/ustav.js']
  }
}

const chunksByFile = Object.fromEntries(
  Object.values(pages).map(({ file, chunks }) => [file, chunks])
)

function pageChunksPlugin() {
  return {
    name: 'page-chunks',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const relFile = path
          .relative(root, ctx.filename)
          .split(path.sep)
          .join('/')
        const chunks = chunksByFile[relFile]
        if (!chunks) return html

        return {
          html,
          tags: chunks.map((src) => ({
            tag: 'script',
            attrs: { type: 'module', src },
            injectTo: 'body'
          }))
        }
      }
    }
  }
}

export default defineConfig(({ command }) => ({
  root,
  base: command === 'build' ? '/ustav/' : '/',
  plugins: [pageChunksPlugin()],
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(pages).map(([name, { file }]) => [
          name,
          path.resolve(root, file)
        ])
      )
    }
  },
  server: {
    open: true
  }
}))
