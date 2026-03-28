<template>
  <div class="flex-1 flex-col pos-rel">
    <!-- 换页 -->
    <div class="flex ali-cen mb-10 mt-10">
      <i class="el-icon-zoom-in zoom-btn ml-20" @click="zoomIn"></i>
      <div class="mx-20 scale-show">{{Math.round(scale * 100)}}%</div>
      <i class="el-icon-zoom-out zoom-btn" @click="zoomOut"></i>
      <el-pagination layout="prev, pager, total, next" :total="total" :current-page="page" :page-size="1"
                     @current-change="d => (page = d) && modifyPdf(d)"
      class="mx-20"></el-pagination>
    </div>
    <div class="flex flex-1 over-hide">
      <div ref="pdfOuter" class="view-box flex-1" :style="{overflow:'auto', position:'relative'}">
        <div
            class="pdf-inner"
            :style="{
      width: pdfSize.width + 'px',
      height: pdfSize.height + 'px',
      position: 'relative',
      transform: 'scale(' + scale + ') translate(' + pdfOffset.x/scale + 'px,' + pdfOffset.y/scale + 'px)',
      transformOrigin: 'top left'
    }"
            @pointerdown="onPdfPointerDown"
        >
          <canvas
              ref="pdfCanvas"
              :width="pdfSize.width"
              :height="pdfSize.height"
              style="position:absolute;top:0;left:0;z-index:1;"
          ></canvas>
          <svg
              id="svgLine"
              class="svgLine"
              :width="pdfSize.width"
              :height="pdfSize.height"
              style="position:absolute;top:0;left:0;z-index:2;pointer-events:auto;"
              @mousedown.stop="startDrawing"
              @mousemove.stop="draw"
              @mouseup.stop="stopDrawing"
              @touchstart.stop="startDrawing"
              @touchmove.stop="draw"
              @touchend.stop="stopDrawing"
          >
            <g>
              <path
                  v-for="(line, index) in freehandLines"
                  :key="index"
                  :d="line.pathData"
                  :stroke="line.color"
                  stroke-width="2"
                  fill="none"
              />
            </g>
          </svg>
        </div>
      </div>
      <div style="width: 200px;">
        <h2 class="txt-cen">批注信息</h2>
        <div>
          <div v-for="(d, index) in editList" :key="index" @click="goPage(d.page)">
            <h3>第{{ d.page }}页</h3>
            <img :src="d.pic" alt="" style="width: 200px;height: 200px;"/>
            <!-- {{ d.editInfo }} -->
          </div>
        </div>
      </div>
    </div>
    <div class="flex jus-cen pos-abs" style="bottom: 40px;left: 40px">
      <el-button :type="!(isDrawState && isEraseState) ? 'primary' : 'info'" icon="el-icon-thumb" circle></el-button>
      <el-button @click="startDrawLine" :type="isDrawState ? 'primary' : 'info'" icon="el-icon-edit">批注</el-button>
      <el-button @click="startEraseHandle" :type="isEraseState ? 'primary' : 'info'"
                 icon="el-icon-mobile-phone">擦除</el-button>
      <el-button type="warning" icon="el-icon-check" @click="saveCurEdit">保存批注</el-button>
      <el-button type="warning" icon="el-icon-check" @click="exportPdf">导出</el-button>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
import html2canvas from "html2canvas";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import $ from "jquery";
import * as pdfjsLib from "pdfjs-dist/build/pdf.min.js";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.js";

