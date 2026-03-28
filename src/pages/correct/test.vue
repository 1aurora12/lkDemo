<template>
  <div ref="pdfOuter" class="pdf-outer" style="overflow:auto; touch-action:pan-x pan-y;">
    <div
      class="pdf-inner"
      :style="{
        width: pdfWidth + 'px',
        height: pdfHeight + 'px',
        position: 'relative',
        transform: 'scale(' + scale + ')',
        transformOrigin: 'top left'
      }"
    >
      <canvas ref="pdfCanvas" :width="pdfWidth" :height="pdfHeight" style="position:absolute;top:0;left:0;z-index:1;"></canvas>
      <svg
        ref="svgLayer"
        :width="pdfWidth"
        :height="pdfHeight"
        style="position:absolute;top:0;left:0;z-index:2;pointer-events:auto;"
        @mousedown="startDraw"
        @mousemove="drawing"
        @mouseup="endDraw"
        @touchstart="startDraw"
        @touchmove="drawing"
        @touchend="endDraw"
      >
        <polyline
          v-for="(line, idx) in lines"
          :key="idx"
          :points="line.points.map(p => p.x + ',' + p.y).join(' ')"
          stroke="red"
          stroke-width="2"
          fill="none"
        />
      </svg>
    </div>
  </div>
</template>

<script>
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.entry";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default {
  name: "PdfAnnotator",
  props: {
    pdfUrl: { type: String, required: true }
  },
  data() {
    return {
      pdfDoc: null,
      pdfWidth: 595,
      pdfHeight: 842,
      scale: 1,
      lines: [],
      drawingLine: null
    };
  },
  mounted() {
    this.loadPdf();
    window.addEventListener("resize", this.calcScale);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.calcScale);
  },
  methods: {
    async loadPdf() {
      const loadingTask = pdfjsLib.getDocument(this.pdfUrl);
      this.pdfDoc = await loadingTask.promise;
      const page = await this.pdfDoc.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      this.pdfWidth = viewport.width;
      this.pdfHeight = viewport.height;
      this.renderPage(page, viewport);
      this.$nextTick(this.calcScale);
    },
    async renderPage(page, viewport) {
      const canvas = this.$refs.pdfCanvas;
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
    },
    calcScale() {
      // 以容器宽度为基准自适应
      const container = this.$refs.pdfOuter;
      if (!container) return;
      const maxWidth = container.clientWidth;
      this.scale = Math.min(1, maxWidth / this.pdfWidth);
    },
    // 批注绘制（支持触摸和鼠标）
    getEventPos(e) {
      if (e.touches && e.touches.length) {
        const rect = this.$refs.svgLayer.getBoundingClientRect();
        return {
          x: (e.touches[0].clientX - rect.left) / this.scale,
          y: (e.touches[0].clientY - rect.top) / this.scale
        };
      } else {
        const rect = this.$refs.svgLayer.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left) / this.scale,
          y: (e.clientY - rect.top) / this.scale
        };
      }
    },
    startDraw(e) {
      e.preventDefault();
      const pos = this.getEventPos(e);
      this.drawingLine = { points: [pos] };
      this.lines.push(this.drawingLine);
    },
    drawing(e) {
      if (!this.drawingLine) return;
      const pos = this.getEventPos(e);
      this.drawingLine.points.push(pos);
      this.$forceUpdate();
    },
    endDraw() {
      this.drawingLine = null;
    },
    // 保存批注时直接用 this.lines 里的原始坐标即可
  }
};
</script>

<style scoped>
.pdf-outer {
  width: 100%;
  height: 80vh;
  background: #222;
  position: relative;
}
.pdf-inner {
  margin: 0 auto;
  position: relative;
}
</style>