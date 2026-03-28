<template>
  <div class="lk-banner">
    <div ref="swiperContainer" class="swiper-container">
      <div class="swiper-wrapper">
        <div v-for="(img, i) in bannerImages" :key="i" class="swiper-slide">
          <div class="img-box">
            <img :src="img" :alt="'banner' + (i + 1)" :loading="i === 0 ? 'eager' : 'lazy'" />
          </div>
        </div>
      </div>
      <div class="swiper-pagination"></div>
    </div>
  </div>
</template>

<script>
import Swiper from 'swiper/dist/js/swiper.min.js'
import 'swiper/dist/css/swiper.min.css'

export default {
  name: 'LkBanner',
  data() {
    return {
      swiper: null,
      bannerImages: [
        '/lk/img/ibanner_1.jpg',
        '/lk/img/ibanner_2.jpg',
        '/lk/img/ibanner_3.jpg',
        '/lk/img/ibanner_4.jpg'
      ]
    }
  },
  mounted() {
    this.swiper = new Swiper(this.$refs.swiperContainer, {
      loop: true,
      speed: 800,
      autoplay: {
        delay: 10000,
        disableOnInteraction: false
      },
      pagination: {
        el: '.lk-banner .swiper-pagination',
        clickable: true
      },
      on: {
        slideChangeTransitionStart: () => {
          this.resetBulletAnimation()
        }
      }
    })
  },
  beforeDestroy() {
    if (this.swiper) {
      this.swiper.destroy(true, true)
    }
  },
  methods: {
    resetBulletAnimation() {
      const bullets = this.$el.querySelectorAll('.swiper-pagination-bullet-active')
      bullets.forEach(b => {
        b.style.animation = 'none'
        b.offsetHeight
        b.style.animation = ''
      })
    }
  }
}
</script>

<style scoped>
.lk-banner {
  position: relative;
}
.swiper-container {
  z-index: 1;
}
.img-box {
  height: 7.6rem;
  overflow: hidden;
}
.img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>

<style>
/* 分页器全局样式（不能 scoped，因为 swiper 动态生成） */
.lk-banner .swiper-pagination {
  bottom: 0.4rem !important;
}
.lk-banner .swiper-pagination .swiper-pagination-bullet {
  position: relative;
  width: 0.6rem;
  height: 1px;
  background: rgba(255, 255, 255, 0.5);
  opacity: 1;
  border-radius: 0;
  transition: width 0.6s ease;
  margin: 0 0.07rem !important;
}
.lk-banner .swiper-pagination .swiper-pagination-bullet::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 1px;
  width: 0;
  background: #fff;
  z-index: 1;
}
.lk-banner .swiper-pagination .swiper-pagination-bullet-active {
  width: 2rem;
}
.lk-banner .swiper-pagination .swiper-pagination-bullet-active::after {
  animation: lk-progress 10s linear forwards;
}
@keyframes lk-progress {
  0% { width: 0; }
  100% { width: 100%; }
}

/* 平板/手机 */
@media only screen and (max-width: 1024px) {
  .lk-banner .img-box {
    height: 50vw;
  }
}
@media only screen and (max-width: 760px) {
  .lk-banner .img-box {
    height: 56vw;
  }
  .lk-banner .swiper-pagination .swiper-pagination-bullet {
    width: 30px !important;
  }
  .lk-banner .swiper-pagination .swiper-pagination-bullet-active {
    width: 60px !important;
  }
}
</style>
