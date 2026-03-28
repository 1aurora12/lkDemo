<template>
  <div>
    <!-- 换页 -->
    <div
      style="display: flex;flex-direction: row;height: 80px;justify-content: center;align-items: center;margin-bottom: 10px;">
      <el-pagination background layout="prev, pager, next" :total="total" :current-page="page" :page-size="1"
        @current-change="d => (page = d) && modifyPdf(d)"></el-pagination>
      <!-- <el-button @click="saveAs">保存</el-button> -->
    </div>
    <div class="flex">
      <div class="view-box" :style="`width:${pdfSize.width}px;height:${pdfSize.height}px;user-select:none`">
        <iframe v-show="pdfContent !== null" ref="pdfViewer" :src="`${pdfContent}#scrollbars=0&toolbar=0&statusbar=0`"
          width="100%" height="100%"></iframe>
        <div class="board" @dblclick.stop="activeEdit($event)" @click.stop="closeEdit" @mousedown="moveDownPosition"
          @mousemove="movePosition" @mouseup="mouseupPosition">
          <!-- 文字显示 -->
          <div v-for="(d, index) in contentList" :key="index" :data-id="index" class="divbox"
            :style="`position:absolute;z-index:3;left:${d.left - 6}px;top:${d.top - 8}px;color:red`"
            @dblclick.stop="activeClick(d)">
            <i class="el-icon-circle-close closediv" size="32" @click.stop="removediv(d, index)"></i>
            <div v-html="d.inputValue"></div>
          </div>
          <!-- 标注框显示 -->
          <svg id="svgRect" class="svgRect">
            <g>
              <rect v-for="(d, index) in lineList" :key="index" :width="d.width" :height="d.height" :x="d.x" :y="d.y"
                class="svgrect" />
            </g>
          </svg>

          <!-- 绘制自由线条的svg -->
          <svg id="svgLine" class="svgLine" @mousedown.stop="startDrawing" @mousemove.stop="draw"
            @mouseup.stop="stopDrawing">
            <g>
              <path v-for="(line, index) in freehandLines" :key="index" :d="line.pathData" :stroke="line.color"
                stroke-width="2" fill="none" />
            </g>
          </svg>
        </div>
        <!-- 弹出写文字的框 -->
        <div v-if="inputShow" :style="inputPosition" class="inputBox">
          <textarea v-model="inputContent.inputValue" :rows="10" style="width:300px;"></textarea>
          <!-- <editor v-model="inputContent.inputValue" @blur="closeEdit" style='width:300px;height:200px'/> -->
          <div class="sureBtn">
            <el-button size="mini" @click="closeEdit">取消</el-button>
            <el-button type="success" size="mini" @click="submitEdit">确定</el-button>
          </div>
        </div>
      </div>
      <div style="width: 200px;">
        <h2 class="txt-cen">批注信息</h2>
        <div>
          <div v-for="(d, index) in editList" :key="index">
            <h3 @click="goPage(d.page)">第{{ d.page }}页</h3>
            <img :src="d.pic" alt="" style="width: 200px;height: 200px;"/>
            <!-- {{ d.editInfo }} -->
          </div>
        </div>
      </div>
    </div>
    <!-- <div class="choosed-box flex">
      <div class="choose-line">
        <h3 style="margin: 0;line-height: 40px;margin-right: 10px;font-weight: 500;">线条形状:</h3>
        <el-select v-model="choosedLineValue" placeholder="请选择形状" style="width: 60%;" @change="switchDrawingMode">
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </div>
      <div class="choose-color">
        <h3 style="margin: 0;line-height: 40px;margin-right: 10px;font-weight: 500;">线条颜色:</h3>
        <el-color-picker v-model="lineColor"></el-color-picker>
      </div>
      <div class="choose-color">
        <h3 style="margin: 0;line-height: 40px;margin-right: 10px;font-weight: 500;">文本批注:</h3>
        <el-tooltip class="flex-center" style="font-size: 18px; margin-left: 10px; display: flex !important;"
          effect="dark" content="双击进行文字批注" placement="right">
          <i class="el-icon-question"></i>
        </el-tooltip>
      </div>
      <div class="writing-box">
        <button class="button" @click="insertSignature">
          插入教师签名
          <svg fill="currentColor" viewBox="0 0 24 24" class="icon">
            <path clip-rule="evenodd"
              d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
              fill-rule="evenodd" />
          </svg>
        </button>
      </div>
      <div class="writing-box">
        <button class="button" @click="insertDate">
          插入日期
          <svg fill="currentColor" viewBox="0 0 24 24" class="icon">
            <path clip-rule="evenodd"
              d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
              fill-rule="evenodd" />
          </svg>

        </button>
      </div>
      <div class="writing-box">
        <el-button class="delete-button" @click="undoDrawing">
          撤回
        </el-button>
        <el-tooltip class="flex-center" style="font-size: 18px; margin-left: 10px; display: flex !important;"
          effect="dark" content="将根据选择的线条形状撤回" placement="right">
          <i class="el-icon-question"></i>
        </el-tooltip>
      </div>
    </div> -->
    <!-- <div class="flex jus-cen">
      <el-button type="info" icon="el-icon-thumb" circle></el-button>
      <el-button @click="startDrawLine" :type="isDrawState ? 'primary' : 'info'" icon="el-icon-edit" circle></el-button>
      <el-button @click="startEraseHandle" :type="isEraseState ? 'primary' : 'info'" icon="el-icon-mobile-phone" circle></el-button>
      <el-button type="warning" icon="el-icon-check" circle></el-button>
    </div> -->
    <div class="flex jus-cen">
      <el-button :type="!(isDrawState && isEraseState) ? 'primary' : 'info'" icon="el-icon-thumb" circle></el-button>
      <el-button @click="startDrawLine" :type="isDrawState ? 'primary' : 'info'" icon="el-icon-edit">批注</el-button>
      <el-button @click="startEraseHandle" :type="isEraseState ? 'primary' : 'info'"
        icon="el-icon-mobile-phone">擦除</el-button>
      <el-button type="warning" icon="el-icon-check" @click="saveAs">保存</el-button>
      <el-button type="warning" icon="el-icon-check" @click="saveCurEdit">保存批注</el-button>
      <el-button type="warning" icon="el-icon-check" @click="exportPdf">导出</el-button>
    </div>
  </div>
