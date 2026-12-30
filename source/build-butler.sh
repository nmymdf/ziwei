#!/bin/sh
# 產生小管家用的 ziwei.js。用法：sh build-butler.sh 輸出檔
npx esbuild src/butler.js --bundle --minify --platform=neutral --main-fields=module,main --target=es2016 --banner:js='/* 紫微斗數排盤與看盤教材。作者：ArchieKUO。內含 iztro（MIT 授權，https://github.com/SylarLong/iztro） */
var globalThis=this,console={log(){},warn(){},error(){},info(){}};
'"$(cat src/qt-shim.js)" --outfile="$1" --log-level=error
