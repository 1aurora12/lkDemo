<template>
  <div class="lk-part01" ref="part01">
    <div class="infor">
      <div
          class="tit"
          ref="titRef"
          :class="{ 'fly-up': titFlyOut, 'fly-back': !titFlyOut && titHasFlewOut }"
      >
        力劲生态
      </div>
      <div
          class="con"
          ref="conRef"
          :class="{ 'fly-up': conFlyOut, 'fly-back': !conFlyOut && conHasFlewOut }"
      >
        40年行业压铸经验，覆盖千行百业
      </div>
    </div>

    <div class="content">
      <div
          v-if="!isMobile"
          class="fan-stage"
          :style="fanStageStyle"
          @wheel.prevent="handleWheel"
      >
        <div
            class="circle-track"
            :style="{ transform: `rotate(${rotateDeg}deg)` }"
        >
          <div
              v-for="(item, index) in ecoItems"
              :key="'fan-' + index"
              class="card"
              :style="cardPositions[index]"
          >
            <div class="item">
              <div class="item-box">
                <div class="img-wrap">
                  <div class="rect-1072">
                    <img :src="item.img" :alt="item.name" loading="lazy" class="_full" />
                  </div>
                </div>
                <div class="words">
                  <div class="num">{{ item.no }}</div>
                  <div class="name">{{ item.name }}</div>
                  <div class="key-words">
                    <span v-for="kw in item.keywords" :key="kw">{{ kw }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
          v-else
          ref="box"
          class="roate-box"
          @scroll.passive="onScroll"
          @wheel.prevent="onWheel"
          @touchstart="onTouchStart"
          @touchmove.prevent="onTouchMove"
          @touchend="onTouchEnd"
      >
        <div class="box" ref="inner">
          <div
              v-for="(item, i) in ecoItems"
              :key="'flat-' + i"
              class="item"
              :class="'item-' + (i + 1)"
          >
            <div class="item-box">
              <div class="img-wrap">
                <div class="rect-1072">
                  <img :src="item.img" :alt="item.name" loading="lazy" class="_full" />
                </div>
              </div>
              <div class="words">
                <div class="num">{{ item.no }}</div>
                <div class="name">{{ item.name }}</div>
                <div class="key-words">
                  <span v-for="kw in item.keywords" :key="kw">{{ kw }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const FAN = {
  radiusRem: 25,
  stepDeg: 12,
  startAngle: 10,
  wheelStep: 6,
}
// 🔥 旋转临界值：达到这个角度后，允许页面下滑
const MAX_ROTATE_LIMIT = -FAN.stepDeg * 6;

export default {
  name: 'LkPart01',
  data() {
    return {
      lockPage: false,
      hasDone: false,
      rotateDeg: 0,
      isLocked: false,
      scrollX: 0,
      maxScrollWidth: 0,
      touchStartX: 0,
      isMobile: false,
      ecoItems: [
        { no: 'NO.1', name: '汽车行业', img: '/lk/img/ipart01_01.jpg', keywords: ['动力总成', '车身部件', '汽车结构'] },
        { no: 'NO.2', name: '摩托车', img: '/lk/img/ipart01_02.jpg', keywords: ['曲轴箱', '摩托车扶手', '车身部件'] },
        { no: 'NO.3', name: '家电用品', img: '/lk/img/ipart01_03.jpg', keywords: ['门窗组件', '家庭电器', '家庭用品'] },
        { no: 'NO.4', name: '电子产品', img: '/lk/img/ipart01_04.jpg', keywords: ['智能手机和计算机', '电讯基础设施'] },
        { no: 'NO.5', name: '时尚配饰', img: '/lk/img/ipart01_05.jpg', keywords: ['拉链和服装钮扣', '服装配件', '眼镜和手表'] },
        { no: 'NO.6', name: '容器', img: '/lk/img/ipart01_06.jpg', keywords: ['工业塑料桶', '薄壁容器', '周转箱和塑料卡板'] }
      ],
      titFlyOut: false,
      conFlyOut: false,
      titHasFlewOut: false,
      conHasFlewOut: false,
      scrollTimer: null
    }
  },
  mounted() {
    this.checkMobile()
    window.addEventListener('resize', this.checkMobile)
    window.addEventListener('resize', this.updateScrollMetrics)
    window.addEventListener('scroll', this.handleScrollCheck)
    window.addEventListener('wheel', this.handlePageScroll)

    this.$nextTick(() => {
      this.updateScrollMetrics()
      this.handleScrollCheck()
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkMobile)
    window.removeEventListener('resize', this.updateScrollMetrics)
    window.removeEventListener('scroll', this.handleScrollCheck)
    window.removeEventListener('wheel', this.handlePageScroll)
    if (this.scrollTimer) clearTimeout(this.scrollTimer)
  },
  computed: {
    fanStageStyle() {
      return { '--fan-R': `${FAN.radiusRem}rem` }
    },
    // 扇形卡片位置仅依赖静态常量，computed 缓存避免每次 re-render 重算
    cardPositions() {
      return this.ecoItems.map((_, index) => {
        const angle = FAN.startAngle + index * FAN.stepDeg
        const radian = (angle * Math.PI) / 180
        const x = Math.sin(radian) * FAN.radiusRem
        const y = -Math.cos(radian) * FAN.radiusRem
        return {
          transform: `translate(${x}rem, ${y}rem) rotate(${angle}deg)`,
          left: '50%',
          top: '50%',
          marginLeft: '-2.33rem',
          marginTop: '-2.5rem',
          zIndex: 70 + Math.round(45 * Math.cos(radian))
        }
      })
    }
  },
  methods: {
    checkMobile() {
      this.isMobile = window.innerWidth <= 1024
    },

    // 核心：页面滚动限制逻辑（禁止/允许下滑）
    handlePageScroll(e) {
      if (this.isMobile || this.lockPage) return
      const el = this.$refs.part01
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.top > 100 || rect.bottom < 0) return
      if (e.deltaY > 0 && this.rotateDeg > MAX_ROTATE_LIMIT) {
        e.preventDefault()
      }
    },

    // 内部旋转逻辑
    handleWheel(e) {
      this.hasDone = true
      this.lockPage = true
      if (this.isLocked) return

      const step = e.deltaY > 0 ? -FAN.wheelStep : FAN.wheelStep
      this.rotateDeg += step

      // 限制旋转最小值（达到临界值后不再旋转）
      if(this.rotateDeg < MAX_ROTATE_LIMIT){
        this.rotateDeg = MAX_ROTATE_LIMIT
        this.isLocked = true
        this.switchPage()
        setTimeout(() => {
          this.rotateDeg = 0
          this.isLocked = false
          this.hasDone = false
          this.lockPage = false
        },500)
      }
      // 限制旋转最大值（不超过初始位置）
      if(this.rotateDeg > 0){
        this.rotateDeg = 0
      }
    },

    switchPage() {
      this.$emit('fan-complete')
    },
    updateScrollMetrics() {
      this.$nextTick(() => {
        const box = this.$refs.box
        if (!box) return
        this.maxScrollWidth = Math.max(0, box.scrollWidth - box.clientWidth)
        this.scrollX = box.scrollLeft
      })
    },
    onScroll() {
      const box = this.$refs.box
      if (!box) return
      this.scrollX = box.scrollLeft
    },
    onWheel(e) {
      if (!this.isMobile) return
      const box = this.$refs.box
      if (!box) return
      const maxScroll = box.scrollWidth - box.clientWidth
      this.scrollX = Math.max(0, Math.min(maxScroll, this.scrollX + e.deltaY))
      box.scrollLeft = this.scrollX
      this.maxScrollWidth = Math.max(0, maxScroll)
      if ((e.deltaY > 0 && this.scrollX >= maxScroll) || (e.deltaY < 0 && this.scrollX <= 0)) {
        return
      }
      e.stopPropagation()
    },
    onTouchStart(e) {
      this.touchStartX = e.touches[0].clientX
    },
    onTouchMove(e) {
      const box = this.$refs.box
      if (!box) return
      const dx = this.touchStartX - e.touches[0].clientX
      box.scrollLeft += dx
      this.touchStartX = e.touches[0].clientX
    },
    onTouchEnd() {},

    handleScrollCheck() {
      if (this.scrollTimer) clearTimeout(this.scrollTimer)
      this.scrollTimer = setTimeout(() => {
        const titEl = this.$refs.titRef
        const conEl = this.$refs.conRef

        if (titEl) {
          const rect = titEl.getBoundingClientRect()
          const hitTop = rect.top <= 0
          if (hitTop !== this.titFlyOut) {
            this.titFlyOut = hitTop
            if (hitTop) this.titHasFlewOut = true
          }
        }

        if (conEl) {
          const rect = conEl.getBoundingClientRect()
          const hitTop = rect.top <= 0
          if (hitTop !== this.conFlyOut) {
            this.conFlyOut = hitTop
            if (hitTop) this.conHasFlewOut = true
          }
        }
      }, 50)
    }
  }
}
</script>

<style scoped>
.lk-part01 {
  height: 120vh;
  background: #fff;
  position: relative;
  overflow: hidden;
}

.lk-part01::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 13.74rem;
  height: 9rem;
  background: url('/lk/img/ipart01_bg.png') no-repeat center / cover;
  pointer-events: none;
}

.infor {
  padding-top: 1.2rem;
  text-align: center;
  font-family: 'he-t', 'Microsoft YaHei', sans-serif;
  position: relative;
  z-index: 1;
}

.infor .tit, .infor .con {
  transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.infor .tit {
  font-size: 0.82rem;
  line-height: 1.1;
}

.infor .con {
  font-size: 0.3rem;
  line-height: 1.2;
  margin-top: 0.1rem;
}

.content {
  position: relative;
  z-index: 1;
  margin-top: 0.6rem;
}

.fan-stage {
  position: relative;
  width: 100%;
  height: calc(100vh - 2rem);
  overflow: hidden;
  cursor: grab;
}

.circle-track {
  width: 0;
  height: 0;
  position: absolute;
  bottom: -20rem;
  left: 50%;
  transform-origin: center;
  transition: transform 0.4s cubic-bezier(0.3, 0.6, 0.4, 1);
  will-change: transform;
}

.card {
  width: 4.66rem;
  height: 5rem;
  position: absolute;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  z-index: 999 !important;
}

.card:hover .item-box {
  transform: translateY(-0.08rem) scale(1.03);
  box-shadow: 0 0.25rem 0.7rem rgba(0, 0, 0, 0.45);
}

.item {
  width: 100%;
  height: 100%;
  position: relative;
  white-space: normal;
}

.item-box {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 0.48rem;
  overflow: hidden;
  box-shadow: 0 0.12rem 0.4rem rgba(0, 0, 0, 0.25);
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

.rect-1072 {
  position: relative;
  display: block;
  width: 100%;
  height: 0;
  overflow: hidden;
  padding-bottom: 107.29%;
}

._full {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.card:hover ._full {
  transform: scale(1.05);
}

.words {
  color: #fff;
  position: absolute;
  width: 80%;
  left: 50%;
  bottom: 0.4rem;
  transform: translateX(-50%);
  font-family: 'he-t', 'Microsoft YaHei', sans-serif;
}

.words .num {
  font-size: 0.27rem;
  line-height: 1.2;
}

.words .name {
  font-size: 0.39rem;
  line-height: 1.2;
  margin: 0.1rem 0;
  position: relative;
}

.words .name::after {
  content: '+';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.38rem;
  line-height: 1;
  color: rgba(255, 255, 255, 0.8);
  transition: opacity 0.3s ease;
}

.card:hover .words .name::after {
  opacity: 0;
}

.key-words {
  font-size: 0.18rem;
  line-height: 0.2rem;
  height: 0;
  opacity: 0;
  overflow: hidden;
  transition: height 0.3s ease, opacity 0.3s ease;
  white-space: nowrap;
}

.key-words span {
  margin-right: 0.2rem;
  display: inline-block;
}

.card:hover .key-words {
  height: 0.2rem;
  opacity: 1;
}

.roate-box {
  overflow-x: scroll;
  overflow-y: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.roate-box::-webkit-scrollbar {
  display: none;
}

.box {
  white-space: nowrap;
  padding-left: 36%;
  padding-bottom: 2rem;
}

.item {
  width: 4.66rem;
  display: inline-block;
  position: relative;
  margin-right: 0.8rem;
  white-space: normal;
  cursor: pointer;
  border-radius: 0.48rem;
  overflow: hidden;
  vertical-align: top;
  transition: box-shadow 0.3s ease, transform 0.3s ease;
  box-shadow: 0 0.12rem 0.4rem rgba(0, 0, 0, 0.25);
}

.item:hover {
  box-shadow: 0 0.25rem 0.7rem rgba(0, 0, 0, 0.45);
  transform: translateY(-0.08rem);
}

@media only screen and (max-width: 1024px) {
  .lk-part01 {
    height: auto;
    min-height: auto;
  }
  .lk-part01::after {
    display: none;
  }
  .infor {
    padding-top: 40px;
  }
  .infor .tit {
    font-size: 36px;
  }
  .infor .con {
    font-size: 16px;
    margin-top: 8px;
  }
  .content {
    margin-top: 24px;
  }
  .box {
    padding-left: 0;
    padding: 0 16px 16px;
  }
  .item {
    width: 220px;
    margin-right: 16px;
    border-radius: 22px;
  }
}

@media only screen and (max-width: 760px) {
  .infor .tit {
    font-size: 28px;
  }
  .infor .con {
    font-size: 14px;
  }
  .roate-box {
    overflow: visible;
  }
  .box {
    white-space: normal;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 0 4% 20px;
  }
  .item {
    width: 100%;
    margin-right: 0;
    display: block;
    border-radius: 16px;
  }
  .key-words {
    height: auto !important;
    opacity: 1 !important;
  }
  .words .name::after {
    display: none;
  }
}

.fly-up {
  animation: flyUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
.fly-back {
  animation: flyBack 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}

@keyframes flyUp {
  0% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-100px); }
}
@keyframes flyBack {
  0% { opacity: 0; transform: translateY(-100px); }
  100% { opacity: 1; transform: translateY(0); }
}
</style>
