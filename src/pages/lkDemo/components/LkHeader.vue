<template>
  <header class="lk-header">
    <div class="h-top">
      <div class="wrap">
        <div class="h-logo">
          <a>
            <img src="/lk/img/h_logo.png" alt="力劲集团" />
            <span>中国</span>
          </a>
        </div>
        <div class="h-find">
          <div class="h-model">
            <div class="icon"><img src="/lk/img/h_model.png" alt="" /></div>
            <a class="text">查找您所需要的机型</a>
          </div>
          <div class="h-seller">
            <div class="icon"><img src="/lk/img/h_seller.png" alt="" /></div>
            <a class="text">查找经销商</a>
          </div>
        </div>
      </div>
    </div>
    <div class="h-bott">
      <div class="wrap">
        <nav class="inav">
          <ul>
            <li v-for="item in navItems" :key="item">{{ item }}</li>
          </ul>
        </nav>
        <div class="h-tools">
          <div class="h-login"><img src="/lk/img/h_login.png" alt="" /></div>
          <div class="h-search"><img src="/lk/img/h_search.png" alt="" /></div>
          <div class="h-lang">力劲全球站<i class="lk-ion">&#xe60b;</i></div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'LkHeader',
  data() {
    return {
      navItems: ['解决方案', '行业应用', '服务&支持', '投资者关系', '关于力劲', '新闻中心', '联系我们']
    }
  }
}
</script>

<style scoped>
.lk-header {
  position: relative;
  z-index: 10;
}

/* 顶栏 */
.h-top {
  background: #fff;
  position: relative;
}
.h-top::after {
  content: '';
  position: absolute;
  left: 0;
  width: 94%;
  bottom: 0;
  height: 1px;
  background: #ececec;
}
.h-top .wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.h-logo {
  display: flex;
  align-items: center;
  height: 0.44rem;
  padding: 0.17rem 0 .18rem;
  box-sizing: content-box;
}
.h-logo a {
  display: flex;
  align-items: center;
  /* 父级有明确高度后，子项 img 的 height:100% 才能生效 */
  height: 0.44rem;
  min-height: 0;
}
.h-logo img {
  height: 100%;
  width: auto;
  max-height: 100%;
  vertical-align: top;
  object-fit: contain;
}
.h-logo span {
  display: inline-block;
  position: relative;
  font-size: 0.22rem;
  color: #000;
  line-height: 0.36rem;
  padding-left: 0.18rem;
  margin-left: 0.18rem;
}
.h-logo span::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  height: 0.26rem;
  width: 1px;
  margin-top: -0.13rem;
  background: #e8e8e8;
}
.h-find {
  display: flex;
  padding: 0.26rem 0 0.2rem;
}
.h-find .icon {
  margin-right: 0.1rem;
  height: 0.3rem;
  display: flex;
  align-items: center;
}
.h-find .icon img {
  height: 100%;
  max-width: none;
}
.h-find .text {
  line-height: 0.3rem;
  font-size: 0.14rem;
  color: #333;
  cursor: pointer;
}
.h-find .text:hover {
  color: #db0a2a;
}
.h-model {
  display: flex;
  align-items: center;
  margin-right: 0.3rem;
}
.h-seller {
  display: flex;
  align-items: center;
}

/* 导航栏 */
.h-bott {
  background: #fff;
}
.h-bott .wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.inav ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}
.inav li {
  padding: 0 0.25rem;
  font-size: 0.16rem;
  line-height: 0.45rem;
  color: #000;
  cursor: pointer;
  transition: color 0.3s;
}
.inav li:first-child {
  padding-left: 0;
}
.inav li:hover {
  color: #db0a2a;
}
.h-tools {
  display: flex;
  flex-direction: row;
  align-items: center;
}
.h-login,
.h-search {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 0.2rem;
  cursor: pointer;
  height: 0.45rem;
}
.h-login img,
.h-search img {
  width: 0.3rem;
  height: 0.3rem;
}
.h-login::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  height: 0.2rem;
  margin-top: -0.1rem;
  width: 1px;
  background: #ececec;
}
.h-search::after {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  height: 0.2rem;
  margin-top: -0.1rem;
  width: 1px;
  background: #ececec;
}
.h-lang {
  position: relative;
  display: flex;
  align-items: center;
  height: 0.45rem;
  padding: 0 0.8rem 0 0.6rem;
  background: #db0a2a;
  font-size: 0.15rem;
  color: #fff;
  cursor: pointer;
  white-space: nowrap;
}
.lk-ion {
  position: absolute;
  top: 0.07rem;
  right: 0.3rem;
  margin: 0;
  padding: 0;
  font-size: 0.24rem;
  font-weight: 200;
  font-style: normal;
}

/* 平板响应式 */
@media only screen and (max-width: 1024px) {
  .h-find {
    display: none;
  }
  .inav li {
    padding: 0 0.15rem;
    font-size: 14px;
    line-height: 44px;
  }
  .h-logo {
    height: 36px;
    padding: 10px 0;
  }
  .h-logo a {
    height: 36px;
  }
  .h-login img,
  .h-search img {
    width: 24px;
    height: 24px;
  }
  .h-login,
  .h-search {
    height: 44px;
    padding: 0 12px;
  }
  .h-lang {
    height: 44px;
    font-size: 13px;
    padding: 0 40px 0 16px;
  }
  .lk-ion {
    right: 12px;
    font-size: 18px;
  }
}

/* 手机响应式 */
@media only screen and (max-width: 760px) {
  .inav {
    display: none;
  }
  .h-bott .wrap {
    justify-content: flex-end;
  }
  .h-top .wrap {
    padding: 0 4%;
  }
}
</style>