// 设置 worker 路径
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
export default {
  name: "PdfEdit",
  props: {
    pdfParam: {
      type: String,
      default: "/1.pdf"
    },
    pdfIdMsg: {
      type: Object,
      required: true,
      default: () => ({
        eid: "1",
        gid: "1",
        uid: "1",
        wid: "1"
      })
    }
  },
  // components: { Editor },
  data () {
    return {
      // userName: this.$store.state.user.realname,
      userName: "张三",
      pdfSize: {
        width: 0,
        height: 0
      },
      lineColor: "#ff0000",
      inputPosition: {
        position: "absolute",
        top: "0px",
        left: "0px",
        zIndex: 4
      },
      options: [{
        value: "选项1",
        label: "自由线条"
      }, {
        value: "选项2",
        label: "矩形"
      }],
      choosedLineValue: "选项1",
      inputShow: false,
      inputContent: {
        inputValue: null,
        contentsList: [],
        top: 0,
        left: 0,
        show: 1
      },
      contentListAll: [],
      contentList: [],
      pdfUrl: "",
      pdfContent: "",
      total: 0,
      pdfDoc: null,
      pdfjsDoc: null,
      page: 1,
      height: 0,
      node: null,

      pdfTempDoc: null,
      lineListAll: [],
      lineList: [],
      ubuntuFont: null,
      testParam: "",
      eraseing: false,
      drawing: false,
      pathData: "",
      // 用于存储自由线条的数组
      freehandLines: [],
      freehandLinesAll: [],

      isDrawState: false,
      isEraseState: false,
      eraseHandler: null,
      editList: [],
      loading: false,
      isDrag: false,
      dragStart: null,
      pdfOffset: { x: 0, y: 0 },
      scale: 1,
      scaleStep: 0.1,
      minScale: 0.5,
      maxScale: 3
    };
  },
  watch: {
  },
  created () {

  },
  mounted () {
    this.$nextTick(async () => {
      await this.getPdfContent();
    });
  },
  methods: {
    async getPdfContent() {
      this.loading = true;
      try {
        const response = await fetch(this.pdfParam, {
          mode: "cors",
          headers: { "Accept": "application/pdf" }
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength === 0) throw new Error("PDF file is empty");
        this.pdfDoc = await PDFDocument.load(arrayBuffer);
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        this.pdfjsDoc = await loadingTask.promise;
        this.total = this.pdfjsDoc.numPages;
        this.modifyPdf(1);
      } catch (error) {
        this.$message && this.$message.error("PDF加载失败：" + error.message);
      } finally {
        this.loading = false;
      }
    },
    async renderPdfPage(pageNum) {
      const page = await this.pdfjsDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1 });
      this.pdfSize.width = viewport.width;
      this.pdfSize.height = viewport.height;
      const canvas = this.$refs.pdfCanvas;
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      this.$nextTick(this.calcScale);
    },
    calcScale() {
      const container = this.$refs.pdfOuter;
      if (!container) return;
      const maxWidth = container.clientWidth;
      this.scale = Math.min(1, maxWidth / this.pdfSize.width);
    },
    async modifyPdf(p) {
      this.freehandLines = [];
      let index = this.freehandLinesAll.findIndex(item => item.page === p);
      if (index !== -1) {
        this.freehandLines.push(JSON.parse(JSON.stringify(this.freehandLinesAll[index])));
      }
      await this.renderPdfPage(p);
    },
    zoomIn() {
      if (this.scale < this.maxScale) {
        this.scale = Math.min(this.maxScale, this.scale + this.scaleStep);
      }
    },
    zoomOut() {
      if (this.scale > this.minScale) {
        this.scale = Math.max(this.minScale, this.scale - this.scaleStep);
      }
    },
    toggleDrag() {
      this.isDrag = !this.isDrag;
      if (this.isDrag) {
        this.isDrawState = false;
        this.isEraseState = false;
      }
    },
    onPdfPointerDown(e) {
      if (!this.isDrag) return;
      e.preventDefault();
      const point = this.getPointer(e);
      this.dragStart = {
        x: point.x - this.pdfOffset.x,
        y: point.y - this.pdfOffset.y
      };
      window.addEventListener('pointermove', this.onPdfPointerMove, true);
      window.addEventListener('pointerup', this.onPdfPointerUp, true);
    },
    onPdfPointerMove(e) {
      if (!this.isDrag || !this.dragStart) return;
      const point = this.getPointer(e);
      this.pdfOffset.x = point.x - this.dragStart.x;
      this.pdfOffset.y = point.y - this.dragStart.y;
    },
    onPdfPointerUp(e) {
      this.dragStart = null;
      window.removeEventListener('pointermove', this.onPdfPointerMove, true);
      window.removeEventListener('pointerup', this.onPdfPointerUp, true);
    },
    getPointer(e) {
      if (e.touches && e.touches.length) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else {
        return { x: e.clientX, y: e.clientY };
      }
    },
    // 文字拖动事件
    moveDownPosition (position) {
      const index = $(position.target).parents(".divbox").data("id");
      this.node = this.contentListAll[index];
    },
    movePosition (position) {
      if (this.node) {
        // eslint-disable-next-line no-empty
        if ((this.node.left < 0 && position.movementX < 0) || (this.node.top < 0 && position.movementY < 0) || (this.node.left > this.pdfSize.width && position.movementX > 0) || (this.node.top > this.pdfSize.height && position.movementY > 0)) {
        } else {
          this.node.left = this.node.left * 1 + position.movementX * 1;
          this.node.top = this.node.top * 1 + position.movementY * 1;
        }
      }
    },
    mouseupPosition (position) {
      this.node = null;
    },

    getFormattedDate () {
      const today = new Date();

      // 获取年、月、日
      const year = today.getFullYear().toString();
      const month = ("0" + (today.getMonth() + 1)).slice(-2); // 月份从0开始，需要加1
      const day = ("0" + today.getDate()).slice(-2);

      // 组合成 "YYYY-MM-DD" 格式
      const formattedDate = `${year}-${month}-${day}`;

      return formattedDate;
    },
    // 在PDF-lib库中，borderColor 期望的类型是 Color，而不是简单的字符串。你可以使用PDF-lib提供的 rgb 函数来创建颜色对象。
    hexToRgb (hex) {
      // 去掉可能的 # 前缀
      hex = hex.replace(/^#/, "");

      // 解析RGB值
      const bigint = parseInt(hex, 16);
      const r = (bigint >> 16) & 255;
      const g = (bigint >> 8) & 255;
      const b = bigint & 255;

      return { r, g, b };
    },

    // 关闭写字板
    closeEdit () {
      this.inputContent = JSON.parse(JSON.stringify(this.inputContent));
      this.inputContent.inputValue = null;
      this.inputShow = false;
    },

    startDrawLine () {
      this.isDrawState = !this.isDrawState;
      this.isEraseState = false;
    },
    // 自由线条
    startDrawing (event) {
      if (this.isEraseState) {
        this.eraseing = true;
        return;
      }

      if (!this.isDrawState) {
        return;
      }
      this.drawing = true;
      const { offsetX, offsetY } = event;
      this.pathData = `M ${offsetX} ${offsetY}`;

      // 新增：添加新的自由线条对象到数组
      this.freehandLines.push({
        pathData: `M ${offsetX} ${offsetY}`,
        color: this.lineColor
      });
      if(this.freehandLinesAll.findIndex(item => item.page === this.page) === -1){
        this.freehandLinesAll.push({
          pathData: `M ${offsetX} ${offsetY}`,
          color: this.lineColor,
          page:this.page
        });
      }
    },

    draw (event) {
      if (this.isEraseState && this.eraseing) {
        this.startErase(event);
        return;
      }

      if (!this.drawing) {
        return;
      }
      const { offsetX, offsetY } = event;
      this.pathData += ` L ${offsetX} ${offsetY}`;

      // 新增：更新最后一个自由线条对象的 pathData
      if (this.freehandLines.length > 0) {
        this.freehandLines[this.freehandLines.length - 1].pathData += ` L ${offsetX} ${offsetY}`;
        this.saveLines()
        // this.freehandLinesAll[index].pathData += ` L ${offsetX} ${offsetY}`;
        // this.freehandLinesAll.push({
        //   page: this.page,
        //   ...this.freehandLines[this.freehandLines.length - 1]
        // });
      }
    },
    saveLines(){
      let index = this.freehandLinesAll.findIndex(item => item.page === this.page);
      let str = ''
      this.freehandLines.map((item,index) => {
        str += item.pathData + (index !== this.freehandLines.length - 1 ? ' ' : '')
      })
      this.freehandLinesAll[index].pathData = str
    },

    stopDrawing () {
      this.drawing = false;
      this.eraseing = false;
    },

    // 橡皮
    startEraseHandle () {
      this.isEraseState = true;
      this.isDrawState = false;
      // const svgLine = document.getElementById("svgLine");
      // svgLine.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><path fill=\"%23000\" d=\"M15.14,3C14.63,3 14.12,3.2 13.73,3.59L2.59,14.73C1.81,15.5 1.81,16.77 2.59,17.56L5.03,20H12.69L21.41,11.27C22.2,10.5 22.2,9.23 21.41,8.44L16.56,3.59C16.17,3.2 15.65,3 15.14,3M17,18L15,20H22V18\"/></svg>') 0 24, auto";
      this.$message.info("拖动进行擦除");
    },
    startErase(event) {
      if (!this.isEraseState) return;

      const { offsetX, offsetY } = event;

      const shouldRemoveLine = (line) => {
        let info = this.getDistanceToPath(offsetX, offsetY, line.pathData);
        if(info.shouldRemove) line =  line.pathData
        return info.shouldRemove;
      };

      this.freehandLines = this.freehandLines.filter(line => !shouldRemoveLine(line));
      let str = ''
      this.freehandLines.map((item,index) => {
        str += item.pathData + (index !== this.freehandLines.length - 1 ? ' ' : '')
      })
      this.freehandLinesAll[this.page - 1].pathData = str

      // this.freehandLinesAll = this.freehandLinesAll.filter(line => !shouldRemoveLine(line));
    },

    getDistanceToPath(x, y, pathData) {
      const points = pathData.split(/[ML]/).filter(Boolean);
      let minDistance = Infinity;

      for (const point of points) {
        const [px, py] = point.trim().split(" ").map(Number);
        const distance = Math.hypot(px - x, py - y);

        if (distance < minDistance) {
          minDistance = distance;
        }
      }

      return {
        distance: minDistance,
        shouldRemove: minDistance < 15
      };
    },

    // 保存pdf 示例
    async saveAs1 () {
      const { r, g, b } = this.hexToRgb(this.lineColor);
      const paramColor = rgb(r / 255, g / 255, b / 255);
      const pages = this.pdfDoc.getPages();
      const url = require("@/assets/fonts/STSong.ttf");

      const fontBytes = await fetch(url).then((res) => res.arrayBuffer());// 添加字体包，没有字体包不显示中文
      this.pdfDoc.registerFontkit(fontkit);
      this.ubuntuFont = await this.pdfDoc.embedFont(fontBytes, { subset: true });// 不加subset:true,pdf会变得很大
      // 把所有的文字和线框的标记都画到pdf上去
      for (let k = 0; k < this.page; k++) {
        const firstPage = pages[k];
        for (let i = 0; i < this.contentListAll.length; i++) {
          const content = this.contentListAll[i];
          if (content.page - 1 === k) {
            // for (let j = 0; j < content.contentsList.length; j++) {
            const text = content.inputValue;
            firstPage.drawText(text, {
              x: content.left * 1,
              y: this.height * 1 - content.top * 1,
              size: 14,
              font: this.ubuntuFont,
              color: paramColor
            });
          }
          // }
        }

        for (let i = 0; i < this.lineListAll.length; i++) {
          const content = this.lineListAll[i];
          if (content.page - 1 === k) {
            const firstPage = pages[k];
            firstPage.drawRectangle({
              x: content.x * 1,
              y: this.height * 1 - content.y * 1,
              width: content.width * 1,
              height: -content.height * 1,
              borderWidth: 2,
              borderColor: paramColor,
              opacity: 0,
              borderOpacity: 1
            });
          }
        }

        // 保存自由线条
        console.log(this.freehandLinesAll, 190);
        for (let i = 0; i < this.freehandLinesAll.length; i++) {
          const content = this.freehandLinesAll[i];
          if (content.page - 1 === k) {
            const firstPage = pages[k];
            firstPage.drawSvgPath(content.pathData, {
              borderColor: paramColor,
              borderWidth: 2
            });
          }
        }
      }
      // 保存自由线条
      for (let k = 0; k < this.page; k++) {
        const firstPage = pages[k];

        // 保存自由线条
        for (let i = 0; i < this.freehandLines.length; i++) {
          const line = this.freehandLines[i];
          if (line.page - 1 === k) {
            firstPage.drawSvgPath(line.pathData, {
              borderColor: paramColor,
              borderWidth: 2
            });
          }
        }
      }
      // 把pdf转化成base64
      const pdfContent = await this.pdfDoc.saveAsBase64({
        dataUri: true
      });
      const base64Data = pdfContent.split(",")[1];
      // 将Base64字符串转换为Uint8Array
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const uint8Array = new Uint8Array(byteNumbers);

      // 创建Blob对象
      const blob = new Blob([uint8Array], { type: "application/pdf" });

      // 保存到本地
      // const link = document.createElement("a");
      // link.href = URL.createObjectURL(blob);
      // link.download = "annotated_document.pdf"; // 自定义文件名
      // document.body.appendChild(link);
      // link.click();
      // document.body.removeChild(link);
      // URL.revokeObjectURL(link.href);

      // 现在，'blob' 是一个Blob对象，你可以使用它进行后续操作

      // 此处调接口，把base64返给后台
      const pdfRawData = blob;
      const htmlString = "";
      this.$store.dispatch("word/uploadExperiencePdf", {
        htmlString,
        pdfRawData
      });
      this.contentListAll = [];
      this.contentList = [];
      this.lineListAll = [];
      this.lineList = [];
      this.modifyPdf(this.page);
    },
    async saveAs () {
      const { r, g, b } = this.hexToRgb(this.lineColor);
      const paramColor = rgb(r / 255, g / 255, b / 255);
      const pages = this.pdfDoc.getPages();
      const url = require("@/assets/fonts/STSong.ttf");

      const fontBytes = await fetch(url).then((res) => res.arrayBuffer());// 添加字体包，没有字体包不显示中文
      this.pdfDoc.registerFontkit(fontkit);
      this.ubuntuFont = await this.pdfDoc.embedFont(fontBytes, { subset: true });// 不加subset:true,pdf会变得很大

      console.log(this.freehandLinesAll, 190);
      // 把所有的文字和线框的标记都画到pdf上去
      for (let k = 0; k < this.page; k++) {
        const firstPage = pages[k];
        const { height } = firstPage.getSize();
        let pageLine = this.freehandLinesAll.filter(item => item.page - 1 === k);
        pageLine.forEach(item => {
          let normalizedPath = this.normalizePathForPdf(item.pathData, height);
          item.pathLineData = this.parseSvgPath(normalizedPath);
        });
        console.log(pageLine, 190);
        pageLine.forEach((item, i) => {
          let pathLineData = item.pathLineData;
          pathLineData.forEach((pathLineItem, pathLineI) => {
            if (!pathLineData[pathLineI + 1]) return;
            let start = { x: pathLineData[pathLineI + 1][0], y: pathLineData[pathLineI + 1][1] };
            let end = { x: pathLineData[pathLineI][0], y: pathLineData[pathLineI][1] };
            firstPage.drawLine({
              start,
              end,
              thickness: 2,
              color: paramColor,
            });
          });
        });
      }

      // 把pdf转化成base64
      const pdfContent = await this.pdfDoc.saveAsBase64({
        dataUri: true
      });
      const base64Data = pdfContent.split(",")[1];
      // 将Base64字符串转换为Uint8Array
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const uint8Array = new Uint8Array(byteNumbers);

      // 创建Blob对象
      const blob = new Blob([uint8Array], { type: "application/pdf" });
      console.log(blob, 190);
      this.localSavePdf(blob, "saveAs");

      this.contentListAll = [];
      this.contentList = [];
      this.lineListAll = [];
      this.lineList = [];
      this.modifyPdf(this.page);
    },
    // 导出pdf (导出pdf时，需要把所有线条都画到pdf上,新copy的页面，不影响原来的pdf)
    async exportPdf() {
      // 创建新的 PDF 文档
      const newPdfDoc = await PDFDocument.create();

      // 获取字体等资源
      const url = require("@/assets/fonts/STSong.ttf");
      const fontBytes = await fetch(url).then(res => res.arrayBuffer());
      newPdfDoc.registerFontkit(fontkit);
      await newPdfDoc.embedFont(fontBytes, { subset: true });
      const pages = this.pdfDoc.getPages(); // 只读取原始页面用于复制

      for (let k = 0; k < this.editList.length; k++) {
        // 复制原始页面
        const [copiedPage] = await newPdfDoc.copyPages(this.pdfDoc, [this.editList[k].page - 1]);

        // 获取页面大小
        const { height } = copiedPage.getSize();

        // 自由线条处理
        let pageLines = this.freehandLinesAll.filter(item => item.page === this.editList[k].page);
        pageLines.forEach(item => {
          let normalizedPath = this.normalizePathForPdf(item.pathData, height);
          let pathSegments = this.parseSvgPath(normalizedPath);

          pathSegments.forEach(segment => {
            if (segment.length < 2) return;

            // 逐段绘制路径
            for (let i = 0; i < segment.length - 1; i++) {
              const start = { x: segment[i][0], y: segment[i][1] };
              const end = { x: segment[i + 1][0], y: segment[i + 1][1] };

              copiedPage.drawLine({
                start,
                end,
                thickness: 2,
                color: rgb(1, 0, 0), // red
              });
            }
          });
        });

        // 添加复制后的页面到新文档
        newPdfDoc.addPage(copiedPage);
      }

      // 保存新文档为 base64 或 Blob
      const pdfContent = await newPdfDoc.saveAsBase64({ dataUri: true });
      const base64Data = pdfContent.split(",")[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const uint8Array = new Uint8Array(byteNumbers);
      const blob = new Blob([uint8Array], { type: "application/pdf" });

      // 下载或上传
      this.localSavePdf(blob, "annotated_document");
    },

    localSavePdf (blob, name) {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = name + ".pdf"; // 自定义文件名
      document.body.appendChild(link);
      link.click();
    },
    // 显示pdf和各未保存的标记
    async modifyPdf (p) { // p是显示第几页
      this.freehandLines = [];
      this.closeEdit();
      let index = this.freehandLinesAll.findIndex(item => item.page === p);
      // // 该页所存在的线
      if(index !== -1){
        this.freehandLines.push(JSON.parse(JSON.stringify(this.freehandLinesAll[index])));
      }

      const _this = this;
      const page = _this.pdfDoc.getPage(p * 1 - 1);
      const { width, height } = page.getSize();
      this.height = height;
      _this.pdfSize.width = `${width + 2}`;
      _this.pdfSize.height = `${height + 2}`;
      const pdfTempDoc = await PDFDocument.create();// pdf的显示
      const copiedPages = await pdfTempDoc.copyPages(_this.pdfDoc, [p * 1 - 1]);
      pdfTempDoc.addPage(copiedPages[0]);
      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        const blob = new Blob([await pdfTempDoc.save()], { type: "application/pdf" });
        console.log(blob, 90);
      } else {
        const pdfUrl = URL.createObjectURL(
          new Blob([await pdfTempDoc.save()], { type: "application/pdf" })
        );
        _this.pdfContent = pdfUrl;
      }
    },
    parseSvgPath(pathString) {
      const commands = pathString.trim().split(/\s+/);
      const points = [];
      let currentPath = [];

      for (let i = 0; i < commands.length; i++) {
        const cmd = commands[i];

        if (cmd === "M" || cmd === "L") {
          // 处理 M 或 L 命令
          const x = parseFloat(commands[++i]);
          const y = parseFloat(commands[++i]);

          if (cmd === "M") {
            // M 命令表示新的路径段开始
            if (currentPath.length > 0) {
              points.push(currentPath);
              currentPath = [];
            }
          }

          currentPath.push([x, y]);
        } else if (!isNaN(parseFloat(cmd))) {
          // 如果是数字，则与前一个数字组成坐标点（处理连续坐标）
          const x = parseFloat(cmd);
          const y = parseFloat(commands[++i]);
          currentPath.push([x, y]);
        }
      }

      // 添加最后一个路径段
      if (currentPath.length > 0) {
        points.push(currentPath);
      }

      return points;
    },

    flipY (y, pageHeight) {
      return pageHeight - y;
    },
    normalizePathForPdf (pathStr, pageHeight) {
      const parts = pathStr.trim().split(/\s+/);
      let result = [];
      let i = 0;

      while (i < parts.length) {
        const cmd = parts[i];
        if (cmd === "M" || cmd === "L") {
          const x = parseFloat(parts[i + 1]);
          const y = this.flipY(parseFloat(parts[i + 2]), pageHeight);
          result.push(cmd, x, y);
          i += 3;
        } else if (!isNaN(parseFloat(cmd))) {
          // 连续坐标的处理
          const x = parseFloat(parts[i]);
          const y = this.flipY(parseFloat(parts[i + 1]), pageHeight);
          result.push(x, y);
          i += 2;
        } else {
          i++;
        }
      }

      return result.join(" ");
    },
    // 全局保存
    saveEdit () {
      let pages = this.pdfDoc.getPages();
      let editList = [];
      for (let i = 0; i < pages.length; i++) {
        let esitInfo = this.freehandLinesAll.filter(item => item.page - 1 === i);
        esitInfo.length > 0 && editList.push({
          page: i + 1,
          editInfo: esitInfo
        });
      }
      this.editList = editList;
    },
    // 保存当前页面
    async saveCurEdit () {
      let page = this.page;
      let editInfo = this.freehandLinesAll.filter(item => item.page === page);
      let index = this.editList.findIndex(item => item.page === page);
      let pic = await this.captureElementToBase64("#app");
      pic = await this.capturePdfWithAnnotationsToBase64();
      if (index === -1) {
        if(!editInfo.length || !editInfo[0].pathData){
          return this.$message.warning('当前页面无标注信息')
        }
        this.editList.push({
          page,
          editInfo,
          pic
        });
      } else {
        if(!editInfo.length || !editInfo[0].pathData){
          return this.editList.splice(index, 1)
        }
        this.editList[index].editInfo = editInfo;
        this.editList[index].pic = pic;
      }
      this.editList.sort((a,b)=>a.page-b.page)
    },
    goPage (page) {
      this.page = page;
      this.modifyPdf(page);
    },
    async captureElementToBase64 (selector) {
      const element = document.querySelector(selector);

      if (!element) {
        console.error("元素不存在");
        return null;
      }

      try {
        // 截图生成 canvas
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop // 获取滚动轴滚动的长度
        const canvas = await html2canvas(element, {
          backgroundColor: "#fff", // 避免黑色背景
          useCORS: true,
          scrollY: -scrollTop,
          scrollX: 0,
          logging: false,
          scale: 2, // 提升清晰度
          imageTimeout: 15000, // 超时时间
        });

        // 将 canvas 转为 Base64 数据（默认是 image/png）
        const base64Image = canvas.toDataURL("image/png");

        return base64Image;
      } catch (error) {
        console.error("截图失败:", error);
        return null;
      }
    },
    async capturePdfPageToBase64 () {
      const loadingTask = pdfjsLib.getDocument("/1.pdf"); // 替换为实际路径或 base64
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1); // 获取第一页

      const viewport = page.getViewport({ scale: 2 }); // 提高清晰度
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // 渲染到 canvas
      await page.render({
        canvasContext: context,
        viewport
      }).promise;

      // 返回 Base64 数据
      const base64Image = canvas.toDataURL("image/png");
      console.log("PDF 页面截图 (Base64):", base64Image);

      return base64Image;
    },
    async capturePdfWithAnnotationsToBase64(pageNum = this.page) {
      const loadingTask = pdfjsLib.getDocument("/1.pdf");
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNum);

      const viewport = page.getViewport({ scale: 1 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // 1️⃣ 渲染 PDF 到 canvas
      await page.render({
        canvasContext: context,
        viewport
      }).promise;

      // 2️⃣ 获取当前页的批注数据
      const currentPageFreehandLines = this.freehandLinesAll.filter(line => line.page === pageNum);

      // 3️⃣ 绘制自由线条
      context.strokeStyle = "red";
      context.lineWidth = 2;
      context.lineCap = "round";
      context.lineJoin = "round";

      currentPageFreehandLines.forEach(line => {
        const pathSegments = this.parseSvgPath(line.pathData);

        pathSegments.forEach(segment => {
          if (segment.length < 2) return;

          context.beginPath();
          context.moveTo(segment[0][0], segment[0][1]);

          for (let i = 1; i < segment.length; i++) {
            context.lineTo(segment[i][0], segment[i][1]);
          }

          context.stroke();
        });
      });

      // 6️⃣ 导出 Base64 图像
      const base64Image = canvas.toDataURL("image/png");

      return base64Image;
    }

  }
};
</script>

