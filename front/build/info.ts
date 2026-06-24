import type { Plugin } from "vite"
import { existsSync } from "fs"
import { isAbsolute, resolve } from "path"
import dayjs, { Dayjs } from "dayjs"
import utils from "@pureadmin/utils"
import duration from "dayjs/plugin/duration"
import { green, blue, bold, yellow } from "picocolors"
dayjs.extend(duration)

export function viteBuildInfo(): Plugin {
  let config: { command: string }
  let startTime: Dayjs
  let endTime: Dayjs
  let outDir: string
  return {
    name: "vite:buildInfo",
    configResolved(resolvedConfig) {
      config = resolvedConfig
      outDir = resolvedConfig.build?.outDir ?? "dist"
    },
    buildStart() {
      console.log(
        bold(
          green(
            `👏欢迎使用${blue(
              "[vue-pure-admin]"
            )}，如果您感觉不错，记得点击后面链接给个star哦💖 https://github.com/pure-admin/vue-pure-admin`
          )
        )
      )
      if (config.command === "build") {
        startTime = dayjs(new Date())
      }
    },
    closeBundle() {
      if (config.command === "build") {
        endTime = dayjs(new Date())
        const outPath = isAbsolute(outDir) ? outDir : resolve(process.cwd(), outDir)
        if (!existsSync(outPath)) {
          console.warn(
            bold(
              yellow(
                `[vite:buildInfo] 输出目录不存在，跳过体积统计：${outPath}（若打包失败请先修复编译错误）`
              )
            )
          )
          return
        }
        utils.getPackageSize({
          folder: outPath,
          callback: (size: string) => {
            console.log(
              bold(
                green(
                  `🎉恭喜打包完成（总用时${dayjs
                    .duration(endTime.diff(startTime))
                    .format("mm分ss秒")}，打包后的大小为${size}）`
                )
              )
            )
          }
        })
      }
    }
  }
}
