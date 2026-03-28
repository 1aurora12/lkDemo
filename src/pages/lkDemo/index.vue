<template>
  <div class="lk-page" ref="page">
    <!-- 固定全屏背景视频 -->
    <div class="lk-video-box" :class="[videoVisible ? 'op1' : 'op0']" aria-hidden="true">
      <video
        ref="bgVideo"
        src="/lk/ipart02b_2.mp4"
        autoplay
        muted
        loop
        playsinline
        preload="metadata"
      ></video>
    </div>

    <lk-header />

    <main class="lk-main">
      <!-- 轮播图 -->
      <lk-banner />
      <!-- 生态展示 -->
      <lk-part01 @fan-complete="complateFan" ref="part01"/>
      <!-- 视频播放 -->
      <lk-part02 ref="part02" />
      <!-- 智慧力劲 -->
      <lk-part03 ref="part03" />
      <!-- 案例展示 -->
      <lk-part04 ref="part04" />
    </main>

    <lk-footer />
  </div>
</template>

<script>
import LkHeader  from './components/LkHeader.vue'
import LkBanner  from './components/LkBanner.vue'
import LkPart01  from './components/LkPart01.vue'
import LkPart02  from './components/LkPart02.vue'
import LkPart03  from './components/LkPart03.vue'
import LkPart04  from './components/LkPart04.vue'
import LkFooter  from './components/LkFooter.vue'

export default {
  name: 'LkDemo',
  components: { LkHeader, LkBanner, LkPart01, LkPart02, LkPart03, LkPart04, LkFooter },
  data() {
    return {
      videoVisible: false
    }
  },
  mounted() {
    document.documentElement.classList.add('lk-active')
    // 监听 part02 是否进入视口，控制背景视频显隐
    this.videoObserver = new IntersectionObserver(
      ([entry]) => {
        this.videoVisible = entry.isIntersecting
        const video = this.$refs.bgVideo
        if (!video) return
        if (entry.isIntersecting) {
          // 懒加载视频：进入视口才正式播放
          if (video.readyState === 0) video.load()
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.05 }
    )
    if (this.$refs.part02 && this.$refs.part02.$el) {
      this.videoObserver.observe(this.$refs.part02.$el)
    }
    // 全局滚轮监听：控制页面滚动锁
    window.addEventListener('wheel', this.handlePageScrollLock, { passive: false })
  },
beforeDestroy() {
    document.documentElement.classList.remove('lk-active')
  if (this.videoObserver) this.videoObserver.disconnect()
  window.removeEventListener('wheel', this.handlePageScrollLock)

  },
  methods: {
    complateFan() {
      const part02Top = this.$refs.part02.$el.offsetTop
      window.scrollTo({ top: part02Top, behavior: 'smooth' })
    },
    // 核心：页面滚动锁逻辑（仅桌面端+当前模块生效）
    handlePageScrollLock(e) {
      if (window.innerWidth <= 1024) return
      const part01Top = this.$refs.part01.$el.offsetTop + 2
      const part02Top = this.$refs.part02.$el.offsetTop
      if (window.scrollY >= part01Top && window.scrollY < part02Top) {
        this.$refs.part01.handleScrollCheck()
        this.$refs.part01.handleWheel(e)
      }
    },
  }
}
</script>

<!-- 全局样式：rem 体系 + 滚动条 + 基础重置（字体由 public/lk/fonts.css 提供） -->
<style>
/* 图标字体辅助类 */
.lk-ion {
  font-family: 'jrico' !important;
  display: inline-block;
  vertical-align: middle;
  font-style: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* vw-rem 响应体系：1rem = 100px @ 1920px宽 */
html.lk-active {
  font-size: 5.208333vw;
  /* 宽屏无横向溢出时不要 auto，否则易与隐藏滚动条叠加出右侧空白条 */
  overflow-x: hidden;
  scrollbar-gutter: auto;
}
/* 窗口小于 min 内容宽时需要横向滚动 */
@media only screen and (max-width: 1240px) {
  html.lk-active {
    overflow-x: auto;
  }
}
html.lk-active,
html.lk-active body {
  min-width: 1240px;
}
/* 大屏：100vw 与 body 的 100% 因滚动条槽位不一致时，抵消右侧留白（常见「隐藏滚动条后一道缝」） */
@media only screen and (min-width: 1241px) {
  html.lk-active body {
    margin-right: calc(-1 * (100vw - 100%));
  }
}
@media only screen and (max-width: 1240px) {
  html.lk-active { font-size: 64.58px; }
}
/* 平板：切回 px 体系，取消 min-width */
@media only screen and (max-width: 1024px) {
  html.lk-active,
  html.lk-active body {
    min-width: 0;
    font-size: 14px;
  }
}
@media only screen and (max-width: 760px) {
  html.lk-active,
  html.lk-active body {
    font-size: 16px;
  }
}

/* 全局 wrap */
html.lk-active .wrap {
  width: 16.9rem;
  margin-right: auto;
  margin-left: auto;
}
@media only screen and (max-width: 1024px) {
  html.lk-active .wrap {
    width: auto;
    padding-left: 2%;
    padding-right: 2%;
  }
}
@media only screen and (max-width: 760px) {
  html.lk-active .wrap {
    padding-left: 4%;
    padding-right: 4%;
  }
}

/* 隐藏滚动条（仍可滚动）：视口条在 html/body 上，* 选不中根元素 */
html.lk-active::-webkit-scrollbar,
html.lk-active body::-webkit-scrollbar,
html.lk-active *::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
html.lk-active,
html.lk-active body,
html.lk-active * {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>

<style scoped>
.lk-page {
  position: relative;
  background: #fff;
  font-family: 'Microsoft YaHei', 'Helvetica Neue', sans-serif;
  color: #000;
  line-height: 1.6;
}

/* 固定背景视频：z-index:-1 始终在最底层，各 section 的背景色天然遮住它
   只有 ipart02（无背景色）会让视频透出 */
.lk-video-box {
  position: fixed;
  inset: 0;
  width: auto;
  height: auto;
  z-index: -1;
  pointer-events: none;
}
.lk-video-box video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lk-main {
  position: relative;
  z-index: 1;
}
.op0{
  z-index: -1;
}
.op1{
  z-index: 1;
}
</style>
