<template>
  <div class="lk-part03" ref="part03">
    <div class="content">
      <div class="cont">
        <!-- 标题区 -->
        <div class="top-words">
          <div class="left-col">
            <div class="infor">
              <div class="tit">智慧 力劲</div>
              <div class="con">
                力劲致力协助客户改善产品质量，在降低生产成本的同时并提高生产效率
                我们亦不断发展新型科技，目标是协助我们的客户建立规划完善的生产模式
                从而提升客户在市场的竞争力。
              </div>
            </div>
          </div>
          <div class="right-col">
            <img src="/lk/img/ipart03_top_r.png" alt="" loading="lazy" />
          </div>
        </div>

        <!-- 产品展示区 -->
        <div class="center-cont">
          <div class="items-box">
            <div
              v-for="(pair, i) in productPairs"
              :key="i"
              class="product-item"
              :class="{ 'sec': i % 2 === 1 }"
            >
              <div class="item-box">
                <div class="img-left" :ref="'imgLeft' + i">
                  <img :src="pair.left" alt="" loading="lazy" />
                </div>
                <div class="img-right">
                  <img :src="pair.right" alt="" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 按钮 -->
        <div class="bott-btn">
          <div class="btns">See more Black Tech</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LkPart03',
  data() {
    return {
      productPairs: [
        { left: '/lk/img/ipart03_center01_02.png', right: '/lk/img/ipart03_center01_01.png' },
        { left: '/lk/img/ipart03_center02_02.png', right: '/lk/img/ipart03_center02_01.png' },
        { left: '/lk/img/ipart03_center03_02.png', right: '/lk/img/ipart03_center03_01.png' }
      ],
      ticking: false
    }
  },
  mounted() {
    this._onScroll = this.onScroll.bind(this)
    window.addEventListener('scroll', this._onScroll, { passive: true })
    this.$nextTick(() => {
      // 缓存 DOM 查询结果，避免每次 rAF 回调重复查询
      this._productItems = Array.from(this.$el.querySelectorAll('.product-item'))
      this._imgLeftEls = this.productPairs.map((_, i) => {
        const refs = this.$refs['imgLeft' + i]
        return refs && refs[0] ? refs[0] : null
      })
      this.updateParallax()
    })
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this._onScroll)
  },
  methods: {
    onScroll() {
      if (!this.ticking) {
        requestAnimationFrame(this.updateParallax)
        this.ticking = true
      }
    },
    updateParallax() {
      this.ticking = false
      const vh = window.innerHeight
      const items = this._productItems
      if (!items || !items.length) return

      const retractPx = 180

      items.forEach((item, i) => {
        const leftEl = this._imgLeftEls ? this._imgLeftEls[i] : null
        if (!leftEl) return

        const rect = item.getBoundingClientRect()
        // progress: 0 = item顶部在视口底, 1 = item底部在视口顶
        const progress = (vh - rect.top) / (vh + rect.height)

        let tx = 0
        if (progress < 0.25) {
          const t = progress / 0.25
          tx = retractPx * Math.pow(1 - t, 3)
        } else if (progress > 0.8) {
          const t = (progress - 0.8) / 0.2
          tx = retractPx * (1 - Math.pow(1 - t, 3))
        }

        // 奇数行方向相反：img-left 始终朝向 img-right 收拢
        const dir = i % 2 === 0 ? 1 : -1
        leftEl.style.transform = `translateX(${tx * dir}px)`
      })
    }
  }
}
</script>

<style scoped>
.lk-part03 {
  position: relative;
  z-index: 2;
  background: linear-gradient(to top, #000 90%, rgba(0, 0, 0, 0));
}
.lk-part03::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  height: 1.6rem;
  width: 100%;
  background: #fff;
  z-index: -1;
}
.content {
  width: 95.83%;
  margin: 0 auto;
  background: #e2e2e4;
  border-radius: 0.2rem;
  position: relative;
  z-index: 2;
  margin-top: 0.5rem;
  overflow: hidden;
}
.content::before {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  width: 13.2rem;
  height: 7rem;
  background: url('/lk/img/ipart03_bg_01.png') no-repeat center / cover;
  z-index: 0;
  pointer-events: none;
}
.content::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 7.35rem;
  height: 5.49rem;
  background: url('/lk/img/ipart03_bg_02.png') no-repeat center / cover;
  z-index: 0;
  pointer-events: none;
}
.cont {
  width: 15.8rem;
  margin: 0 auto;
  padding: 0.8rem 0;
  position: relative;
  z-index: 2;
}