</template>

<script>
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
      default: ""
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
      pdfDoc: {},
      page: 1,
      height: 0,
      node: null,
      // select: this.$store.state.word.select,
      // groupId: this.$store.state.word.select.groupId,
      // experienceId: this.$store.state.word.select.experienceId,
      select: {
        experienceId: "1",
        groupId: "1",
        userId: "1",
        wordId: "1"
      },
      pdfTempDoc: null,
      lineListAll: [],
      lineList: [],
      ubuntuFont: null,
      testParam: "",
      eraseing: false,
      drawing: false,
      pathData: "",
      freehandLines1: [
        {
          color: "red",
          pathData: "M 219 258 L 237 248 L 263 237 L 291 228"
        },
        {
          color: "red",
          pathData: "M 182 414 L 184 414 L 186 413 L 189 412 L 195 409 L 201 405 L 210 400 L 220 395 L 229 388 L 240 383 L 252 377 L 264 372 L 275 366 L 284 362 L 292 359 L 299 356 L 306 352 L 312 350 L 316 348 L 319 346 L 321 345 L 322 344 L 323 344 L 324 343 L 324 343 L 325 342 L 326 342 L 326 342 L 327 342"
        }
      ], // 用于存储自由线条的数组
      freehandLines: [],
      freehandLinesAll: [],
      points: [
        [
          182,
          414
        ],
        [
          184,
          414
        ],
        [
          186,
          413
        ],
        [
          189,
          412
        ],
        [
          195,
          409
        ],
        [
          201,
          405
        ],
        [
          210,
          400
        ],
        [
          220,
          395
        ],
        [
          229,
          388
        ],
        [
          240,
          383
        ],
        [
          252,
          377
        ],
        [
          264,
          372
        ],
        [
          275,
          366
        ],
        [
          284,
          362
        ],
        [
          292,
          359
        ],
        [
          299,
          356
        ],
        [
          306,
          352
        ],
        [
          312,
          350
        ],
        [
          316,
          348
        ],
        [
          319,
          346
        ],
        [
          321,
          345
        ],
        [
          322,
          344
        ],
        [
          323,
          344
        ],
        [
          324,
          343
        ],
        [
          324,
          343
        ],
        [
          325,
          342
        ],
        [
          326,
          342
        ],
        [
          326,
          342
        ],
        [
          327,
          342
        ]
      ],

      isDrawState: false,
      isEraseState: false,
      eraseHandler: null,
      editList: []
    };
  },
  watch: {
    // lineColor: function (newColor) {
    //   // 更新样式
    //   const svgRects = document.querySelectorAll(".svgrect");
    //   svgRects.forEach((rect) => {
    //     rect.style.stroke = newColor;
    //   });

    //   const svgPaths = document.querySelectorAll(".svgLine path");
    //   svgPaths.forEach((path) => {
    //     path.style.stroke = newColor;
    //   });
    // }
    // ...其他 watch 监听
  },
  created () {
    const select = {
      experienceId: this.pdfIdMsg.eid,
      wordId: this.pdfIdMsg.wid,
      userId: this.pdfIdMsg.uid,
      experienceName: "",
      experienceScore: "",
      groupName: "",
      groupId: this.pdfIdMsg.gid
    };

    this.$store.commit("word/SET_SELECT", select);
  },
  mounted () {
    // this.pdfUrl = process.env.VUE_APP_TARGET_API + "/ljkj_experienceFile/" + this.pdfIdMsg.uid + "." + this.pdfIdMsg.gid + "." + this.pdfIdMsg.eid + ".pdf";
    // var url = this.pdfUrl + "?" + Math.random();// 去除缓存
    const _this = this;
    async function getPdfContent () {
      try {
        // 使用完整的URL路径
        const pdfUrl = "/1.pdf";
        const response = await fetch(pdfUrl, {
          mode: "cors",
          headers: {
            "Accept": "application/pdf"
          }
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength === 0) {
          throw new Error("PDF file is empty");
        }
        _this.pdfDoc = await PDFDocument.load(arrayBuffer);
        console.log("PDF loaded successfully:", _this.pdfDoc);
        _this.total = _this.pdfDoc.getPages().length;
        _this.modifyPdf(1);
      } catch (error) {
        console.error("Error loading PDF:", error);
        _this.$message.error("PDF加载失败：" + error.message);
      }
    }
    getPdfContent();
  },
  methods: {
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
    mouseupPosition () {
      this.node = null;
    },
    // 切换绘制方式时调用
    switchDrawingMode () {
      // 清除之前绑定的所有事件

      // 根据选择的形状调用对应的绘制函数
      if (this.choosedLineValue === "选项2") {
        this.drawLineDone();
      } else if (this.choosedLineValue === "选项1") {
        console.log(this.freehandLinesAll, 1000);
        $("#svgLine").off("mousedown mousemove mouseup");
      }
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
    insertDate () {
      const insertDate = this.getFormattedDate();
      const insertContent = {
        contentsList: [],
        inputValue: insertDate,
        top: "20",
        left: "20",
        page: 1,
        show: 0
      };
      var inputContent = JSON.parse(JSON.stringify(insertContent));
      this.contentListAll.push(inputContent);
      this.contentList.push(inputContent);
      console.log(insertDate);
    },
    insertSignature () {
      const insertName = this.userName;
      let paramLeft = this.pdfSize.width - 80;
      paramLeft = paramLeft.toString();
      const insertContent = {
        contentsList: [],
        inputValue: insertName,
        top: "20",
        left: paramLeft,
        page: 1,
        show: 0
      };
      var inputContent = JSON.parse(JSON.stringify(insertContent));
      this.contentListAll.push(inputContent);
      this.contentList.push(inputContent);
    },
    // 添加画线矩形事件
    drawLineDone () {
      var _this = this;
      $("#svgLine").mousedown(function (position) {
        const that = this;
        const x1 = position.offsetX;
        const y1 = position.offsetY;
        const str = {
          page: _this.page,
          x: x1 * 1,
          y: y1 * 1,
          width: 0,
          height: 0
        };
        _this.lineList.push(str);
        $(this).mousemove(function (e) {
          const x = e.offsetX;
          const y = e.offsetY;
          const width = x - x1 * 1;
          const height = y - y1 * 1;
          if (width > 0) {
            str.width = width;
          } else {
            str.width = -width;
            str.x = x;
            str.y = y;
          }
          if (height > 0) {
            str.height = height;
          } else {
            str.height = -height;
            str.x = x;
            str.y = y;
          }
        });
        $(this).mouseup(function () {
          $(that).unbind("mousemove");
          $(that).unbind("mouseup");
          _this.lineListAll.push(str);

          // 手动设置新矩形的颜色
          const newRect = document.querySelector(".svgrect:last-child");
          if (newRect) {
            newRect.style.stroke = _this.lineColor;
          }
        });
      });
    },
    // 删除文字
    removediv (d, index) {
      this.$confirm("确定要删除该标记吗?", "提示", {
        type: "warning"
      }).then(() => {
        this.contentList.splice(index, 1);
        let temp = "";
        this.contentListAll.map((val, index) => {
          if (val === d) {
            temp = index;
          }
        });
        this.contentListAll.splice(temp, 1);
      });
    },

    undoDrawing () {
      // 在这里根据选择的值进行处理
      if (this.choosedLineValue === "选项1") {
        // 处理选项一的情况，撤回自由线条
        this.undoFreehandLines();
      } else if (this.choosedLineValue === "选项2") {
        // 处理选项二的情况，撤回矩形线条
        this.undoRectangles();
      }
    },

    undoFreehandLines () {
      // 实现撤回自由线条的逻辑
      // 你需要根据你的数据结构删除最后一条自由线条
      if (this.freehandLines.length > 0) {
        this.freehandLines.pop();
      }
    },

    undoRectangles () {
      // 实现撤回矩形线条的逻辑
      // 你需要根据你的数据结构删除最后一条矩形线条
      if (this.lineList.length > 0) {
        this.lineList.pop();
      }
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

    // 双击打开写字板
    activeEdit (e) {
      const { offsetX, offsetY } = e;
      this.inputPosition.top = `${offsetY}px`;
      this.inputPosition.left = `${offsetX}px`;
      this.inputShow = true;
      this.inputContent.top = `${offsetY}`;
      this.inputContent.left = `${offsetX}`;
      this.inputContent.page = this.page;
      this.inputContent.show = 0;
    },
    // 保存文字
    submitEdit () {
      if (this.inputContent.show === 0) {
        var inputContent = JSON.parse(JSON.stringify(this.inputContent));
        this.contentListAll.push(inputContent);
        this.contentList.push(inputContent);
      }
      this.closeEdit();
    },
    // 关闭写字板
    closeEdit () {
      this.inputContent = JSON.parse(JSON.stringify(this.inputContent));
      this.inputContent.inputValue = null;
      this.inputShow = false;
    },
    // 双击修改文字标记
    activeClick (d) {
      this.inputContent = d;
      this.inputPosition.left = `${d.left}px`;
      this.inputPosition.top = `${d.top}px`;
      this.inputContent.show = 1;
      this.inputShow = true;
    },

    // 编辑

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
        this.freehandLinesAll.push({
          page: this.page,
          ...this.freehandLines[this.freehandLines.length - 1]
        });
      }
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

    startErase (event) {
      if (!this.isEraseState) return;

      const { offsetX, offsetY } = event;
      this.freehandLines.forEach((line,) => {
        let info = this.getDistanceToPath(offsetX, offsetY, line.pathData);
        if (info.distance < 15) {
          let pathData = line.pathData;
          let point = `${info.point[0]} ${info.point[1]}`;
          pathData = pathData.replace(`L ${point}`, `M ${point}`);
          if (pathData.indexOf("L") === -1) {
            pathData = "";
          }
          line.pathData = pathData;
        }
      });
    },

    getDistanceToPath (x, y, pathData) {
      const points = pathData.split(/[ML]/).filter(Boolean);
      let minDistance = Infinity;
      let closestPoint = null;

      for (const point of points) {
        const [px, py] = point.trim().split(" ").map(Number);
        const distance = Math.hypot(px - x, py - y); // 使用更高效的 Math.hypot

        if (distance < minDistance) {
          minDistance = distance;
          closestPoint = [px, py];
        }
      }

      return {
        distance: minDistance,
        point: closestPoint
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
        pageLine.forEach((item) => {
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
    async exportPdf () {
      // 创建新的 PDF 文档
      const newPdfDoc = await PDFDocument.create();

      // 获取字体等资源
      const url = require("@/assets/fonts/STSong.ttf");
      const fontBytes = await fetch(url).then(res => res.arrayBuffer());
      newPdfDoc.registerFontkit(fontkit);
      await newPdfDoc.embedFont(fontBytes, { subset: true });
      const pages = this.pdfDoc.getPages(); // 只读取原始页面用于复制

      for (let k = 0; k < pages.length; k++) {
        // 复制原始页面
        const [copiedPage] = await newPdfDoc.copyPages(this.pdfDoc, [k]);

        // 获取页面大小
        const { height } = copiedPage.getSize();

        // 自由线条处理
        let pageLines = this.freehandLinesAll.filter(item => item.page - 1 === k);
        pageLines.forEach(item => {
          let normalizedPath = this.normalizePathForPdf(item.pathData, height);
          let pathLineData = this.parseSvgPath(normalizedPath);

          for (let i = 0; i < pathLineData.length - 1; i++) {
            const start = pathLineData[i + 1];
            const end = pathLineData[i];
            copiedPage.drawLine({
              start: { x: start[0], y: start[1] },
              end: { x: end[0], y: end[1] },
              thickness: 2,
              color: rgb(1, 0, 0), // red
            });
          }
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
    async modifyPdf1 (p) { // p是显示第几页
      this.contentList = [];
      this.lineList = [];
      this.freehandLines = [];
      this.closeEdit();
      for (let i = 0; i < this.contentListAll.length; i++) { // 该页所存在的文字
        if (this.contentListAll[i].page === p) {
          this.contentList.push(JSON.parse(JSON.stringify(this.contentListAll[i])));
        }
      }
      for (let i = 0; i < this.lineListAll.length; i++) { // 该页所存在的线
        if (this.lineListAll[i].page === p) {
          this.lineList.push(JSON.parse(JSON.stringify(this.lineListAll[i])));
        }
      }
      for (let i = 0; i < this.freehandLinesAll.length; i++) { // 该页所存在的线
        if (this.freehandLinesAll[i].page === p) {
          this.freehandLines.push(JSON.parse(JSON.stringify(this.freehandLinesAll[i])));
        }
      }
      console.log(this.freehandLines, 12000);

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
    async modifyPdf (p) { // p是显示第几页
      this.freehandLines = [];
      this.closeEdit();
      for (let i = 0; i < this.freehandLinesAll.length; i++) { // 该页所存在的线
        if (this.freehandLinesAll[i].page === p) {
          this.freehandLines.push(JSON.parse(JSON.stringify(this.freehandLinesAll[i])));
        }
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
    parseSvgPath (pathString) {
      const commands = pathString.trim().split(/\s+/);
      const points = [];
      // let currentCommand = null;

      for (let i = 0; i < commands.length; i++) {
        const cmd = commands[i];

        // 判断是否是命令（如 M 或 L）
        if (cmd === "M" || cmd === "L") {
          // currentCommand = cmd;
          // console.log(currentCommand, 1111);
        } else if (!isNaN(parseFloat(cmd))) {
          // 如果是数字，则与前一个数字组成坐标点
          const x = parseFloat(cmd);
          const y = parseFloat(commands[++i]);
          points.push([x, y]);
        }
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
      this.getPic();
      console.log(editList, 190);
    },
    // 保存当前页面
    async saveCurEdit () {
      let page = this.page;
      let editInfo = this.freehandLinesAll.filter(item => item.page - 1 === page - 1);
      let index = this.editList.findIndex(item => item.page === page);
      let pic = await this.captureElementToBase64("#app");
      pic = await this.capturePdfWithAnnotationsToBase64();
      if (index === -1) {
        this.editList.push({
          page,
          editInfo,
          pic
        });
      } else {
        this.editList[index].editInfo = editInfo;
        this.editList[index].pic = pic;
      }
    },
    goPage (page) {
      this.page = page;
      this.modifyPdf(page);
    },
    getPic () {
      console.log(this.captureElementToBase64("#app"), 1090);
    },
    async captureElementToBase64 (selector) {
      const element = document.querySelector(selector);

      if (!element) {
        console.error("元素不存在");
        return null;
      }

      try {
        // 截图生成 canvas
        const canvas = await html2canvas(element, {
          backgroundColor: "#fff", // 避免黑色背景
          useCORS: true,
          logging: false,
          scale: 2, // 提升清晰度
          imageTimeout: 15000, // 超时时间
        });

        // 将 canvas 转为 Base64 数据（默认是 image/png）
        const base64Image = canvas.toDataURL("image/png");

        console.log("Base64 Image:", base64Image);
        return base64Image;
      } catch (error) {
        console.error("截图失败:", error);
        return null;
      }
    },
    // async  composePdfWithAnnotations (pageIndex) {
    //   // 1. 获取原始 PDF 页面图像（可使用 pdf.js renderToContext）
    //   const canvas = document.createElement("canvas");
    //   const context = canvas.getContext("2d");
    //   const pdfDoc = await getDocument("/1.pdf").promise;
    //   const page = await pdfDoc.getPage(pageIndex);
    //   const viewport = page.getViewport({ scale: 2 });
    //   canvas.height = viewport.height;
    //   canvas.width = viewport.width;
    //   await page.render({
    //     canvasContext: context,
    //     viewport
    //   }).promise;

    //   // 2. 在 canvas 上绘制批注（SVG路径、文字位置）
    //   // drawAnnotations(context);

    //   // 3. 导出合成后的图像
    //   return canvas.toDataURL("image/png");
    // }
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
    async capturePdfWithAnnotationsToBase64 (pageNum = this.page) {
      const loadingTask = pdfjsLib.getDocument("/1.pdf");
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNum);

      const viewport = page.getViewport({ scale: 2 });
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
        const points = this.parseSvgPath(line.pathData);
        if (points.length < 2) return;

        context.beginPath();
        context.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) {
          context.lineTo(points[i][0], points[i][1]);
        }
        context.stroke();
      });

      // 6️⃣ 导出 Base64 图像
      const base64Image = canvas.toDataURL("image/png");
      console.log("PDF + 批注 合成图像 (Base64):", base64Image);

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

.pdf-input {
  width: 100px;
  line-height: 20px;
  border: 1px solid #ccc;
  background: #eee;
  z-index: 3;
}

.inputBox {
  background: #fff;
  padding: 5px;
  border-radius: 5px;
}

.sureBtn {
  text-align: right;
  margin-top: 10px;
}

.board {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.svgrect {
  stroke: rgb(237, 10, 10);
  stroke-width: 2;
  position: relation;
  fill-opacity: 0;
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

.movediv {
  position: absolute;
  top: -8px;
  left: -8px;
}

.closediv {
  position: absolute;
  top: -8px;
  right: -8px;
  cursor: pointer;
  background: #f64404;
  color: #fff;
  border-radius: 50%;
}

.choosed-box {
  width: 100%;
  top: 93px;
  right: 0;
}

.back-box {
  position: absolute;
  top: 93px;
  right: 150px;
}

.choose-line {
  height: 40px;
  display: flex;
  flex-direction: row;
  margin-bottom: 15px;
}

.choose-color,
.writing-box {
  height: 40px;
  display: flex;
  flex-direction: row;
  margin-bottom: 15px;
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

.delete-button {
  background-color: #1E96E1;
  color: #fff;
  font-size: 14px;
  border: 0.5px solid rgba(0, 0, 0, 0.1);
  padding-bottom: 8px;
  width: 60px;
  height: 65px;
  border-radius: 15px 15px 12px 12px;
  cursor: pointer;
  position: relative;
  will-change: transform;
  transition: all .1s ease-in-out 0s;
  user-select: none;
  /* Add gradient shading to each side */
  background-image: linear-gradient(to right, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0)),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0));
  background-position: bottom right, bottom right;
  background-size: 100% 100%, 100% 100%;
  background-repeat: no-repeat;
  box-shadow: inset -4px -10px 0px rgba(255, 255, 255, 0.4),
    inset -4px -8px 0px rgba(0, 0, 0, 0.3),
    0px 2px 1px rgba(0, 0, 0, 0.3),
    0px 2px 1px rgba(255, 255, 255, 0.1);
  transform: perspective(70px) rotateX(5deg) rotateY(0deg);
}

.delete-button::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-image: linear-gradient(to bottom, rgba(255, 255, 255, 0.2), rgba(0, 0, 0, 0.5));
  z-index: -1;
  border-radius: 15px;
  box-shadow: inset 4px 0px 0px rgba(255, 255, 255, 0.1),
    inset 4px -8px 0px rgba(0, 0, 0, 0.3);
  transition: all .1s ease-in-out 0s;
}

.delete-button::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-image: linear-gradient(to right, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0)),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0));
  background-position: bottom right, bottom right;
  background-size: 100% 100%, 100% 100%;
  background-repeat: no-repeat;
  z-index: -1;
  border-radius: 15px;
  transition: all .1s ease-in-out 0s;
}

.delete-button:active {
  will-change: transform;
  transform: perspective(80px) rotateX(5deg) rotateY(1deg) translateY(3px) scale(0.96);
  height: 64px;
  border: 0.25px solid rgba(0, 0, 0, 0.2);
  box-shadow: inset -4px -8px 0px rgba(255, 255, 255, 0.2),
    inset -4px -6px 0px rgba(0, 0, 0, 0.8),
    0px 1px 0px rgba(0, 0, 0, 0.9),
    0px 1px 0px rgba(255, 255, 255, 0.2);
  transition: all .1s ease-in-out 0s;
}

.delete-button::after:active {
  background-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.5), rgba(255, 255, 255, 0.2));
}

.delete-button:active::before {
  content: "";
  display: block;
  position: absolute;
  top: 5%;
  left: 20%;
  width: 50%;
  height: 80%;
  background-color: rgba(255, 255, 255, 0.1);
  animation: overlay 0.1s ease-in-out 0s;
  pointer-events: none;
}

@keyframes overlay {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.delete-button:focus {
  outline: none;
}
</style>
