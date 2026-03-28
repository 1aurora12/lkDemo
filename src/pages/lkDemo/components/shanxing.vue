<template>
  <!-- 外层容器：可视区域 -->
  <div class="fan-rotate-container" @wheel.prevent="handleWheel">
    <!-- 圆形轨道核心：旋转这个div即可让所有卡片绕圆心转动 -->
    <div 
      class="circle-track" 
      :style="{ transform: `rotate(${rotateDeg}deg)` }"
    >
      <!-- 6张卡片：均匀分布在圆形轨道上 -->
      <div
        class="card"
        v-for="(item, index) in cardList"
        :key="index"
        :style="getCardPosition(index)"
      >
        <div class="card-inner">
          <p class="no">{{ item.num }}</p>
          <p class="title">{{ item.title }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CircleFanCard',
  data() {
    return {
      // 卡片数据（固定6张）
      cardList: [
        { num: 'NO.1', title: '汽车行业' },
        { num: 'NO.2', title: '摩托车' },
        { num: 'NO.3', title: '家电用品' },
        { num: 'NO.4', title: '电子产品' },
        { num: 'NO.5', title: '时尚配饰' },
        { num: 'NO.6', title: '容器' },
      ],
      // 核心：圆形轨道旋转角度（控制整体转动）
      rotateDeg: 0,
      // 圆形配置（可自由调整）
      circleConfig: {
        radius: 380,    // 圆形轨道半径 r
        cardAngle: 30,  // 6张卡片的间隔角度
        startAngle: -60 // 初始角度（让卡片居中显示）
      },
      // 旋转边界：最后一张卡片居中时的目标角度
      targetRotate: -150,
      // 滚动锁定：到达目标后禁止滚动
      isLocked: false
    }
  },
  methods: {
    // 计算每张卡片在圆形轨道上的位置 + 自动朝向圆心
    getCardPosition(index) {
      const { radius, cardAngle, startAngle } = this.circleConfig
      // 计算卡片在圆上的角度
      const angle = startAngle + index * cardAngle
      const radian = angle * Math.PI / 180
      
      // 极坐标转直角坐标（绕圆心排列）
      const x = Math.sin(radian) * radius
      const y = -Math.cos(radian) * radius

      return {
        transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
        left: '50%',
        top: '50%',
        marginLeft: '-110px',
        marginTop: '-160px'
      }
    },

    // 鼠标滚轮控制圆形轨道旋转
    handleWheel(e) {
      if (this.isLocked) return // 锁定后禁止滚动

      // 滚轮控制旋转方向（向上滚=逆时针旋转，向左滚动展示卡片）
      const step = e.deltaY > 0 ? 6 : -6
      this.rotateDeg += step

      // 临界判断：最后一张卡片到达屏幕中央
      if (this.rotateDeg <= this.targetRotate) {
        this.rotateDeg = this.targetRotate // 定格位置
        this.isLocked = true // 锁定滚动
        this.switchPage() // 触发页面切换
      }
    },

    // 页面切换逻辑（自行修改跳转/动画）
    switchPage() {
      console.log('✅ 最后一张卡片已居中，切换到下一个页面！')
      // 这里写你的业务逻辑：路由跳转、动画切换、显示弹窗等
      // 例：this.$router.push('/next-page')
      alert('已滚动到最后一张卡片，切换页面！')
    }
  }
}
</script>

<style scoped>
/* 可视容器：隐藏溢出 + 居中 */
.fan-rotate-container {
  width: 100%;
  height: 100vh;
  background: #f6f7f9;
  overflow: hidden;
  position: relative;
}

/* 圆形轨道：所有卡片的父容器，旋转它实现整体滚动 */
.circle-track {
  width: 0;
  height: 0;
  position: absolute;
  left: 50%;
  top: 50%;
  /* 平滑旋转动画（核心流畅度） */
  transition: transform 0.4s cubic-bezier(0.3, 0.6, 0.4, 1);
  /* 旋转中心点：正圆心 */
  transform-origin: center;
}

/* 卡片样式 */
.card {
  width: 220px;
  height: 320px;
  position: absolute;
  background: linear-gradient(135deg, #4e54c8, #8f94fb);
  border-radius: 18px;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  cursor: pointer;
}

/* 卡片内容居中 */
.card-inner {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
}

.no {
  font-size: 20px;
  margin: 0 0 10px;
  opacity: 0.9;
}

.title {
  font-size: 24px;
  margin: 0;
  letter-spacing: 1px;
}

/* 悬浮效果 */
.card:hover {
  transform: scale(1.05) !important;
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.25);
}
</style>