/* 标题区 */
.top-words {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}
.left-col {
  width: 57.6%;
}
.infor {
  font-family: 'he-t', 'Microsoft YaHei', sans-serif;
}
.infor .tit {
  font-size: 0.82rem;
  line-height: 1.1;
}
.infor .con {
  font-size: 0.27rem;
  line-height: 0.4rem;
  margin-top: 0.1rem;
  color: #333;
}
.right-col {
  width: 26.13%;
  padding-bottom: 0.2rem;
}
.right-col img {
  width: 100%;
}

/* 产品展示区 */
.center-cont {
  margin-top: 1.3rem;
}
.product-item {
  width: 66%;
  margin: 0 auto 0.5rem;
  position: relative;
}
.product-item.sec {
  margin-left: 0;
  margin-right: auto;
}
.item-box {
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  position: relative;
  min-height: 4rem;
}
.product-item.sec .item-box {
  flex-direction: row-reverse;
}
.img-left,
.img-right {
  width: 5rem;
}
.img-left {
  position: absolute;
  will-change: transform;
  z-index: 2;
  /* translateX 由 JS 控制，短时 ease-out 过渡平滑 rAF 帧间抖动 */
  transition: transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
/* 正常项：左图在右图左侧，完全分开 20px */
.product-item:nth-child(1) .img-left ,
.product-item:nth-child(3) .img-left {
  right: 5.2rem;
}
/* sec 项（row-reverse）：左图在右图右侧，完全分开 20px */
.product-item:nth-child(2) .img-left {
  left: 5.2rem;
}
.img-left img,
.img-right img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 0.12rem;
}
.img-right {
  position: relative;
  z-index: 2;
}

/* 按钮 */
.bott-btn {
  margin-top: 0.9rem;
  text-align: center;
}
.btns {
  display: inline-block;
  font-size: 0.17rem;
  font-family: 'he-t', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  line-height: 0.72rem;
  font-weight: bold;
  background: #fff;
  border-radius: 0.4rem;
  padding: 0 0.6rem;
  transition: background 0.3s, color 0.3s;
}
.btns:hover {
  background: #db0a2a;
  color: #fff;
}

/* 平板 */
@media only screen and (max-width: 1024px) {
  .lk-part03 {
    background: linear-gradient(to top, #000 80%, rgba(0, 0, 0, 0));
  }
  .lk-part03::after {
    height: 60px;
  }
  .content {
    width: 92%;
    border-radius: 12px;
  }
  .content::before,
  .content::after {
    display: none;
  }
  .cont {
    width: auto;
    padding: 32px 24px;
  }
  .infor .tit {
    font-size: 32px;
  }
  .infor .con {
    font-size: 14px;
    line-height: 1.6;
    margin-top: 12px;
  }
  .top-words {
    flex-direction: column;
    align-items: flex-start;
  }
  .left-col,
  .right-col {
    width: 100%;
  }
  .right-col {
    padding-bottom: 0;
    margin-top: 16px;
    max-width: 200px;
  }
  .center-cont {
    margin-top: 32px;
  }
  .product-item {
    width: 100%;
  }
  .img-left {
    position: relative;
    left: auto !important;
    right: auto !important;
    top: auto !important;
    transform: none !important;
    margin-bottom: 12px;
  }
  .item-box {
    flex-direction: column !important;
    min-height: auto;
  }
  .img-left,
  .img-right {
    width: 100%;
  }
  .btns {
    font-size: 14px;
    line-height: 48px;
    padding: 0 32px;
    border-radius: 24px;
  }
}

/* 手机 */
@media only screen and (max-width: 760px) {
  .infor .tit {
    font-size: 24px;
  }
  .cont {
    padding: 24px 16px;
  }
}
</style>