<style scoped>
.view-box {
  position: relative;
  border: 1px solid #e41d1d;
  width: 100%;
  height: 600px;
  margin: 10px auto;
  margin-bottom: 50px;
}

.board {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.svgLine {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  z-index: 1;
}

.svgRect {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  z-index: 1;
}

.divbox {
  cursor: move;
  border: 1px solid #ff0000;
  z-index: 3;
  padding: 5px;
  white-space: nowrap;
}

.button {
  position: relative;
  transition: all 0.3s ease-in-out;
  box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.2);
  padding-block: 0.5rem;
  padding-inline: 1.25rem;
  background-color: #1E96E1;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffff;
  gap: 10px;
  font-weight: bold;
  border: 3px solid #ffffff4d;
  outline: none;
  overflow: hidden;
  font-size: 15px;
}

.icon {
  width: 24px;
  height: 24px;
  transition: all 0.3s ease-in-out;
}

.button:hover {
  transform: scale(1.05);
  border-color: #fff9;
}

.button:hover .icon {
  transform: translate(4px);
}

.button:hover::before {
  animation: shine 1.5s ease-out infinite;
}

.button::before {
  content: "";
  position: absolute;
  width: 100px;
  height: 100%;
  background-image: linear-gradient(120deg,
  rgba(255, 255, 255, 0) 30%,
  rgba(255, 255, 255, 0.8),
  rgba(255, 255, 255, 0) 70%);
  top: 0;
  left: -100px;
  opacity: 0.6;
}

@keyframes shine {
  0% {
    left: -100px;
  }

  60% {
    left: 100%;
  }

  to {
    left: 100%;
  }
}

@keyframes overlay {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

</style>
