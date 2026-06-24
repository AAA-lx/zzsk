import { ElNotification } from "element-plus"

/** 导出文件 */
export const exportFile = async api => {
  api
    .then(response => {
      if (response) {
        console.log(response, "response")
        const fileData = response.data
        const fileName = decodeURI(
          response.headers["content-disposition"].split(";")[1].split("=")[1]
        )
        const fileType =
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8"

        const blob = new Blob([fileData], { type: fileType })
        const downloadUrl = window.URL.createObjectURL(blob)

        const downloadLink = document.createElement("a")
        downloadLink.href = downloadUrl
        downloadLink.download = fileName

        document.body.appendChild(downloadLink)
        downloadLink.click()

        document.body.removeChild(downloadLink)
        window.URL.revokeObjectURL(downloadUrl)
      }
    })
    .catch(err => {
      let msg = ""
      switch (err.status) {
        case 400:
          msg = "没有符合条件的数据导出"
          break
        default:
          msg = err.statusText
          break
      }
      ElNotification.error({
        title: "下载文件失败",
        message: msg
      })
      console.log("报错", err)
    })
}

/** 下载文件 */
export function downloadLocateFile(url: string, name: string) {
  fetch(url)
    .then(res => res.blob())
    .then(blob => {
      // 将链接地址字符内容转变成blob地址
      const a = document.createElement("a")
      a.href = URL.createObjectURL(blob)
      //测试链接console.log(a.href)
      a.download = name // 下载文件的名字
      document.body.appendChild(a)
      a.click()
    })
}

/** 导出当前页面为pdf */
import html2pdf from "html2pdf.js"
export async function exportPageToPdf(className, fileName, params?: any, success?: () => void) {
  if (className) {
    const domElement = document.querySelector(className)
    if (!domElement) return
    try {
      const opt = {
        filename: fileName + ".pdf",
        html2canvas: {
          scale: 2,
          useCORS: true, // 开启跨域设置
          ignoreElements: (element: Element) => {
            // 过滤掉不需要转换的元素
            return element.classList.contains("export-filter")
          }
        },
        // a4 尺寸210*297
        jsPDF: {
          unit: params?.unit ?? "pt",
          format: params?.size ? params?.size : [840, 1176],
          orientation: "p"
        }
      }
      html2pdf().set(opt).from(domElement).save().run(success)
    } catch (error) {
      console.error("Error while generating PDF:", error)
    }
  }
}
