const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  // 关闭保存/编译时的 ESLint，避免 no-unused-vars 等规则阻塞 dev/build
  lintOnSave: false,
  transpileDependencies: true,
  devServer:{
    port: "8081", // 启动服务器端口号
    open: true, // 是否自动打开浏览器
  },
  css: {
    loaderOptions: {
      css: {
        // 不让 webpack 解析 CSS 中的绝对 URL 路径（/lk/ 下的静态资源）
        url: {
          filter: (url) => !url.startsWith('/')
        }
      }
    }
  }
})
