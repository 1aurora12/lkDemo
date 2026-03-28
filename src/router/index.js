
import Vue from "vue";
import VueRouter from "vue-router";

// 路由数据
import routes from "./routes";

// 解决重复点击报错问题
const originalPush = VueRouter.prototype.push;
VueRouter.prototype.push = function push (location) {
  return originalPush.call(this, location).catch(err => err);
};

Vue.use(VueRouter);

// 导出路由 在 main.js 里使用
const router = new VueRouter({
  routes,
});

export default router;
