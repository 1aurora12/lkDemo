<template>
  <div id="app">
    <component :is="currentPage" v-if="currentPage" />
  </div>
</template>

<script>

export default {
  name: 'App',
  components: {
    lkDemo:() => import('@/pages/lkDemo/index.vue'),
  },
  data() {
    return {
      currentPage: 'lkDemo'
    }
  }
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
body {
  background: #fff;
}
#app {
  font-family: 'Microsoft YaHei', 'Helvetica Neue', Helvetica, sans-serif;
}
a {
  text-decoration: none;
  color: inherit;
}
img {
  max-width: 100%;
  height: auto;
  vertical-align: top;
  user-select: none;
}
ul, ol {
  list-style: none;
  padding: 0;
  margin: 0;
}
</style>
