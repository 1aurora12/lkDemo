// import layoutHeaderAside from "@/layout/header-aside";
const meta = {
  requiresAuth: true,
}; 

/**
 * 在主框架内显示
 */

const frameIn = [
  {
    path: "/",
    redirect: {
      name: "index",
    },
    // component: layoutHeaderAside,
    component: () => import("@/pages/lkDemo/index.vue"),
    children: [
    // 工作台 必须 name:index
      {
        path: "index",
        name: "index",
        meta: {
          ...meta,
          "title": "工作台",
        },
        component: () => import("@/pages/lkDemo/index.vue"),
      },
      // 刷新页面 必须保留
      {
        path: "refresh",
        name: "refresh",
        hidden: true,
        component: {
          beforeRouteEnter (to, from, next) {
            next(vm => vm.$router.replace(from.fullPath));
          },
          render: h => h(),
        },
      },
      // 页面重定向 必须保留
      {
        path: "redirect/:route*",
        name: "redirect",
        hidden: true,
        component: {
          beforeRouteEnter (to, from, next) {
            next(vm => vm.$router.replace(JSON.parse(from.params.route)));
          },
          render: h => h(),
        },
      },
      {
        path: "/shanxing",
        name: "shanxing",
        meta: {
          title: "智能对话",
        },
        component: () => import("@/pages/shanxing.vue"),
      },
    ],
  }
];

/**
 * 在主框架之外显示
 */
const frameOut = [
  // 登录
  {
    path: "/login",
    name: "login",
    component: () => import("@/pages/lkDemo/index.vue"),
  },
  // {
  //   path: "/correctScreen",
  //   name: "correctScreen",
  //   meta: {
  //     title: "批注",
  //   },
  //   component: () => import("@/pages/correct/index2.vue"),
  // },
  // {
  //   path: "/correctSaveScreen",
  //   name: "correctSaveScreen",
  //   meta: {
  //     title: "批注保存",
  //   },
  //   component: () => import("@/pages/correct/index_保存.vue"),
  // },
];

/**
 * 错误页面
 */
const errorPage = [
 
];

// 导出需要显示菜单的
export const frameInRoutes = frameIn;

// 重新组织后导出
export default [
  ...frameIn,
  ...frameOut,
  ...errorPage,
];
