
function parseTreeJson (array, nodes) {
  for (let index = 0; index < array.length; index++) {
    const element = array[index];
    element.title = element.menuName;
    element.id = element.menuId;
    element.icon = element.menuIcon && element.menuIcon !== "" ? element.menuIcon : "th-large";
    if (!element.path) {
      element.path = "/" + element.menuId;
    }

    // 判断element.children是对象
    if (element.children && typeof (element.children) === "object") {
      parseTreeJson(element.children, nodes);
    } else {
      // 判断是否为子节点
      if (!(element.children && element.children.length > 0)) {
        element.meta = {
          "title": element.menuName,
          "cache": true,
          "iframeUrl": element.component,
          "isIframe": element.iframe,
        };

        element.name = element.menuId;
        nodes.push(element);
      }
    }
  }
}
/**
 * 生成路由
 * @param {Array} routerlist 格式化路由
 * @returns
 */
export function addRouter (routerlist) {
  const router = [];
  routerlist.map(it => {
    let item = {
      path: !it.path ? "/" + it.menuId : it.path,
      name: it.path ? "/" + it.menuId : it.path,
      redirect: { name: "index" },
      "component": "layoutHeaderAside",
      "componentPath": "layout/header-aside/layout",
      "meta": {
        "title": it.menuName,
        "cache": true,
      },
      children: [],
    };
    parseTreeJson([it], item.children);
    router.push(item);
  });
  return router;
}
