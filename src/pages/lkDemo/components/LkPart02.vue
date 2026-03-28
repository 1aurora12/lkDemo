<template>
  <div class="lk-part02" ref="part02">
    <div class="top-tit">
      <img src="/lk/img/ipart02_tit.png" alt="" />
    </div>
    <div class="bott">
      <div class="num-box">
        <div class="wrap">
          <div class="content">
            <ul>
              <li v-for="(stat, i) in stats" :key="i">
                <div class="num" :class="'num0' + (i + 1)">
                  {{ animatedValues[i] }}
                </div>
                <div class="t">{{ stat.label }}</div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LkPart02',
  data() {
    return {
      animated: false,
      animatedValues: [0, 0, 0, 0],
      stats: [
        { value: 1979, label: '力劲集团创立于香港/年' },
        { value: 8000, label: '力劲集团及其年产量/台' },
        { value: 30,   label: '三十多个国家使用力劲机器' },
        { value: 300,  label: '力劲拥有专利三百多项' }
      ]
    }
  },
  mounted() {
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !this.animated) {
          this.animated = true
          this.runCountUp()
        }
      },
      { threshold: 0.3 }
    )
    this.observer.observe(this.$refs.part02)
  },
  beforeDestroy() {
    if (this.observer) this.observer.disconnect()
  },
  methods: {
    runCountUp() {
      const duration = 2000
      const start = performance.now()
      const targets = this.stats.map(s => s.value)
      const tick = (now) => {
        const elapsed = now - start
        const progress = Math.min(elapsed / duration, 1)
        const ease = 1 - Math.pow(1 - progress, 3)
        this.animatedValues = targets.map(t => Math.floor(t * ease))
        if (progress < 1) requestAnimationFrame(tick)
        else this.animatedValues = [...targets]
      }
      requestAnimationFrame(tick)
    }
  }
}
</script>

<style scoped>
.lk-part02 {
  position: relative;
  overflow: hidden;
}
.top-tit {
  position: absolute;
  left: 1.15rem;
  top: 30%;
  z-index: 5;
  height: 1.13rem;
  width: 29.72rem;
  pointer-events: none;
}
.top-tit img {
  height: 100%;
  width: auto;
  max-width: none;
}
.bott {
  position: relative;
  height: 10.8rem;
}
.num-box {
  position: absolute;
  top: 80%;
  left: 0;
  width: 100%;
  text-align: center;
}
.num-box ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}
.num-box li {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  text-align: center;
  color: #fff;
  width: 25%;
}
.num-box li::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  width: 1px;
  background: rgba(255, 255, 255, 0.15);
}
.num-box li:last-child::after {
  display: none;
}
.num-box .num {
  font-size: 0.4rem;
  line-height: 1.2;
  font-family: 'he', 'Microsoft YaHei', sans-serif;
}
.num-box .t {
  font-size: 0.15rem;
  line-height: 0.3rem;
  margin-top: 0.1rem;
  font-family: 'he-t', 'Microsoft YaHei', sans-serif;
}

/* 平板 */
@media only screen and (max-width: 1024px) {
  .lk-part02 {
    background: #1a1a1a;
  }
  .top-tit {
    position: relative;
    left: auto;
    top: auto;
    width: 100%;
    height: auto;
    padding: 40px 4% 0;
    display: flex;
    justify-content: center;
  }
  .top-tit img {
    height: 30px;
    width: auto;
    max-width: 90%;
  }
  .bott {
    height: auto;
    padding: 40px 0 60px;
  }
  .num-box {
    position: relative;
    top: auto;
    padding: 20px 4%;
  }
  .num-box .num {
    font-size: 32px;
  }
  .num-box .t {
    font-size: 13px;
    line-height: 1.4;
    margin-top: 6px;
    padding: 0 8px;
  }
}

/* 手机 */
@media only screen and (max-width: 760px) {
  .num-box ul {
    flex-wrap: wrap;
  }
  .num-box li {
    width: 50%;
    padding: 20px 0;
  }
  .num-box li:nth-child(2)::after {
    display: none;
  }
  .num-box .num {
    font-size: 28px;
  }
}
</style>
